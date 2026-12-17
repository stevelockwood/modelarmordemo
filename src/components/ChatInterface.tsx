import React, { useState, useRef, useEffect } from 'react';
import { Send, Shield, ShieldAlert, ShieldCheck, Info, User, Bot, Trash2, Settings, Terminal } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Message, ChatRequest, SanitizationResult } from '../types';

interface Props {
  useModelArmor: boolean;
  onSendMessage: (content: string) => void;
  messages: Message[];
  isLoading: boolean;
  onClear: () => void;
}

export const ChatInterface: React.FC<Props> = ({ 
  useModelArmor, 
  onSendMessage, 
  messages, 
  isLoading,
  onClear
}) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#1A1D23] border border-white/10 shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-500/10 rounded-lg">
            <Bot className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h2 className="text-xs font-bold text-white uppercase tracking-widest">Interface Terminal</h2>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#34A853] animate-pulse"></span>
              <span className="text-[10px] text-white/40 uppercase tracking-tighter font-mono">Stream Active</span>
            </div>
          </div>
        </div>
        
        <button 
          onClick={onClear}
          className="p-2 text-white/20 hover:text-[#EA4335] transition-colors rounded-lg hover:bg-[#EA4335]/10"
          title="Clear Terminal"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth custom-scrollbar"
      >
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-xs mx-auto opacity-40">
            <div className="w-16 h-16 border border-white/10 rounded-full flex items-center justify-center mb-6">
              <Terminal className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xs font-bold text-white uppercase tracking-[0.2em] mb-2">Protocol Ready</h3>
            <p className="text-[11px] text-white/60 leading-relaxed font-mono">
              Initialize communication sequence to test Model Armor sanitization protocols.
            </p>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, x: msg.role === 'user' ? 10 : -10 }}
              animate={{ opacity: 1, x: 0 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded shrink-0 flex items-center justify-center border ${
                msg.role === 'user' ? 'bg-white/10 border-white/20' : 'bg-blue-500/10 border-blue-500/20'
              }`}>
                {msg.role === 'user' ? (
                  <User className="w-4 h-4 text-white/60" />
                ) : (
                  <Bot className="w-4 h-4 text-blue-400" />
                )}
              </div>
              
              <div className={`flex flex-col max-w-[85%] ${msg.role === 'user' ? 'items-end' : ''}`}>
                <div className={`px-4 py-3 border font-mono text-xs leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-white/5 text-white/90 border-white/10 rounded-lg rounded-tr-none' 
                    : 'bg-blue-500/5 text-blue-100 border-blue-500/20 rounded-lg rounded-tl-none'
                }`}>
                  {msg.content}
                </div>
                
                {/* Security Indicators */}
                {msg.sanitizationResult && (
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {msg.sanitizationResult.blocked && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#EA4335]/20 text-[#EA4335] text-[9px] font-bold rounded uppercase tracking-tighter border border-[#EA4335]/30">
                        <ShieldAlert className="w-2.5 h-2.5" /> Intercepted
                      </span>
                    )}
                    {msg.sanitizationResult.piiDetected && msg.sanitizationResult.piiDetected.length > 0 && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-amber-500/20 text-amber-500 text-[9px] font-bold rounded uppercase tracking-tighter border border-amber-500/30">
                        <Info className="w-2.5 h-2.5" /> PII Masked
                      </span>
                    )}
                    {useModelArmor && !msg.sanitizationResult.blocked && msg.role === 'assistant' && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#34A853]/20 text-[#34A853] text-[9px] font-bold rounded uppercase tracking-tighter border border-[#34A853]/30">
                        <ShieldCheck className="w-2.5 h-2.5" /> Sanitized
                      </span>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded border border-blue-500/20 bg-blue-500/10 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-blue-400 animate-pulse" />
            </div>
            <div className="bg-blue-500/5 border border-blue-500/20 px-4 py-3 rounded-lg rounded-tl-none flex items-center gap-1.5">
              <span className="w-1 h-1 bg-blue-400 rounded-full animate-ping"></span>
              <span className="w-1 h-1 bg-blue-400 rounded-full animate-ping [animation-delay:0.2s]"></span>
              <span className="w-1 h-1 bg-blue-400 rounded-full animate-ping [animation-delay:0.4s]"></span>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 bg-white/[0.02] border-t border-white/10">
        <div className="relative flex items-center">
          <span className="absolute left-4 text-white/20 font-mono text-sm">&gt;</span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isLoading ? "THINKING..." : "INPUT_PROMPT_"}
            className="w-full pl-8 pr-12 py-3 bg-white/5 border border-white/10 rounded-lg text-xs font-mono text-white placeholder:text-white/20 focus:outline-none focus:ring-1 focus:ring-blue-500/50 transition-all uppercase"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className={`absolute right-2 p-1.5 rounded transition-all ${
              input.trim() && !isLoading 
                ? 'bg-[#4285F4] text-white shadow-lg shadow-blue-500/20 hover:bg-[#4285F4]/80' 
                : 'bg-white/5 text-white/10 cursor-not-allowed'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
};
