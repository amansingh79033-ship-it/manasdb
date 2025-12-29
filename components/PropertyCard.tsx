import React, { useState, useRef } from 'react';
import { Property, Lead } from '../types';
import { Bed, MapPin, FileDown, Loader2, TrendingUp, Crown, ArrowRight, X, Hexagon, Sparkles, Building2, Star, Info, Target } from 'lucide-react';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { generateKaagzaat } from '../services/kaagzaatService';
import { generateRouteSteps } from '../services/geminiService';

interface PropertyCardProps {
  property: Property;
  onSelect: (p: Property) => void;
  onEnquire: (p: Property) => void;
  onBrochureDownload?: (lead: Lead) => void;
  index: number;
}

export const PropertyCardSkeleton = () => (
    <div className="bg-slate-900/20 backdrop-blur-3xl border border-white/5 rounded-2xl md:rounded-[2rem] overflow-hidden flex flex-col h-full w-full min-h-[400px] animate-pulse">
        <div className="aspect-[4/3] bg-slate-800/50 flex items-center justify-center relative overflow-hidden">
            <Building2 size={40} className="text-slate-700" />
        </div>
        <div className="p-4 sm:p-8 flex flex-col flex-grow gap-4">
            <div className="h-6 w-3/4 bg-slate-800/40 rounded-lg" />
            <div className="h-4 w-1/2 bg-slate-800/20 rounded-md" />
            <div className="mt-auto h-12 bg-slate-800/30 rounded-xl" />
        </div>
    </div>
);

const PropertyCard: React.FC<PropertyCardProps> = ({ property, onSelect, onEnquire, onBrochureDownload, index }) => {
  const [isPromptOpen, setIsPromptOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '', area: '' });
  const [isGenerating, setIsGenerating] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 120 };
  const translateX = useSpring(useTransform(mouseX, [-0.5, 0.5], [-12, 12]), springConfig);
  const translateY = useSpring(useTransform(mouseY, [-0.5, 0.5], [-12, 12]), springConfig);
  const shineOpacity = useTransform(mouseX, [-0.5, 0.5], [0, 0.15]);

  const isEmbassyVerde = property.id === '9';
  const fairPrice = property.fairValue?.fairPrice || property.price;
  const isUndervalued = property.price < fairPrice;
  const priceDiffPercent = Math.abs(((property.price - fairPrice) / fairPrice) * 100).toFixed(1);

  const formatPrice = (price: number) => {
    if (price >= 10000000) {
      return `₹${(price / 10000000).toFixed(2)} Cr`;
    }
    return `₹${(price / 100000).toFixed(0)} Lakhs`;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current || window.innerWidth < 1024) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleStartKaagzaat = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPromptOpen(true);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || isGenerating) return;
    setIsGenerating(true);
    try {
        let routeSteps: string[] = [];
        if (formData.area) {
            try { 
                const routeData = await generateRouteSteps(formData.area, property.address);
                routeSteps = routeData.steps;
            } catch (err) {}
        }
        if (onBrochureDownload) {
            onBrochureDownload({ 
                id: `B-${Date.now()}`, 
                name: formData.name, 
                phone: formData.phone, 
                type: 'Brochure', 
                details: `Property: ${property.title}`, 
                timestamp: new Date(), 
                status: 'New' 
            });
        }
        await generateKaagzaat({ property, userName: formData.name, userPhone: formData.phone, userArea: formData.area, routeSteps });
        setIsPromptOpen(false);
        setFormData({ name: '', phone: '', area: '' });
    } finally {
        setIsGenerating(false);
    }
  };

  return (
    <motion.div 
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        initial={{ opacity: 0, y: 30 }} 
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ delay: index * 0.05, duration: 0.5 }} 
        className={`group relative bg-slate-900/40 backdrop-blur-3xl border rounded-[1.25rem] sm:rounded-[2rem] overflow-hidden transition-all duration-500 flex flex-col h-full w-full ${isEmbassyVerde ? 'border-violet-500/40 shadow-2xl' : 'border-white/5 hover:border-violet-500/30'}`}
    >
      <motion.div 
        style={{ opacity: shineOpacity }}
        className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent pointer-events-none z-20" 
      />

      <div className="aspect-[4/3] sm:aspect-video lg:aspect-[4/3] overflow-hidden relative cursor-pointer" onClick={() => onSelect(property)}>
        <motion.img 
            src={property.imageUrl} 
            alt={property.title} 
            style={{ x: translateX, y: translateY, scale: 1.1 }}
            className="w-full h-full object-cover transition-transform duration-500" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent opacity-90" />
        
        <div className="absolute top-2 left-2 sm:top-5 sm:left-5 flex flex-col gap-1 sm:gap-1.5 z-10">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="p-1 sm:p-1.5 rounded-lg bg-violet-600 shadow-lg">
                  <Hexagon size={10} className="text-white fill-current sm:w-3 sm:h-3" />
              </div>
              <span className="text-[7px] sm:text-[9px] font-black text-white uppercase tracking-[0.2em] bg-slate-900/90 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg border border-white/10 shadow-xl">Verified</span>
            </div>
            
            {isUndervalued ? (
              <div className="flex items-center gap-1 sm:gap-1.5 bg-emerald-600/90 backdrop-blur-md text-white px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[7px] sm:text-[9px] font-black uppercase tracking-[0.1em] shadow-xl">
                <TrendingUp size={10} className="sm:w-3 sm:h-3" /> {priceDiffPercent}% UNDERVALUED
              </div>
            ) : (
                <div className="flex items-center gap-1 sm:gap-1.5 bg-slate-800/90 backdrop-blur-md text-white px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[7px] sm:text-[9px] font-black uppercase tracking-[0.1em] shadow-xl border border-white/10">
                    <Star size={10} className="sm:w-3 sm:h-3 fill-current text-amber-400" /> PREMIUM BRAND
                </div>
            )}
        </div>

        <div className="absolute bottom-3 left-3 sm:bottom-6 sm:left-6 z-10 flex flex-col gap-1">
            <div className="flex flex-col">
                <span className="text-[8px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Asset Price</span>
                <span className="text-lg sm:text-xl lg:text-2xl xl:text-3xl font-black text-white tracking-tighter leading-none">{formatPrice(property.price)}</span>
            </div>
            {property.fairValue && (
                <div className="flex items-center gap-2">
                    <div className={`h-1 flex-1 rounded-full overflow-hidden bg-white/10 w-24`}>
                        <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: isUndervalued ? '100%' : '80%' }}
                            className={`h-full ${isUndervalued ? 'bg-emerald-500' : 'bg-amber-500'}`}
                        />
                    </div>
                    <span className={`text-[7px] font-black uppercase tracking-widest ${isUndervalued ? 'text-emerald-400' : 'text-amber-400'}`}>
                        Fair Value: {formatPrice(property.fairValue.fairPrice)}
                    </span>
                </div>
            )}
        </div>
      </div>

      <div className="p-4 sm:p-6 lg:p-8 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-3 sm:mb-6 gap-3">
            <div className="flex-1 min-w-0">
                <h3 className="text-sm sm:text-lg lg:text-xl xl:text-2xl font-black text-white group-hover:text-violet-400 transition-colors cursor-pointer uppercase tracking-tight leading-tight truncate" onClick={() => onSelect(property)}>
                    {property.title}
                </h3>
                <div className="flex items-center text-slate-500 mt-1 sm:mt-2 text-[8px] sm:text-[10px] font-bold uppercase tracking-widest truncate">
                    <MapPin size={10} className="mr-1.5 text-violet-500 flex-shrink-0" /> {property.address}
                </div>
            </div>
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleStartKaagzaat} 
              className="p-2 sm:p-3 rounded-xl bg-slate-800/80 text-violet-400 hover:bg-violet-600 hover:text-white transition-all border border-white/5 flex-shrink-0"
              title="Download Brochure"
            >
                <FileDown size={14} className="sm:size-[18px]" />
            </motion.button>
        </div>

        <div className="grid grid-cols-3 gap-1 sm:gap-2 mb-4 sm:mb-6 border-y border-white/5 py-3 sm:py-5">
            <div className="text-center">
                <div className="text-[10px] sm:text-xs lg:text-sm font-black text-white">{property.beds} BHK</div>
                <div className="text-[6px] sm:text-[8px] text-slate-500 uppercase font-bold tracking-widest mt-0.5 sm:mt-1">Config</div>
            </div>
            <div className="text-center border-x border-white/5">
                <div className="text-[10px] sm:text-xs lg:text-sm font-black text-white">{property.sqft}</div>
                <div className="text-[6px] sm:text-[8px] text-slate-500 uppercase font-bold tracking-widest mt-0.5 sm:mt-1">Sq.Ft</div>
            </div>
            <div className="text-center">
                <div className="text-[10px] sm:text-xs lg:text-sm font-black text-emerald-400">RERA</div>
                <div className="text-[6px] sm:text-[8px] text-slate-500 uppercase font-bold tracking-widest mt-0.5 sm:mt-1">Status</div>
            </div>
        </div>

        <div className="flex flex-wrap gap-1 sm:gap-1.5 mb-5 sm:mb-8">
            {property.features.slice(0, 2).map((feature, i) => (
                <span key={i} className="text-[6px] sm:text-[8px] font-black text-slate-400 uppercase tracking-widest bg-white/5 px-2 py-0.5 rounded border border-white/5 whitespace-nowrap">
                    {feature}
                </span>
            ))}
            {property.features.length > 2 && (
              <span className="text-[6px] sm:text-[8px] font-black text-violet-400 uppercase tracking-widest bg-violet-500/5 px-2 py-0.5 rounded border border-violet-500/10">
                  +{property.features.length - 2} More
              </span>
            )}
        </div>

        <div className="mt-auto flex flex-col gap-3">
            {property.fairValue && (
                <div className={`flex items-center gap-2 p-2.5 rounded-xl border ${isUndervalued ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-slate-800/30 border-white/10'}`}>
                    {isUndervalued ? <TrendingUp size={14} className="text-emerald-400" /> : <Info size={14} className="text-slate-400" />}
                    <div className="flex-1">
                        <p className={`text-[8px] font-black uppercase tracking-widest ${isUndervalued ? 'text-emerald-400' : 'text-slate-300'}`}>
                            {isUndervalued ? `Strategic Entry Opportunity` : `Premium Market Position`}
                        </p>
                        <p className="text-[7px] text-slate-500 font-bold uppercase tracking-widest">
                            Based on {formatPrice(property.fairValue.marketAverage)} per sqft
                        </p>
                    </div>
                </div>
            )}
            <motion.button 
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onEnquire(property)}
              className="w-full py-3 sm:py-4 rounded-xl font-black uppercase tracking-[0.1em] text-[8px] sm:text-[10px] flex items-center justify-center gap-2 transition-all bg-violet-600 text-white hover:bg-lime-400 hover:text-black shadow-lg"
            >
                View Analytics
                <ArrowRight size={14} />
            </motion.button>
        </div>
      </div>

      <AnimatePresence>
        {isPromptOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-50 bg-slate-950/98 backdrop-blur-2xl p-6 sm:p-8 flex flex-col justify-center">
            <button onClick={() => setIsPromptOpen(false)} className="absolute top-4 right-4 sm:top-6 sm:right-6 p-2 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors"><X size={24}/></button>
            
            {isGenerating ? (
                <div className="flex flex-col items-center justify-center py-8 gap-4 text-center">
                    <Loader2 size={36} className="animate-spin text-violet-500" />
                    <div className="space-y-1">
                        <h4 className="text-xl font-black text-white uppercase tracking-tighter">Syncing Data</h4>
                        <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Building Custom Dossier...</p>
                    </div>
                </div>
            ) : (
                <>
                <div className="mb-8 text-center">
                    <Hexagon size={32} className="mx-auto text-violet-500 mb-4" />
                    <h4 className="text-xl font-black text-white uppercase tracking-tighter mb-1">Get Project Brief</h4>
                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest leading-relaxed">Verified specs and investment analytics sent instantly.</p>
                </div>
                <form onSubmit={handleGenerate} className="space-y-3 max-w-sm mx-auto w-full">
                    <input required type="text" placeholder="Full Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white focus:border-violet-500 outline-none transition-all placeholder:text-slate-700 font-bold" />
                    <input required type="tel" placeholder="Mobile Number" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white focus:border-violet-500 outline-none transition-all placeholder:text-slate-700 font-bold" />
                    <motion.button 
                      whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      disabled={isGenerating} type="submit" 
                      className="w-full py-4 bg-violet-600 hover:bg-lime-400 hover:text-black text-white font-black uppercase tracking-widest text-[10px] rounded-xl flex items-center justify-center gap-2 transition-all shadow-xl"
                    >
                        <Sparkles size={14}/> Secure Copy
                    </motion.button>
                </form>
                </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default PropertyCard;