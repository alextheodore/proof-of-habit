import React from 'react';
import { HabitObject } from '../types';
import { LEVEL_THRESHOLDS } from '../constants';
import { Zap, CheckCircle, Clock, Shield, Award, Crown, Star, Hexagon } from 'lucide-react';

interface HabitCardProps {
  habit: HabitObject;
  onCheckIn: (habit: HabitObject) => void;
}

// Visual configuration for each level tier
const getLevelTier = (level: number) => {
  if (level >= 8) return { 
    name: 'LEGEND', 
    colors: 'border-amber-500/50 shadow-[0_0_30px_-5px_rgba(245,158,11,0.3)]', 
    text: 'text-amber-400', 
    bar: 'bg-gradient-to-r from-amber-600 to-yellow-400',
    icon: Crown,
    glow: 'group-hover:shadow-[0_0_40px_-5px_rgba(245,158,11,0.5)]'
  };
  if (level >= 7) return { 
    name: 'MASTER', 
    colors: 'border-fuchsia-500/50 shadow-[0_0_30px_-5px_rgba(217,70,239,0.3)]', 
    text: 'text-fuchsia-400', 
    bar: 'bg-gradient-to-r from-fuchsia-600 to-pink-400',
    icon: Star,
    glow: 'group-hover:shadow-[0_0_40px_-5px_rgba(217,70,239,0.5)]'
  };
  if (level >= 5) return { 
    name: 'ADEPT', 
    colors: 'border-cyan-500/50 shadow-[0_0_30px_-5px_rgba(6,182,212,0.3)]', 
    text: 'text-cyan-400', 
    bar: 'bg-gradient-to-r from-cyan-600 to-blue-400',
    icon: Award,
    glow: 'group-hover:shadow-[0_0_40px_-5px_rgba(6,182,212,0.5)]'
  };
  if (level >= 3) return { 
    name: 'APPRENTICE', 
    colors: 'border-emerald-500/50 shadow-[0_0_30px_-5px_rgba(16,185,129,0.3)]', 
    text: 'text-emerald-400', 
    bar: 'bg-gradient-to-r from-emerald-600 to-green-400',
    icon: Shield,
    glow: 'group-hover:shadow-[0_0_40px_-5px_rgba(16,185,129,0.5)]'
  };
  return { 
    name: 'NOVICE', 
    colors: 'border-slate-700/50', 
    text: 'text-slate-400', 
    bar: 'bg-slate-600',
    icon: Zap,
    glow: 'group-hover:shadow-[0_0_20px_-5px_rgba(148,163,184,0.3)]'
  };
};

export const HabitCard: React.FC<HabitCardProps> = ({ habit, onCheckIn }) => {
  const now = Date.now();
  const timeSinceCheckIn = now - habit.lastCheckInTimestamp;
  const COOLDOWN = 18 * 60 * 60 * 1000;
  
  const isAvailable = timeSinceCheckIn > COOLDOWN || habit.lastCheckInTimestamp === 0;
  const isAtRisk = timeSinceCheckIn > (30 * 60 * 60 * 1000) && habit.streak > 0;

  const tier = getLevelTier(habit.level);
  
  // Progress calculations
  const currentThreshold = LEVEL_THRESHOLDS[habit.level - 1] || 0;
  const nextThreshold = LEVEL_THRESHOLDS[habit.level] || (currentThreshold * 2);
  const isMaxLevel = habit.level >= LEVEL_THRESHOLDS.length;
  const progressPercent = isMaxLevel ? 100 : Math.min(100, Math.max(0, ((habit.streak - currentThreshold) / (nextThreshold - currentThreshold)) * 100));
  const remaining = isMaxLevel ? 0 : nextThreshold - habit.streak;

  const TierIcon = tier.icon;

  return (
    <div className={`relative group backdrop-blur-xl bg-slate-900/40 rounded-2xl border transition-all duration-300 ${tier.colors} ${tier.glow} overflow-hidden`}>
      
      {/* Internal Glass Reflection */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

      <div className="relative z-10 p-5 flex flex-col h-full">
        
        {/* Header Section */}
        <div className="flex gap-4 mb-4">
            {/* NFT Hexagon Frame */}
            <div className="relative shrink-0 w-20 h-20">
               <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-xl rotate-3 group-hover:rotate-6 transition-transform"></div>
               <div className="absolute inset-0 bg-slate-950 rounded-xl overflow-hidden border border-white/10 shadow-inner">
                  {habit.nftImage ? (
                    <img src={habit.nftImage} alt="NFT" className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-700">
                      <Hexagon size={24} />
                    </div>
                  )}
               </div>
               <div className="absolute -bottom-2 -right-2 bg-slate-900 border border-slate-700 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded text-slate-300">
                 L{habit.level}
               </div>
            </div>

            {/* Title & Meta */}
            <div className="flex-1 min-w-0">
               <div className="flex justify-between items-start">
                  <h3 className="text-lg font-bold text-white truncate group-hover:text-indigo-300 transition-colors">
                    {habit.name}
                  </h3>
                  <div className="flex items-center gap-1">
                     <span className={`text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-sm border border-white/5 bg-black/40 ${tier.text} flex items-center gap-1`}>
                        <TierIcon size={10} />
                        {tier.name}
                     </span>
                  </div>
               </div>
               <p className="text-xs text-slate-400 mt-1 line-clamp-2 font-mono leading-relaxed opacity-80 group-hover:opacity-100">{habit.description}</p>
            </div>
        </div>

        {/* Stats Grid - "Cockpit Style" */}
        <div className="grid grid-cols-2 gap-2 mb-4 bg-black/20 p-2 rounded-lg border border-white/5">
           <div className="flex flex-col items-center justify-center border-r border-white/5 p-1">
              <span className={`text-xl font-bold font-mono ${habit.streak > 0 ? 'text-white' : 'text-slate-600'}`}>{habit.streak}</span>
              <span className="text-[10px] text-slate-500 uppercase tracking-widest">Streak</span>
           </div>
           <div className="flex flex-col items-center justify-center p-1">
              <span className="text-xl font-bold font-mono text-white">{habit.totalCheckIns}</span>
              <span className="text-[10px] text-slate-500 uppercase tracking-widest">Total XP</span>
           </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
           <div className="flex justify-between text-[10px] font-mono text-slate-500 mb-1">
             <span>NEXT LEVEL</span>
             <span className={tier.text}>{remaining} REQ</span>
           </div>
           <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
             <div 
               className={`h-full ${tier.bar} shadow-[0_0_10px_rgba(255,255,255,0.3)] transition-all duration-700`}
               style={{ width: `${progressPercent}%` }}
             ></div>
           </div>
        </div>

        {/* Action Footer */}
        <div className="mt-auto flex justify-between items-center pt-3 border-t border-white/5">
           {isAtRisk && (
              <span className="text-orange-500 text-[10px] font-mono animate-pulse flex items-center gap-1">
                 <Clock size={10} /> DECAY IMMINENT
              </span>
           )}
           {!isAtRisk && <span className="text-slate-600 text-[10px] font-mono">ID: {habit.id.slice(0,8)}</span>}

           {isAvailable ? (
              <button 
                onClick={() => onCheckIn(habit)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2 rounded-lg shadow-lg shadow-indigo-500/20 transition-all hover:scale-105 active:scale-95 flex items-center gap-2 border border-indigo-400/30"
              >
                <Zap size={14} className="fill-white" />
                EXECUTE_CHECK_IN
              </button>
           ) : (
              <div className="flex items-center gap-2 text-slate-500 text-xs font-mono bg-slate-800/50 px-3 py-1.5 rounded-lg border border-slate-700">
                <Clock size={12} />
                <span>{Math.ceil((COOLDOWN - timeSinceCheckIn) / (1000 * 60 * 60))}H COOLING</span>
              </div>
           )}
        </div>

      </div>
    </div>
  );
};