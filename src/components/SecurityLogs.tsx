import React from 'react';
import { Shield, Lock, Eye, AlertTriangle, CheckCircle2, History } from 'lucide-react';
import { Message, SanitizationResult } from '../types';

interface Props {
  messages: Message[];
}

export const SecurityLogs: React.FC<Props> = ({ messages }) => {
  const securityEvents = messages
    .filter(m => m.sanitizationResult || m.role === 'assistant')
    .slice(-10) // Show last 10 events
    .reverse();

  return (
    <div className="flex flex-col h-full bg-[#0F1115] border border-white/10 p-6 overflow-hidden">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-white/40" />
          <h2 className="text-[10px] font-mono text-white/40 uppercase tracking-[0.3em]">Telemetry Feed</h2>
        </div>
        <span className="text-[10px] font-mono text-[#34A853] animate-pulse uppercase tracking-widest">Live Monitoring</span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
        {securityEvents.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center opacity-20">
            <Shield className="w-12 h-12 text-white mb-4" />
            <p className="text-[10px] text-white font-mono uppercase tracking-widest">No Traffic Detected</p>
          </div>
        ) : (
          securityEvents.map((msg, i) => (
            <div key={msg.id} className="space-y-4">
              {/* Prompt Log */}
              {msg.role === 'user' && msg.sanitizationResult && (
                <div className="space-y-2">
                  <h3 className="text-[10px] font-mono uppercase tracking-widest text-white/40">Inbound Data Object</h3>
                  <div className={`p-4 bg-white/[0.02] border border-white/10 font-mono text-[11px] leading-relaxed relative overflow-hidden ${
                    msg.sanitizationResult.blocked ? 'border-l-2 border-l-[#EA4335]' : 'border-l-2 border-l-[#34A853]'
                  }`}>
                    {msg.sanitizationResult.blocked && (
                      <div className="absolute top-0 right-0 p-2 opacity-10">
                         <AlertTriangle className="w-12 h-12 text-[#EA4335]" />
                      </div>
                    )}
                    
                    <div className="flex items-center justify-between mb-3 opacity-40">
                      <span className="uppercase tracking-tighter">Sequence: 0x{msg.id.slice(-4)}</span>
                      <span>{new Date(msg.timestamp).toLocaleTimeString()}</span>
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <p className="text-white/30 uppercase text-[9px] mb-1">Payload:</p>
                        <p className="text-white/80 break-words line-clamp-3 italic">"{msg.sanitizationResult.originalText}"</p>
                      </div>
                      
                      {msg.sanitizationResult.blocked ? (
                        <div className="text-[#EA4335] font-bold uppercase tracking-widest">
                          [CRITICAL_THREAT_DETECTED]
                          <p className="text-[10px] mt-1 opacity-80 normal-case font-medium text-white/60">
                            Reason: {msg.sanitizationResult.reason}
                          </p>
                        </div>
                      ) : (
                        <div className="text-[#34A853] font-bold uppercase tracking-widest flex items-center gap-2">
                          <CheckCircle2 className="w-3 h-3" />
                          [SAFE_TO_PROCESS]
                          {msg.sanitizationResult.piiDetected && msg.sanitizationResult.piiDetected.length > 0 && (
                            <span className="text-amber-500 ml-2">[PII_REDACTED]</span>
                          )}
                        </div>
                      )}

                      {msg.sanitizationResult.sanitizedText !== msg.sanitizationResult.originalText && (
                        <div className="pt-2 border-t border-white/5">
                          <p className="text-white/30 uppercase text-[9px] mb-1">Sanitized Forward:</p>
                          <p className="text-blue-400">"{msg.sanitizationResult.sanitizedText}"</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Response Log */}
              {msg.role === 'assistant' && (
                <div className="space-y-2 opacity-60">
                   <h3 className="text-[10px] font-mono uppercase tracking-widest text-white/40">Model Egress Output</h3>
                   <div className="p-4 bg-[#1A1D23] border border-white/10 font-mono text-[11px]">
                      <div className="text-blue-400 mb-2 italic underline underline-offset-4 decoration-blue-500/30">SENTINEL_RESPONSE:</div>
                      <p className="text-white/80 leading-relaxed italic">"{msg.originalContent || msg.content}"</p>
                   </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
      
      <div className="mt-6 pt-4 border-t border-white/10 flex justify-between items-center font-mono">
        <div className="space-y-1">
          <p className="text-[10px] text-white/30 uppercase">Architecture</p>
          <p className="text-[11px] text-white/80 font-bold tracking-tight">Stateless Gateway Proxy</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-white/30 uppercase">Integrity</p>
          <p className="text-[11px] text-[#34A853] font-bold">VERIFIED</p>
        </div>
      </div>
    </div>
  );
};
