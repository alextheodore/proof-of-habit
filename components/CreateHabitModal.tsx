import React, { useState } from 'react';
import { HABIT_CATEGORIES } from '../constants';
import { GeminiService } from '../services/geminiService';
import { Loader2, Plus, Sparkles, RefreshCcw, ImageIcon } from 'lucide-react';

interface CreateHabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onMint: (name: string, desc: string, cat: string, imageUrl?: string) => Promise<void>;
}

export const CreateHabitModal: React.FC<CreateHabitModalProps> = ({ isOpen, onClose, onMint }) => {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [category, setCategory] = useState<string>(HABIT_CATEGORIES[0]);
  const [loading, setLoading] = useState(false);
  
  // Image Generation State
  const [genLoading, setGenLoading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerateImage = async () => {
    if (!name) return;
    setGenLoading(true);
    const imgData = await GeminiService.generateHabitIcon(name, category);
    if (imgData) {
      setGeneratedImage(imgData);
    }
    setGenLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Pass generated image if available
    await onMint(name, desc, category, generatedImage || undefined);
    setLoading(false);
    onClose();
    // Reset form
    setName('');
    setDesc('');
    setGeneratedImage(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold text-white mb-6">Mint New Habit Object</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-slate-400 text-sm mb-1">Habit Name</label>
            <input 
              type="text" 
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="e.g. Morning Jog"
            />
          </div>
          
          <div>
            <label className="block text-slate-400 text-sm mb-1">Description</label>
            <textarea 
              required
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none h-20 resize-none"
              placeholder="What is the daily goal?"
            />
          </div>

          <div>
            <label className="block text-slate-400 text-sm mb-1">Category</label>
            <div className="grid grid-cols-2 gap-2">
              {HABIT_CATEGORIES.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`text-sm py-2 px-3 rounded-md border transition-all ${category === cat ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* AI Image Generation Section */}
          <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-700">
             <div className="flex justify-between items-center mb-2">
                <label className="text-slate-400 text-xs font-semibold uppercase">Habit NFT Icon</label>
                {name && !generatedImage && (
                  <button 
                    type="button"
                    onClick={handleGenerateImage}
                    disabled={genLoading}
                    className="text-xs flex items-center gap-1 text-indigo-400 hover:text-indigo-300 disabled:opacity-50"
                  >
                    {genLoading ? <Loader2 size={12} className="animate-spin"/> : <Sparkles size={12} />}
                    Generate Unique NFT
                  </button>
                )}
                {generatedImage && (
                   <button 
                     type="button" 
                     onClick={handleGenerateImage}
                     disabled={genLoading}
                     className="text-xs flex items-center gap-1 text-slate-400 hover:text-white"
                   >
                     <RefreshCcw size={10} /> Regenerate
                   </button>
                )}
             </div>

             <div className="relative w-full aspect-square bg-slate-900 rounded-lg border border-slate-700 flex flex-col items-center justify-center overflow-hidden group">
                {generatedImage ? (
                  <img src={generatedImage} alt="Generated NFT" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center p-4">
                     {genLoading ? (
                        <div className="flex flex-col items-center gap-2">
                          <Loader2 className="animate-spin text-indigo-500" size={24} />
                          <span className="text-xs text-slate-500">Creating unique asset...</span>
                        </div>
                     ) : (
                        <div className="flex flex-col items-center gap-1 opacity-40">
                          <ImageIcon size={32} />
                          <span className="text-[10px] text-slate-400">AI Generated Preview</span>
                        </div>
                     )}
                  </div>
                )}
             </div>
          </div>

          <div className="pt-4 flex gap-3">
             <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-lg text-slate-300 hover:bg-slate-800 transition-colors">
               Cancel
             </button>
             <button 
                type="submit" 
                disabled={loading || genLoading}
                className="flex-[2] bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-lg shadow-lg shadow-indigo-900/50 transition-all flex items-center justify-center gap-2"
             >
                {loading ? <Loader2 className="animate-spin" size={18} /> : <Plus size={18} />}
                {loading ? 'Minting...' : 'Mint Object'}
             </button>
          </div>
        </form>
      </div>
    </div>
  );
};