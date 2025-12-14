import React, { useState, useEffect, useMemo } from 'react';
import { MOCK_WALLET_ADDRESS, HABIT_CATEGORIES } from './constants';
import { HabitObject, WalletState } from './types';
import { MockChainService } from './services/mockChainService';
import { GeminiService } from './services/geminiService';
import { HabitCard } from './components/HabitCard';
import { CheckInModal } from './components/CheckInModal';
import { CreateHabitModal } from './components/CreateHabitModal';
import { RewardClaimModal } from './components/RewardClaimModal';
import { Wallet, Plus, Terminal, RefreshCw, Trophy, Activity, Flame, Target, Layers, Globe, Box, Cpu } from 'lucide-react';

const App: React.FC = () => {
  const [wallet, setWallet] = useState<WalletState>({
    connected: false,
    address: null,
    balance: 0
  });

  const [habits, setHabits] = useState<HabitObject[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedHabit, setSelectedHabit] = useState<HabitObject | null>(null);
  const [isMintModalOpen, setIsMintModalOpen] = useState(false);
  const [toast, setToast] = useState<{msg: string, type: 'success'|'error'} | null>(null);
  const [coachTip, setCoachTip] = useState<string | null>(null);
  
  // Reward Modal State
  const [rewardModal, setRewardModal] = useState<{isOpen: boolean, habitName: string, amount: number}>({ isOpen: false, habitName: '', amount: 0 });

  // Dashboard State
  const [activeCategory, setActiveCategory] = useState<string>('All');

  // Initial Load - Check for existing connection or load mock data
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      
      // Check if a real wallet is already connected
      if (typeof window.ethereum !== 'undefined') {
        try {
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          if (accounts.length > 0) {
            setWallet({
              connected: true,
              address: accounts[0],
              balance: 1500 // Simulated balance for game logic
            });
            await fetchHabits(accounts[0]);
            setLoading(false);
            return;
          }
        } catch (e) {
          console.error("Silent connect failed", e);
        }
      }

      // If no real wallet, we start disconnected. 
      // User must click "Connect Node" to initiate.
      setLoading(false);
    };
    init();
  }, []);

  const connectWallet = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        setLoading(true);
        // Request account access
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        
        if (accounts.length > 0) {
          const address = accounts[0];
          setWallet({
            connected: true,
            address: address,
            balance: 1500 // Still simulated for this demo app as we don't have a real indexer
          });
          await fetchHabits(address);
          showToast("WALLET_CONNECTED", 'success');
        }
      } catch (error) {
        console.error("User denied connection", error);
        showToast("CONNECTION_REFUSED", 'error');
      } finally {
        setLoading(false);
      }
    } else {
      // Fallback to Mock Wallet if no extension found (for demo purposes)
      setLoading(true);
      await new Promise(r => setTimeout(r, 800));
      setWallet({
        connected: true,
        address: MOCK_WALLET_ADDRESS,
        balance: 1500
      });
      await fetchHabits(MOCK_WALLET_ADDRESS);
      setLoading(false);
      showToast("MOCK_NODE_CONNECTED (No Extension)", 'success');
    }
  };

  const fetchHabits = async (addr: string) => {
    const data = await MockChainService.getHabits(addr);
    setHabits([...data]);
  };

  const handleMint = async (name: string, desc: string, cat: string, imageUrl?: string) => {
    if (!wallet.address) return;
    try {
      await MockChainService.mintHabit(wallet.address, name, desc, cat, imageUrl);
      await fetchHabits(wallet.address);
      showToast("OBJECT_MINTED_ON_LEDGER", 'success');
      setActiveCategory('All');
    } catch (e) {
      showToast("MINT_FAILURE", 'error');
    }
  };

  const handleCheckInConfirm = async (habitId: string) => {
    try {
      const res = await MockChainService.checkIn(habitId);
      if (res.success && wallet.address) {
        if (res.habit) {
          const tip = await GeminiService.getCoachTip(res.habit.streak, res.habit.name);
          setCoachTip(tip);
        }
        await fetchHabits(wallet.address);
        
        setSelectedHabit(null); // Close check-in modal
        
        // Calculate dynamic reward based on streak and level
        const baseReward = 10;
        const streakBonus = res.habit ? Math.min(res.habit.streak, 50) : 0;
        const totalReward = baseReward + streakBonus;

        // Trigger Reward Claim Flow
        setRewardModal({
            isOpen: true,
            habitName: res.habit?.name || 'Habit Protocol',
            amount: totalReward
        });

      } else {
        showToast(res.message, 'error');
      }
    } catch (e) {
      showToast("TX_DROPPED", 'error');
    }
  };

  const handleClaimReward = async () => {
     // Update simulated balance
     setWallet(prev => ({ ...prev, balance: prev.balance + rewardModal.amount }));
     showToast(`REWARD_CLAIMED: ${rewardModal.amount} IOTA`, 'success');
     setRewardModal(prev => ({ ...prev, isOpen: false }));
  };

  const handleFreeze = async (habit: HabitObject) => {
    const COST = 50;
    if (wallet.balance < COST) {
      showToast("INSUFFICIENT_IOTA_BALANCE", 'error');
      return;
    }

    try {
       const res = await MockChainService.purchaseFreeze(habit.id);
       if (res.success && wallet.address) {
         setWallet(prev => ({ ...prev, balance: prev.balance - COST }));
         await fetchHabits(wallet.address);
         showToast("STREAK_FREEZE_ACTIVATED (-50 IOTA)", 'success');
       } else {
         showToast(res.message, 'error');
       }
    } catch(e) {
      showToast("TRANSACTION_FAILED", 'error');
    }
  };

  const showToast = (msg: string, type: 'success'|'error') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const stats = useMemo(() => {
    const totalXP = habits.reduce((acc, h) => acc + (h.totalCheckIns * 10) + (h.level * 50), 0);
    const bestStreak = habits.reduce((acc, h) => Math.max(acc, h.streak), 0);
    const now = Date.now();
    const COOLDOWN = 18 * 60 * 60 * 1000;
    const completedToday = habits.filter(h => {
        const timeSince = now - h.lastCheckInTimestamp;
        return h.lastCheckInTimestamp > 0 && timeSince < COOLDOWN;
    }).length;
    return { totalXP, bestStreak, completedToday, totalHabits: habits.length };
  }, [habits]);

  const filteredHabits = habits.filter(h => activeCategory === 'All' || h.category === activeCategory);

  const formatAddress = (addr: string | null) => {
    if (!addr) return '';
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <div className="min-h-screen text-slate-200 selection:bg-cyan-500/30 font-sans pb-20 relative">
      
      {/* Navbar - Glass Header */}
      <nav className="sticky top-0 z-40 w-full backdrop-blur-md bg-black/40 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600/20 border border-indigo-500/50 p-1.5 rounded-lg shadow-[0_0_15px_-3px_rgba(79,70,229,0.5)]">
              <Terminal size={20} className="text-indigo-400" />
            </div>
            <h1 className="font-bold text-xl tracking-tight text-white font-mono uppercase">
              <span className="text-indigo-400">Habit</span>_Node<span className="animate-pulse text-indigo-500">_</span>
            </h1>
          </div>

          <div className="flex items-center gap-4">
             {wallet.connected ? (
               <div className="flex items-center gap-4 bg-slate-900/60 border border-slate-700/50 px-4 py-1.5 rounded-lg hover:border-indigo-500/50 transition-colors cursor-pointer group">
                  <span className="text-xs text-indigo-400 font-mono font-bold tracking-wider group-hover:text-indigo-300 transition-colors">{wallet.balance} IOTA</span>
                  <div className="w-px h-4 bg-slate-700"></div>
                  <div className="flex items-center gap-2">
                    <Wallet size={14} className="text-slate-400 group-hover:text-white" />
                    <span className="text-xs font-mono text-slate-300">{formatAddress(wallet.address)}</span>
                  </div>
               </div>
             ) : (
               <button 
                 onClick={connectWallet}
                 className="bg-indigo-600 hover:bg-indigo-500 transition-colors text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-lg shadow-indigo-500/20"
               >
                 Connect Node
               </button>
             )}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        
        {/* HUD - Heads Up Display Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
           {/* HUD Card 1 */}
           <div className="relative overflow-hidden bg-slate-900/40 border border-indigo-500/30 p-4 rounded-xl group hover:bg-slate-900/60 transition-colors">
              <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity"><Activity size={64} /></div>
              <p className="text-indigo-400 text-[10px] font-mono font-bold tracking-widest mb-1">TOTAL_XP</p>
              <p className="text-3xl font-bold text-white font-mono tracking-tighter">{stats.totalXP.toLocaleString()}</p>
              <div className="h-0.5 w-full bg-slate-800 mt-3 relative overflow-hidden">
                <div className="absolute inset-0 bg-indigo-500 w-2/3 shadow-[0_0_10px_rgba(99,102,241,0.5)]"></div>
              </div>
           </div>

           {/* HUD Card 2 */}
           <div className="relative overflow-hidden bg-slate-900/40 border border-amber-500/30 p-4 rounded-xl group hover:bg-slate-900/60 transition-colors">
              <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity"><Flame size={64} /></div>
              <p className="text-amber-400 text-[10px] font-mono font-bold tracking-widest mb-1">MAX_STREAK</p>
              <p className="text-3xl font-bold text-white font-mono tracking-tighter">{stats.bestStreak}<span className="text-sm text-slate-500 ml-1">DAYS</span></p>
              <div className="h-0.5 w-full bg-slate-800 mt-3 relative overflow-hidden">
                <div className="absolute inset-0 bg-amber-500 w-1/2 shadow-[0_0_10px_rgba(245,158,11,0.5)]"></div>
              </div>
           </div>

           {/* HUD Card 3 */}
           <div className="relative overflow-hidden bg-slate-900/40 border border-emerald-500/30 p-4 rounded-xl group hover:bg-slate-900/60 transition-colors">
              <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity"><Target size={64} /></div>
              <p className="text-emerald-400 text-[10px] font-mono font-bold tracking-widest mb-1">DAILY_OPS</p>
              <p className="text-3xl font-bold text-white font-mono tracking-tighter">{stats.completedToday}<span className="text-slate-500 text-xl mx-1">/</span>{stats.totalHabits}</p>
              <div className="h-0.5 w-full bg-slate-800 mt-3 relative overflow-hidden">
                <div className="absolute inset-0 bg-emerald-500 w-full shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
              </div>
           </div>

           {/* HUD Card 4 */}
           <div className="relative overflow-hidden bg-slate-900/40 border border-purple-500/30 p-4 rounded-xl group hover:bg-slate-900/60 transition-colors">
              <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity"><Layers size={64} /></div>
              <p className="text-purple-400 text-[10px] font-mono font-bold tracking-widest mb-1">ACTIVE_NODES</p>
              <p className="text-3xl font-bold text-white font-mono tracking-tighter">{stats.totalHabits}</p>
              <div className="h-0.5 w-full bg-slate-800 mt-3 relative overflow-hidden">
                <div className="absolute inset-0 bg-purple-500 w-3/4 shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>
              </div>
           </div>
        </div>

        {/* Coach Tip */}
        {coachTip && (
           <div className="mb-10 p-1 rounded-2xl bg-gradient-to-r from-indigo-500/50 to-purple-600/50">
             <div className="bg-slate-950/90 p-5 rounded-xl flex items-start gap-4 relative overflow-hidden">
                <div className="bg-indigo-500/10 p-3 rounded-lg border border-indigo-500/20 text-indigo-400">
                   <Cpu size={24} />
                </div>
                <div>
                  <h4 className="text-indigo-400 text-[10px] font-mono font-bold uppercase tracking-widest mb-2">AI_NET_ADVISOR //</h4>
                  <p className="text-indigo-100 italic font-medium leading-relaxed">"{coachTip}"</p>
                </div>
                <button onClick={() => setCoachTip(null)} className="absolute top-3 right-3 text-slate-500 hover:text-white transition-colors">✕</button>
             </div>
           </div>
        )}

        {/* Controls */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-6 border-b border-white/5 pb-6">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2 font-mono tracking-tight">HABIT_NODES</h2>
            <p className="text-slate-400 text-sm">Manage your on-chain behavioral assets.</p>
          </div>
          
          <button 
            onClick={() => {
              if (wallet.connected) {
                setIsMintModalOpen(true);
              } else {
                showToast("CONNECT_WALLET_FIRST", 'error');
                connectWallet();
              }
            }}
            className="group relative px-6 py-3 font-bold text-white transition-all duration-300 bg-indigo-600 rounded-lg hover:bg-indigo-500 hover:shadow-[0_0_20px_rgba(79,70,229,0.5)] overflow-hidden"
          >
            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
            <div className="flex items-center gap-2">
              <Plus size={18} />
              <span className="font-mono">INITIALIZE_NEW_HABIT</span>
            </div>
          </button>
        </div>

        {/* Filters */}
        <div className="mb-8 overflow-x-auto pb-2 scrollbar-hide">
           <div className="flex gap-2">
              {['All', ...HABIT_CATEGORIES].map(cat => (
                <button 
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-1.5 rounded text-xs font-mono font-bold uppercase tracking-wider transition-all border ${activeCategory === cat ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500 shadow-[0_0_10px_-3px_rgba(99,102,241,0.5)]' : 'bg-slate-900/50 text-slate-500 border-slate-800 hover:border-slate-600'}`}
                >
                  {cat}
                </button>
              ))}
           </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex flex-col justify-center items-center h-64 gap-4">
            <RefreshCw className="animate-spin text-indigo-500" size={40} />
            <p className="text-indigo-400 text-xs font-mono animate-pulse">SYNCING_LEDGER_DATA...</p>
          </div>
        ) : !wallet.connected ? (
          <div className="text-center py-24 border border-dashed border-slate-800 rounded-3xl bg-slate-900/20 backdrop-blur-sm">
             <div className="mx-auto w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mb-4 text-slate-600">
               <Wallet size={24} />
             </div>
             <p className="text-slate-500 font-mono text-sm">NODE_OFFLINE</p>
             <p className="text-slate-600 text-xs mt-1">Connect your IOTA/EVM wallet to access the network.</p>
          </div>
        ) : filteredHabits.length === 0 ? (
          <div className="text-center py-24 border border-dashed border-slate-800 rounded-3xl bg-slate-900/20 backdrop-blur-sm">
             <div className="mx-auto w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mb-4 text-slate-600">
               <Layers size={24} />
             </div>
             <p className="text-slate-500 font-mono text-sm">NO_DATA_FOUND</p>
             <p className="text-slate-600 text-xs mt-1">Initialize a habit node to begin tracking.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredHabits.map(habit => (
              <HabitCard 
                key={habit.id} 
                habit={habit} 
                onCheckIn={(h) => setSelectedHabit(h)} 
                onFreeze={handleFreeze}
              />
            ))}
          </div>
        )}
      </main>

      {/* Network Footer */}
      <div className="fixed bottom-0 w-full bg-slate-950/90 backdrop-blur-xl border-t border-slate-800/50 py-1.5 px-6 flex justify-between items-center text-[10px] text-slate-500 font-mono z-30 shadow-[0_-10px_20px_-5px_rgba(0,0,0,0.5)]">
          <div className="flex items-center gap-6">
             <div className="flex items-center gap-2">
                <div className={`w-1.5 h-1.5 rounded-full ${wallet.connected ? 'bg-emerald-500 shadow-[0_0_5px_#10b981]' : 'bg-red-500'} animate-pulse`}></div>
                <span className={`${wallet.connected ? 'text-emerald-500' : 'text-red-500'} font-bold tracking-wider`}>{wallet.connected ? 'NET_ONLINE' : 'NET_OFFLINE'}</span>
             </div>
             <div className="hidden sm:flex items-center gap-2 opacity-70">
                <Globe size={10} />
                <span>IOTA_EVM_TESTNET</span>
             </div>
          </div>
          <div className="flex items-center gap-2 opacity-50">
             <Box size={10} />
             <span>BLOCK_HEIGHT: 18,245,901</span>
          </div>
      </div>

      <CheckInModal 
        habit={selectedHabit}
        onClose={() => setSelectedHabit(null)}
        onConfirm={handleCheckInConfirm}
      />

      <CreateHabitModal 
        isOpen={isMintModalOpen}
        onClose={() => setIsMintModalOpen(false)}
        onMint={handleMint}
      />

      <RewardClaimModal 
        isOpen={rewardModal.isOpen}
        habitName={rewardModal.habitName}
        rewardAmount={rewardModal.amount}
        onClose={() => setRewardModal(prev => ({...prev, isOpen: false}))}
        onClaim={handleClaimReward}
      />

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-12 right-6 pl-4 pr-6 py-3 rounded-lg shadow-2xl flex items-center gap-3 z-50 animate-bounce-in font-mono text-sm border ${toast.type === 'success' ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-400' : 'bg-red-950/90 border-red-500/50 text-red-400'}`}>
           <div className={`w-2 h-2 rounded-full ${toast.type === 'success' ? 'bg-emerald-400 shadow-[0_0_5px_#34d399]' : 'bg-red-400 shadow-[0_0_5px_#f87171]'}`}></div>
           <span className="font-bold tracking-wide">{toast.msg}</span>
        </div>
      )}

    </div>
  );
};

export default App;