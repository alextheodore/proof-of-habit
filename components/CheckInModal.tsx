import React, { useState, useRef, useEffect } from 'react';
import { HabitObject, VerificationResult } from '../types';
import { GeminiService } from '../services/geminiService';
import { Camera, Loader2, Upload, AlertCircle, CheckCircle2 } from 'lucide-react';

interface CheckInModalProps {
  habit: HabitObject | null;
  onClose: () => void;
  onConfirm: (habitId: string) => void;
}

export const CheckInModal: React.FC<CheckInModalProps> = ({ habit, onClose, onConfirm }) => {
  const [step, setStep] = useState<'INPUT' | 'VERIFYING' | 'RESULT'>('INPUT');
  const [proofText, setProofText] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!habit) {
      setStep('INPUT');
      setProofText('');
      setImage(null);
      setResult(null);
    }
  }, [habit]);

  if (!habit) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVerify = async () => {
    setStep('VERIFYING');
    
    // Extract base64 properly
    const base64Image = image ? image.split(',')[1] : undefined;

    const verification = await GeminiService.verifyProof(
      habit.name,
      habit.description,
      proofText,
      base64Image
    );

    setResult(verification);
    setStep('RESULT');
  };

  const handleConfirm = () => {
    if (result?.verified) {
      onConfirm(habit.id);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
          <div>
             <h2 className="text-xl font-bold text-white">Proof of Habit</h2>
             <p className="text-slate-400 text-sm">Verify your progress on-chain</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">✕</button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          
          {step === 'INPUT' && (
            <div className="space-y-6">
              <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                <p className="text-slate-300 text-sm mb-2 font-semibold">Habit Target</p>
                <div className="text-white text-lg">{habit.name}</div>
                <div className="text-slate-400 text-sm">{habit.description}</div>
              </div>

              <div>
                <label className="block text-slate-300 text-sm mb-2">How did it go? (Required)</label>
                <textarea 
                  value={proofText}
                  onChange={(e) => setProofText(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none h-24 resize-none"
                  placeholder="I spent 15 minutes doing..."
                />
              </div>

              <div>
                <label className="block text-slate-300 text-sm mb-2">Photo Proof (Optional but Recommended)</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed ${image ? 'border-indigo-500 bg-indigo-500/10' : 'border-slate-700 hover:border-slate-500'} rounded-xl h-32 flex flex-col items-center justify-center cursor-pointer transition-colors`}
                >
                   {image ? (
                     <img src={image} alt="Preview" className="h-full w-full object-contain p-2" />
                   ) : (
                     <>
                        <Camera className="text-slate-400 mb-2" />
                        <span className="text-slate-500 text-xs">Tap to upload proof</span>
                     </>
                   )}
                   <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload}/>
                </div>
              </div>
            </div>
          )}

          {step === 'VERIFYING' && (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
               <Loader2 className="w-12 h-12 text-indigo-500 animate-spin" />
               <div className="text-center">
                 <h3 className="text-white font-semibold text-lg">AI Validator is analyzing...</h3>
                 <p className="text-slate-400 text-sm mt-1">Verifying your habit proof against criteria.</p>
               </div>
            </div>
          )}

          {step === 'RESULT' && result && (
            <div className="space-y-6 text-center py-4">
               <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center ${result.verified ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                  {result.verified ? <CheckCircle2 size={32} /> : <AlertCircle size={32} />}
               </div>
               
               <div>
                  <h3 className={`text-xl font-bold ${result.verified ? 'text-emerald-400' : 'text-red-400'}`}>
                    {result.verified ? 'Proof Verified' : 'Verification Failed'}
                  </h3>
                  <p className="text-slate-300 mt-2 px-4 italic">"{result.reason}"</p>
                  <div className="mt-4 inline-block bg-slate-800 rounded-full px-3 py-1 text-xs text-slate-400 border border-slate-700">
                    Confidence: {(result.confidence * 100).toFixed(0)}%
                  </div>
               </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-800 bg-slate-900">
          {step === 'INPUT' && (
             <button 
                onClick={handleVerify}
                disabled={proofText.length < 5}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-bold py-3 rounded-lg shadow-lg shadow-indigo-900/50 transition-all"
             >
                Verify with AI
             </button>
          )}

          {step === 'RESULT' && (
            <div className="flex gap-3">
              <button onClick={() => setStep('INPUT')} className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-semibold py-3 rounded-lg transition-colors">
                Try Again
              </button>
              {result?.verified && (
                <button 
                  onClick={handleConfirm}
                  className="flex-[2] bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-lg shadow-lg shadow-emerald-900/50 transition-all flex items-center justify-center gap-2"
                >
                  <Upload size={18} />
                  Sign Transaction
                </button>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
