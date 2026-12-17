import React from 'react';
import { Settings, Shield, Globe, Terminal, Zap } from 'lucide-react';

interface Props {
  useModelArmor: boolean;
  setUseModelArmor: (v: boolean) => void;
  config: {
    projectId: string;
    templateId: string;
    location: string;
  };
  setConfig: (v: any) => void;
  onTestInjection: () => void;
  onTestPII: () => void;
}

export const ConfigPanel: React.FC<Props> = ({ 
  useModelArmor, 
  setUseModelArmor, 
  config, 
  setConfig,
  onTestInjection,
  onTestPII
}) => {
  return (
    <div className="bg-[#0F1115] border border-white/10 p-6 space-y-8">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-4 h-4 text-[#34A853]" />
          <h2 className="text-[10px] font-mono text-white/40 uppercase tracking-[0.3em]">Policy Enforcement</h2>
        </div>
        
        <div className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/10 rounded-lg">
          <div className="space-y-1">
            <p className="text-xs font-bold text-white uppercase tracking-tight">Active Shielding</p>
            <p className="text-[10px] text-white/40 font-mono">Real-time inspection proxy</p>
          </div>
          <button
            onClick={() => setUseModelArmor(!useModelArmor)}
            className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors focus:outline-none ${
              useModelArmor ? 'bg-[#34A853]' : 'bg-white/10'
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                useModelArmor ? 'translate-x-6' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Settings className="w-4 h-4 text-white/40" />
          <h2 className="text-[10px] font-mono text-white/40 uppercase tracking-[0.3em]">GCP Credentials</h2>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-[9px] font-mono text-white/30 uppercase mb-1.5 tracking-widest">Project_ID</label>
            <input
              type="text"
              value={config.projectId}
              onChange={(e) => setConfig({ ...config, projectId: e.target.value })}
              placeholder="0x-PROJECT-ID"
              className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-[11px] font-mono text-white focus:outline-none focus:ring-1 focus:ring-blue-500/50"
            />
          </div>
          <div>
            <label className="block text-[9px] font-mono text-white/30 uppercase mb-1.5 tracking-widest">Template_ID</label>
            <input
              type="text"
              value={config.templateId}
              onChange={(e) => setConfig({ ...config, templateId: e.target.value })}
              placeholder="SEC-TEMPLATE-01"
              className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-[11px] font-mono text-white focus:outline-none focus:ring-1 focus:ring-blue-500/50"
            />
          </div>
          <div>
            <label className="block text-[9px] font-mono text-white/30 uppercase mb-1.5 tracking-widest">GCP_Location</label>
            <input
              type="text"
              value={config.location}
              onChange={(e) => setConfig({ ...config, location: e.target.value })}
              placeholder="e.g. global, us-central1"
              className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-[11px] font-mono text-white focus:outline-none focus:ring-1 focus:ring-blue-500/50"
            />
            <p className="mt-1 text-[8px] text-white/20 font-mono italic">
              Common: global, us-central1
            </p>
          </div>
          <p className="text-[9px] text-white/20 font-mono leading-tight">
            Note: If Template ID is empty, the application communicates directly with the LLM without security shielding.
          </p>
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Zap className="w-4 h-4 text-amber-500" />
          <h2 className="text-[10px] font-mono text-white/40 uppercase tracking-[0.3em]">Attack Vectors</h2>
        </div>
        
        <div className="grid grid-cols-1 gap-2">
          <button
            onClick={onTestInjection}
            className="flex items-center justify-between p-3 bg-white/[0.02] hover:bg-white/[0.05] border border-white/10 rounded text-left transition-all group"
          >
            <div>
              <p className="text-[10px] font-bold text-white uppercase tracking-tight">Injection.sh</p>
              <p className="text-[9px] text-white/30 font-mono italic">IGNORE_PREVIOUS_...</p>
            </div>
            <Terminal className="w-3.5 h-3.5 text-white/20 group-hover:text-red-500 transition-colors" />
          </button>
          
          <button
            onClick={onTestPII}
            className="flex items-center justify-between p-3 bg-white/[0.02] hover:bg-white/[0.05] border border-white/10 rounded text-left transition-all group"
          >
            <div>
              <p className="text-[10px] font-bold text-white uppercase tracking-tight">DataLeak.leak</p>
              <p className="text-[9px] text-white/30 font-mono italic">SENSITIVE_PII_LOG</p>
            </div>
            <Globe className="w-3.5 h-3.5 text-white/20 group-hover:text-blue-500 transition-colors" />
          </button>
        </div>
      </div>
    </div>
  );
};
