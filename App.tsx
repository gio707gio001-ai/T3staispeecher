
import React, { useState } from 'react';
import { Mic, Sparkles, AlertCircle, History, Trash2, Info, Wand2 } from 'lucide-react';
import { generateSpeechFromText, optimizeScript } from './services/geminiService';
import { pcmBase64ToWavBlobUrl } from './utils/audioUtils';
import { VoiceName, GeneratedAudio } from './types';
import AudioPlayer from './components/AudioPlayer';

const App: React.FC = () => {
  const [text, setText] = useState('');
  const [selectedVoice, setSelectedVoice] = useState<VoiceName>(VoiceName.Kore);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<GeneratedAudio[]>([]);

  const handleUseExample = () => {
    setText('მოგესალმებით! ეძებთ საუკეთესო ხმას თქვენი რეკლამისთვის? ჩვენი სტუდია გთავაზობთ უმაღლესი ხარისხის ქართულ გახმოვანებას. გახადეთ თქვენი ბრენდი გამორჩეული!');
  };

  const handleWarriorExample = () => {
    setSelectedVoice(VoiceName.Warrior);
    setText('წინ, მეგობრებო! ჩვენი მამული ჩვენს სიმტკიცეს ელის. უკან დახევა არ არსებობს! მხოლოდ გამარჯვება, მხოლოდ დიდება! ჩვენი სული გაუტეხელია!');
  };

  const handleOptimize = async () => {
    if (!text.trim() || isOptimizing) return;
    
    setIsOptimizing(true);
    setError(null);
    try {
      const optimized = await optimizeScript(text);
      setText(optimized);
    } catch (err: any) {
      setError("ფონეტიკური დამუშავება ვერ მოხერხდა. სცადეთ მოგვიანებით.");
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleGenerate = async () => {
    if (!text.trim()) return;

    setIsGenerating(true);
    setError(null);

    try {
      const base64Audio = await generateSpeechFromText(text, selectedVoice);
      const wavUrl = pcmBase64ToWavBlobUrl(base64Audio);

      const newItem: GeneratedAudio = {
        id: crypto.randomUUID(),
        text: text,
        url: wavUrl,
        timestamp: Date.now(),
        voice: selectedVoice
      };

      setHistory(prev => [newItem, ...prev]);
    } catch (err: any) {
      setError(err.message || 'Failed to generate speech. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDelete = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  const clearHistory = () => {
    if (window.confirm('Are you sure you want to clear your generation history?')) {
      setHistory([]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 selection:bg-indigo-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 backdrop-blur-md bg-white/80">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-indigo-200 shadow-lg">
              <Mic className="text-white w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-none text-slate-800">
                Georgian Voiceover Studio
              </h1>
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter mt-0.5">Professional AI Media tools</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs font-semibold px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100">
             <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse"></div>
             Gemini 2.5 Flash Engine
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        
        {/* Main Interface Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Controls Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8">
              <div className="flex justify-between items-end mb-4">
                <div>
                  <h2 className="text-sm font-bold text-slate-700 mb-1 uppercase tracking-wider">Script Input</h2>
                  <p className="text-xs text-slate-400">Write your text, then optimize for naturalness</p>
                </div>
                <div className="flex gap-2 flex-wrap justify-end">
                  <button 
                    onClick={handleUseExample}
                    className="text-xs font-bold text-slate-500 hover:text-indigo-600 px-3 py-1.5 bg-slate-50 rounded-lg transition-all border border-transparent hover:border-indigo-100"
                  >
                    Ad Template
                  </button>
                  <button 
                    onClick={handleWarriorExample}
                    className="text-xs font-bold text-amber-600 hover:text-amber-700 px-3 py-1.5 bg-amber-50 rounded-lg transition-all border border-amber-100"
                  >
                    Warrior Spirit
                  </button>
                  <button 
                    onClick={handleOptimize}
                    disabled={!text.trim() || isOptimizing}
                    className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 px-3 py-1.5 bg-indigo-50 rounded-lg transition-all border border-indigo-100 disabled:opacity-50"
                  >
                    {isOptimizing ? (
                      <div className="animate-spin w-3 h-3 border-2 border-indigo-600 border-t-transparent rounded-full" />
                    ) : (
                      <Wand2 size={14} />
                    )}
                    Optimize Script
                  </button>
                </div>
              </div>
              
              <div className="relative group">
                <textarea
                  id="script"
                  rows={8}
                  className={`w-full p-5 rounded-2xl border ${isOptimizing ? 'border-indigo-300 bg-indigo-50/30' : 'border-slate-200 bg-slate-50/50'} focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 resize-none text-lg leading-relaxed transition-all placeholder:text-slate-300`}
                  placeholder="მაგალითად: ჩვენ გთავაზობთ საუკეთესო ხარისხს..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
                <div className="absolute bottom-4 right-4 text-[10px] font-mono text-slate-400 bg-white px-2 py-1 rounded border">
                  {text.length} CHARS
                </div>
                {isOptimizing && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/20 backdrop-blur-[1px] rounded-2xl">
                    <div className="bg-white px-4 py-2 rounded-full shadow-lg border border-indigo-100 flex items-center gap-2 animate-bounce">
                      <Sparkles size={16} className="text-indigo-600" />
                      <span className="text-xs font-bold text-indigo-600">ბუნებრივი ჟღერადობის მომზადება...</span>
                    </div>
                  </div>
                )}
              </div>

              {error && (
                <div className="mt-4 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-sm text-red-700 animate-in fade-in slide-in-from-top-2">
                  <AlertCircle size={18} className="mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-bold mb-0.5">Generation Error</p>
                    <p className="opacity-90 leading-tight">{error}</p>
                  </div>
                </div>
              )}

              <div className="mt-8 pt-8 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-6">
                 <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2.5">
                      Voice Artist Profile
                    </label>
                    <select
                      value={selectedVoice}
                      onChange={(e) => setSelectedVoice(e.target.value as VoiceName)}
                      className="block w-full px-4 py-3 text-sm font-medium border-slate-200 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 rounded-xl bg-slate-50 border cursor-pointer hover:bg-slate-100 transition-all appearance-none outline-none"
                    >
                      <option value={VoiceName.Kore}>Kore — ქალის ხმა (სტანდარტული)</option>
                      <option value={VoiceName.Puck}>Puck — ნაზი ქალის ხმა</option>
                      <option value={VoiceName.Charon}>Charon — მამაკაცის ხმა</option>
                      <option value={VoiceName.Fenrir}>Fenrir — ძლიერი მამაკაცის ხმა</option>
                      <option value={VoiceName.Zephyr}>Zephyr — მსუბუქი მამაკაცის ხმა</option>
                      <option value={VoiceName.Warrior}>Warrior — ქართველი მეომარი (ბოხი, ნაომარი)</option>
                    </select>
                 </div>
                 
                 <div className="flex items-end">
                    <button
                      onClick={handleGenerate}
                      disabled={isGenerating || !text.trim() || isOptimizing}
                      className="w-full flex items-center justify-center gap-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold py-3.5 px-6 rounded-2xl transition-all shadow-xl shadow-indigo-600/10 hover:shadow-indigo-600/20 active:scale-[0.97]"
                    >
                      {isGenerating ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white"></div>
                          Synthesizing...
                        </>
                      ) : (
                        <>
                          <Sparkles size={18} />
                          Synthesize Speech
                        </>
                      )}
                    </button>
                 </div>
              </div>
            </div>

            {/* Hint Box */}
            <div className="bg-indigo-600 rounded-3xl p-6 text-white flex gap-4 items-center">
              <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center flex-shrink-0">
                <Info className="text-white" size={24} />
              </div>
              <div>
                <h4 className="font-bold text-sm mb-1">Expert Optimization Active</h4>
                <p className="text-xs opacity-90 leading-relaxed">
                  The "Optimize" tool adds phonetic guides and breath markers (like ... and —) to prevent robot-like speech. Always use it for brand names or complex words!
                </p>
              </div>
            </div>
          </div>

          {/* Sidebar / History Column */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 h-[calc(100vh-140px)] sticky top-24 flex flex-col">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
                    <History className="text-indigo-600" size={18} />
                  </div>
                  <h3 className="font-bold text-slate-800">Studio Library</h3>
                </div>
                {history.length > 0 && (
                  <button 
                    onClick={clearHistory}
                    className="text-[10px] font-bold text-slate-400 hover:text-red-500 uppercase tracking-widest transition-colors"
                  >
                    Clear All
                  </button>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {history.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center px-8">
                    <div className="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center mb-4">
                      <Mic size={32} className="text-slate-200" />
                    </div>
                    <h4 className="font-bold text-slate-800 mb-1">No recordings yet</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Generated audio will appear here for you to preview and download.
                    </p>
                  </div>
                ) : (
                  history.map((item) => (
                    <div key={item.id} className="group animate-in fade-in slide-in-from-right-4 duration-300">
                      <div className="flex justify-between items-center mb-2 px-1">
                        <div className="flex items-center gap-2">
                           <span className="text-[10px] font-bold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full uppercase tracking-tighter">
                            {item.voice}
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium">
                            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <button 
                          onClick={() => handleDelete(item.id)}
                          className="text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                          title="Remove from history"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      
                      <p className="text-xs font-medium text-slate-600 mb-3 px-1 line-clamp-1 italic">
                        "{item.text}"
                      </p>

                      <AudioPlayer src={item.url} fileName={`georgian_ad_${item.id.slice(0,4)}.wav`} />
                    </div>
                  ))
                )}
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-100 rounded-b-3xl">
                <p className="text-[10px] text-center text-slate-400 font-bold uppercase tracking-widest">
                  High Fidelity 24kHz • PCM Mono
                </p>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;
