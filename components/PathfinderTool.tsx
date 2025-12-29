import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Navigation, ArrowRight, Loader2, Compass, Locate, FileDown, X, Sparkles, Building2, Radio, Globe, Activity, Map as MapIcon, List, Target, Home, Eye, Scan, ExternalLink, AlertTriangle, Maximize2, CheckCircle2 } from 'lucide-react';
import { generateRouteSteps } from '../services/geminiService';
import { MOCK_PROPERTIES } from '../constants';
import { generateKaagzaat } from '../services/kaagzaatService';

const LOADING_STATUSES = [
  "Synchronizing Satellites...",
  "Calibrating Neural Map...",
  "Analyzing Traffic Density...",
  "Synthesizing Transit HUD...",
  "Finalizing Route Dossier..."
];

const RouteLoadingAnimation = () => {
  const [statusIndex, setStatusIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % LOADING_STATUSES.length);
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      className="mt-6 p-8 bg-slate-950/50 border border-indigo-500/20 rounded-3xl overflow-hidden relative"
    >
      <div className="relative z-10 flex flex-col items-center gap-6">
        <div className="flex items-center justify-center gap-8 md:gap-12">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Radio size={20} className="animate-pulse" />
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="flex gap-1.5">
               {[0, 1, 2].map(i => (
                 <motion.div 
                   key={i}
                   animate={{ scaleY: [1, 2, 1] }}
                   transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.1 }}
                   className="w-1 h-4 rounded-full bg-indigo-500/40"
                 />
               ))}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-lime-400/20 flex items-center justify-center text-lime-400">
            <Building2 size={20} />
          </div>
        </div>

        <div className="text-center space-y-2">
          <motion.p 
            key={statusIndex}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="text-[10px] font-black text-indigo-400 uppercase tracking-widest h-4"
          >
            {LOADING_STATUSES[statusIndex]}
          </motion.p>
        </div>
      </div>
    </motion.div>
  );
};

const TacticalMapHUD: React.FC<{ origin: string, dest: string }> = ({ origin, dest }) => (
    <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }}
        className="relative w-full aspect-[2/1] bg-slate-950 border border-indigo-500/30 rounded-3xl overflow-hidden mt-6"
    >
        <div className="absolute inset-0 opacity-10" style={{ 
            backgroundImage: `radial-gradient(circle at 2px 2px, rgba(99, 102, 241, 0.4) 1px, transparent 0)`,
            backgroundSize: '24px 24px'
        }} />
        
        <div className="absolute top-4 left-4 z-10 flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
            <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">TACTICAL OVERLAY ACTIVE</span>
        </div>

        <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative w-[80%] h-[60%] flex justify-between items-center">
                <div className="flex flex-col items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/50 flex items-center justify-center text-indigo-400">
                        <Home size={18} />
                    </div>
                    <span className="text-[8px] font-black text-white uppercase truncate max-w-[60px]">{origin || 'LOC_A'}</span>
                </div>
                <div className="flex-1 h-px bg-indigo-500/30 mx-4 relative">
                    <motion.div 
                        animate={{ left: ['0%', '100%'] }} 
                        transition={{ duration: 4, repeat: Infinity, ease: "linear" }} 
                        className="absolute -top-1 w-2 h-2 bg-lime-400 rounded-full shadow-[0_0_10px_rgba(163,230,53,0.8)]" 
                    />
                </div>
                <div className="flex flex-col items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-lime-600/20 border border-lime-500/50 flex items-center justify-center text-lime-400">
                        <Target size={18} />
                    </div>
                    <span className="text-[8px] font-black text-white uppercase truncate max-w-[60px]">{dest.split(',')[0]}</span>
                </div>
            </div>
        </div>
    </motion.div>
);

const PathfinderTool: React.FC = () => {
  const [origin, setOrigin] = useState('');
  const [dest, setDest] = useState(MOCK_PROPERTIES[0].address);
  const [loading, setLoading] = useState(false);
  const [route, setRoute] = useState<string[]>([]);
  const [mapsUrl, setMapsUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  
  const [isPromptOpen, setIsPromptOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '' });

  const selectedProperty = MOCK_PROPERTIES.find(p => p.address === dest) || MOCK_PROPERTIES[0];

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported');
      return;
    }

    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setOrigin(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        setLoading(false);
      },
      (err) => {
        setError('Location access denied. Please type manually.');
        setLoading(false);
      }
    );
  };

  const handleSimulate = async () => {
    if (!origin.trim()) {
        setError('INPUT_REQUIRED: Enter start point.');
        return;
    }
    setLoading(true);
    setError(null);
    setRoute([]);
    setMapsUrl(null);

    try {
        const result = await generateRouteSteps(origin, dest);
        setRoute(result.steps);
        setMapsUrl(result.mapsUrl || null);
        if (result.steps.length > 0) {
            setViewMode('list');
        }
    } catch (err: any) {
        if (err.message?.includes("PERMISSION_DENIED")) {
            setError("AUTH_REQUIRED: Select API Key.");
        } else {
            setError('SYTHESIS_ERROR: Check locations.');
        }
    } finally {
        setLoading(false);
    }
  };

  const handleExpandLive = () => {
    if (mapsUrl) {
      window.open(mapsUrl, '_blank');
    } else {
      const fallbackUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(dest)}`;
      window.open(fallbackUrl, '_blank');
    }
  };

  const handleGenerateDossier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || isGenerating) return;
    
    setIsGenerating(true);
    try {
        await generateKaagzaat({ 
            property: selectedProperty, 
            userName: formData.name, 
            userPhone: formData.phone, 
            userArea: origin, 
            routeSteps: route 
        });
        setIsPromptOpen(false);
        setFormData({ name: '', phone: '' });
    } finally {
        setIsGenerating(false);
    }
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-8 md:p-10 shadow-2xl relative overflow-hidden group hover:border-violet-500/30 transition-all h-full">
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-4">
            <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center shadow-lg group-hover:bg-violet-600 transition-all">
            <Navigation className="w-6 h-6 md:w-7 md:h-7 text-violet-400 group-hover:text-white transition-colors" />
            </div>
            <div>
            <h3 className="text-xl md:text-2xl font-black text-white uppercase tracking-tighter group-hover:text-violet-400 transition-colors">Pathfinder</h3>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Commute Synthesis</p>
            </div>
        </div>
        
        <div className="flex gap-2">
            {(route.length > 0 || mapsUrl) && (
                <button 
                    onClick={() => setViewMode(viewMode === 'map' ? 'list' : 'map')}
                    className={`p-3 rounded-2xl border transition-all ${viewMode === 'map' ? 'bg-violet-600 text-white border-violet-500' : 'bg-slate-800/80 text-slate-400 border-white/5 hover:text-white'}`}
                >
                    {viewMode === 'map' ? <List size={18} /> : <MapIcon size={18} />}
                </button>
            )}
        </div>
      </div>

      <div className="space-y-6">
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block ml-1">Current Coordinates</label>
          <div className="relative">
            <input 
              type="text" value={origin} onChange={e => setOrigin(e.target.value)}
              placeholder="Start address or GPS..."
              className="w-full bg-slate-950/50 border border-slate-800 rounded-xl pl-6 pr-14 py-4 text-white focus:border-violet-500 outline-none transition-all font-bold text-sm"
            />
            <button 
                onClick={handleGetLocation}
                disabled={loading}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-violet-400 transition-colors"
            >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <Locate size={18} />}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block ml-1">Asset Destination</label>
          <select 
            value={dest} onChange={e => setDest(e.target.value)}
            className="w-full bg-slate-950/50 border border-slate-800 rounded-xl px-6 py-4 text-white focus:border-violet-500 outline-none appearance-none cursor-pointer font-bold text-sm"
          >
            {MOCK_PROPERTIES.map(p => (
              <option key={p.id} value={p.address}>{p.title}</option>
            ))}
          </select>
        </div>

        <button 
          onClick={handleSimulate} disabled={loading}
          className="w-full py-5 bg-violet-600 hover:bg-lime-400 hover:text-black text-white font-black rounded-2xl uppercase tracking-widest text-[11px] transition-all active:scale-[0.98] shadow-xl"
        >
          {loading ? 'CALCULATING PATH...' : 'SYNTHESIZE ROUTE'}
        </button>

        <AnimatePresence>
          {error && (
              <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
                  <AlertTriangle className="text-red-500 shrink-0" size={16} />
                  <p className="text-[10px] font-bold text-red-500 uppercase tracking-widest">{error}</p>
              </div>
          )}

          {loading && <RouteLoadingAnimation />}

          {!loading && !error && (route.length > 0 || mapsUrl) && (
            <div className="mt-6 space-y-6 pt-6 border-t border-slate-800 animate-in fade-in slide-in-from-top-4 duration-500">
              
              {/* GROUNDED LINK SECTION */}
              <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-4 flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                          <CheckCircle2 size={16} />
                      </div>
                      <div>
                          <p className="text-[9px] font-black text-emerald-400 uppercase tracking-widest">Grounded Route Live</p>
                          <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Verified via Google Maps</p>
                      </div>
                  </div>
                  <button 
                    onClick={handleExpandLive}
                    className="p-2.5 bg-emerald-600 hover:bg-lime-400 hover:text-black text-white rounded-xl transition-all shadow-lg flex items-center gap-2"
                  >
                      <span className="text-[8px] font-black uppercase tracking-widest px-1">Open Maps</span>
                      <Maximize2 size={14} />
                  </button>
              </div>

              {viewMode === 'list' ? (
                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-2 custom-scrollbar">
                  {route.map((s, i) => (
                    <motion.div 
                        initial={{ opacity: 0, x: -10 }} 
                        animate={{ opacity: 1, x: 0 }} 
                        transition={{ delay: i * 0.05 }}
                        key={i} 
                        className="flex gap-4 text-[11px] text-slate-400 font-medium bg-slate-950/40 p-4 rounded-xl border border-white/[0.03] hover:border-violet-500/20 transition-colors"
                    >
                      <span className="text-violet-500 font-black shrink-0">{i+1}.</span>
                      <span className="leading-relaxed">{s}</span>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <TacticalMapHUD origin={origin} dest={selectedProperty.title} />
              )}

              <div className="flex justify-center pt-2">
                  <button onClick={() => setIsPromptOpen(true)} className="text-[9px] font-black text-slate-500 hover:text-violet-400 uppercase tracking-[0.3em] flex items-center gap-2 transition-colors">
                      <FileDown size={14} /> Download Transit Dossier
                  </button>
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {isPromptOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-50 bg-slate-950/98 backdrop-blur-2xl p-8 flex flex-col justify-center">
            <button onClick={() => setIsPromptOpen(false)} className="absolute top-6 right-6 p-2 rounded-full hover:bg-violet-600 text-slate-400 hover:text-white transition-colors"><X size={24}/></button>
            <div className="mb-8 text-center">
                <div className="w-16 h-16 bg-violet-600/20 rounded-2xl mx-auto flex items-center justify-center text-violet-500 mb-4">
                    <FileDown size={32} />
                </div>
                <h4 className="text-2xl font-black text-white uppercase tracking-tighter mb-1">Transit Dossier</h4>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Formal report for {selectedProperty.title}.</p>
            </div>
            <form onSubmit={handleGenerateDossier} className="space-y-4 max-w-xs mx-auto w-full">
                <input required type="text" placeholder="Identity (Name)" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-5 py-4 text-sm text-white focus:border-violet-500 outline-none font-bold" />
                <input required type="tel" placeholder="Uplink (Phone)" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-5 py-4 text-sm text-white focus:border-violet-500 outline-none font-bold" />
                <button disabled={isGenerating} type="submit" className="w-full py-5 bg-violet-600 hover:bg-lime-400 hover:text-black text-white font-black uppercase tracking-widest text-[10px] rounded-xl flex items-center justify-center gap-3 shadow-2xl transition-all">
                    {isGenerating ? <Loader2 className="animate-spin" size={18}/> : <Sparkles size={18}/>}
                    {isGenerating ? 'SECUTING...' : 'INITIALIZE DOWNLOAD'}
                </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
      
      <style>{`
          .custom-scrollbar::-webkit-scrollbar { width: 4px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(139, 92, 246, 0.2); border-radius: 10px; }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(139, 92, 246, 0.4); }
      `}</style>
    </div>
  );
};

export default PathfinderTool;