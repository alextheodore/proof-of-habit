import React, { useState, useEffect } from 'react';
import { Loader2, Wallet, CheckCircle2, ArrowRight, ShieldCheck } from 'lucide-react';

interface RewardClaimModalProps {
  isOpen: boolean;
  habitName: string;
  rewardAmount: number;
  onClose: () => void;
  onClaim: () => Promise<void>;
}

export const RewardClaimModal: React.FC<RewardClaimModalProps> = ({ isOpen, habitName, rewardAmount, onClose, onClaim }) => {
  const [state, setState] = useState<'IDLE' | 'CONNECTING' | 'SIGNING' | 'CONFIRMED'>('IDLE');

  useEffect(() => {
    if (isOpen) setState('IDLE');
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConnectAndClaim = async () => {
    setState('CONNECTING');
    await new Promise(r => setTimeout(r, 1000)); // Simulate finding extension
    setState('SIGNING');
    await new Promise(r => setTimeout(r, 1500)); // Simulate user approving
    await onClaim();
    setState('CONFIRMED');
    setTimeout(onClose, 1000);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-[#1a1a2e] border border-indigo-500/30 rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden relative font-sans animate-in zoom-in-95 duration-200">
        {/* Header mimicking a wallet extension */}
        <div className="bg-[#131320] p-4 flex items-center justify-between border-b border-white/5">
           <div className="flex items-center gap-2">
             <div className="w-6 h-6 rounded-full bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
               <Wallet size={14} className="text-white" />
             </div>
             <span className="text-xs font-bold text-slate-300 tracking-wide">IOTA Wallet</span>
           </div>
           <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">✕</button>
        </div>

        <div className="p-6 flex flex-col items-center text-center">
           {state === 'IDLE' && (
             <>
               <div className="w-16 h-16 bg-indigo-500/10 rounded-full flex items-center justify-center mb-4 border border-indigo-500/20 shadow-[0_0_20px_-5px_rgba(99,102,241,0.3)]">
                 <ShieldCheck size={32} className="text-indigo-400" />
               </div>
               <h3 className="text-white font-bold text-lg mb-1">Claim Reward</h3>
               <p className="text-slate-400 text-sm mb-6 leading-relaxed">Connect wallet to receive rewards for completing <span className="text-indigo-400 font-semibold block mt-1">"{habitName}"</span></p>
               
               <div className="bg-slate-900/50 w-full p-4 rounded-lg border border-white/5 mb-6">
                 <div className="flex justify-between items-center text-sm">
                   <span className="text-slate-500 font-medium">Reward</span>
                   <span className="text-emerald-400 font-bold font-mono text-lg">{rewardAmount} IOTA</span>
                 </div>
                 <div className="flex justify-between items-center text-xs mt-2 opacity-60">
                   <span className="text-slate-500">Network Fee</span>
                   <span className="text-slate-300 font-mono">~0.0002 IOTA</span>
                 </div>
               </div>

               <button 
                 onClick={handleConnectAndClaim}
                 className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-900/20 transition-all flex items-center justify-center gap-2 group"
               >
                 Connect & Claim
                 <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
               </button>
             </>
           )}

           {state === 'CONNECTING' && (
             <div className="py-8 w-full">
               <div className="relative w-12 h-12 mx-auto mb-6">
                 <div className="absolute inset-0 bg-indigo-500/20 rounded-full animate-ping"></div>
                 <div className="relative bg-slate-900 rounded-full p-2 border border-indigo-500/50">
                    <Wallet className="w-full h-full text-indigo-400" />
                 </div>
               </div>
               <h3 className="text-white font-bold">Connecting...</h3>
               <p className="text-slate-500 text-sm mt-2">Requesting connection to IOTA Wallet</p>
             </div>
           )}

           {state === 'SIGNING' && (
             <div className="py-8 w-full">
                <div className="relative w-12 h-12 mx-auto mb-6">
                  <div className="absolute inset-0 border-4 border-slate-700/50 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-t-indigo-500 border-r-indigo-500 rounded-full animate-spin"></div>
                </div>
               <h3 className="text-white font-bold">Signing...</h3>
               <p className="text-slate-500 text-sm mt-2">Please approve the transaction</p>
             </div>
           )}

           {state === 'CONFIRMED' && (
             <div className="py-8 animate-in fade-in zoom-in duration-300 w-full">
               <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mb-4 mx-auto text-emerald-500 border border-emerald-500/50 shadow-[0_0_20px_-5px_rgba(16,185,129,0.3)]">
                 <CheckCircle2 size={32} />
               </div>
               <h3 className="text-white font-bold text-lg">Confirmed</h3>
               <p className="text-emerald-400 font-mono mt-2 text-lg">+{rewardAmount} IOTA Sent</p>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};