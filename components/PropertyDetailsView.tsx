
import React, { useState } from 'react';
import { Property } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, CheckCircle, Calendar, MessageCircle, MapPin, Grid, Maximize, Home, Layout, ChevronRight, ChevronLeft, Building, FileCheck, Layers, CalendarCheck, Zap, TrendingUp, Shield, Plane, Cpu, Briefcase, Baby, Coins, Box, Info, Sparkles, GraduationCap, UserRound } from 'lucide-react';
import { TAGLINE } from '../constants';
import Property3DViewer from './Property3DViewer';

interface PropertyDetailsViewProps {
  property: Property;
  onBack: () => void;
  onEnquire: (p: Property, isSchedule: boolean) => void;
}

type PersonaType = 'techie' | 'family' | 'investor' | 'student' | 'senior';
type TabType = 'overview' | 'amenities' | 'infrastructure' | '3d';

// Define interface for MatchGauge props
interface MatchGaugeProps {
  score: number;
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}

// Use React.FC to properly handle common component props like 'key' in map functions
const MatchGauge: React.FC<MatchGaugeProps> = ({ score, label, icon, isActive, onClick }) => {
  const getGrade = (s: number) => {
    if (s >= 95) return 'S';
    if (s >= 85) return 'A';
    return 'B';
  };

  return (
    <motion.button
      whileHover={{ y: -5 }}
      onClick={onClick}
      className={`relative p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border transition-all flex flex-col items-center gap-3 md:gap-4 overflow-hidden group ${isActive ? 'bg-violet-600/10 border-violet-500 shadow-lg shadow-violet-500/10' : 'bg-slate-900/40 border-white/5 hover:border-violet-500/30'}`}
    >
      <div className="relative w-16 h-16 md:w-24 md:h-24 flex items-center justify-center">
        <svg className="w-full h-full -rotate-90">
          <circle cx="50%" cy="50%" r="42%" stroke="#1e293b" strokeWidth="4" fill="none" opacity="0.3" />
          <motion.circle 
            initial={{ pathLength: 0 }} 
            animate={{ pathLength: score / 100 }} 
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }} 
            cx="50%" cy="50%" r="42%" 
            stroke={isActive ? "#a3e635" : "#8b5cf6"} 
            strokeWidth={4} 
            fill="none" 
            strokeLinecap="round" 
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="text-[10px] md:text-xl font-black text-white">{score}%</span>
          <span className={`text-[6px] md:text-[8px] font-bold uppercase tracking-widest ${isActive ? 'text-lime-400' : 'text-slate-500'}`}>{getGrade(score)} GRADE</span>
        </div>
      </div>
      <div className="flex flex-col items-center gap-1">
        <div className={`${isActive ? 'text-lime-400' : 'text-slate-400'} group-hover:text-white transition-colors`}>{icon}</div>
        <span className={`text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em] md:tracking-[0.3em] ${isActive ? 'text-white' : 'text-slate-500'}`}>{label}</span>
      </div>
    </motion.button>
  );
};

const PropertyDetailsView: React.FC<PropertyDetailsViewProps> = ({ property, onBack, onEnquire }) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activePersona, setActivePersona] = useState<PersonaType>('techie');
  const [is3DMode, setIs3DMode] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  const allImages = [property.imageUrl, ...(property.gallery || [])];

  const nextImage = () => {
    setActiveImageIndex((prev) => (prev + 1) % allImages.length);
  };

  const prevImage = () => {
    setActiveImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  const getMatchScore = (role: PersonaType) => {
    if (property.personas && (property.personas as any)[role]) {
        return (property.personas as any)[role];
    }
    const base = property.personas?.investor || 85;
    if (role === 'student') return Math.max(60, base - 15);
    if (role === 'senior') return Math.max(70, base - 5);
    return 88;
  };

  const infraTimeline = property.infrastructureTimeline || [
      { year: '2026', event: 'Blue Line Metro', impact: '+12% Value', icon: 'metro' },
      { year: '2027', event: 'Suburban Rail', impact: '+5% Value', icon: 'road' }
  ];
  const fairValue = property.fairValue || { marketAverage: 8500, projectPremium: 10, fairPrice: property.price * 0.95 };

  const tabs: { id: TabType, label: string, icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <Info size={14} /> },
    { id: 'amenities', label: 'Amenities', icon: <Sparkles size={14} /> },
    { id: 'infrastructure', label: 'Infrastructure', icon: <Zap size={14} /> },
    { id: '3d', label: '3D Model', icon: <Box size={14} /> }
  ];

  const personaOptions = [
    { id: 'techie', icon: <Cpu size={16}/>, label: 'Techie' },
    { id: 'student', icon: <GraduationCap size={16}/>, label: 'Student' },
    { id: 'investor', icon: <TrendingUp size={16}/>, label: 'Investor' },
    { id: 'senior', icon: <UserRound size={16}/>, label: 'Senior' },
    { id: 'family', icon: <Baby size={16}/>, label: 'Family' }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="w-full bg-[#020617] pb-20 relative overflow-x-hidden"
    >
      <div className="sticky top-0 z-[140] bg-[#020617]/95 backdrop-blur-xl border-b border-white/5 px-4 md:px-8 py-3 md:py-4 flex items-center justify-between">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-400 hover:text-lime-400 transition-colors group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-black text-[9px] md:text-[10px] uppercase tracking-[0.3em]">Return</span>
        </button>
        <div className="flex flex-col items-center">
            <div className="text-white font-black uppercase text-[10px] md:text-xs tracking-tight hidden sm:block">{property.title}</div>
            <div className="text-[7px] font-black text-violet-500 uppercase tracking-[0.4em] hidden md:block">{TAGLINE}</div>
        </div>
        <div className="w-16 hidden sm:block"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-12">
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 md:gap-6 mb-8 md:mb-12">
            <div className="lg:col-span-3 relative rounded-[1.5rem] md:rounded-[3.5rem] overflow-hidden group border border-white/5 aspect-[4/3] sm:aspect-video lg:aspect-auto shadow-2xl">
                <img 
                    src={allImages[activeImageIndex]} 
                    alt={property.title} 
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                
                {allImages.length > 1 && (
                    <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none">
                        <button onClick={(e) => {e.stopPropagation(); prevImage();}} className="p-2.5 md:p-4 rounded-full bg-black/40 text-white hover:bg-lime-400 hover:text-black backdrop-blur-xl transition-all opacity-0 group-hover:opacity-100 border border-white/10 pointer-events-auto">
                            <ChevronLeft size={18} className="md:size-5" />
                        </button>
                        <button onClick={(e) => {e.stopPropagation(); nextImage();}} className="p-2.5 md:p-4 rounded-full bg-black/40 text-white hover:bg-lime-400 hover:text-black backdrop-blur-xl transition-all opacity-0 group-hover:opacity-100 border border-white/10 pointer-events-auto">
                            <ChevronRight size={18} className="md:size-5" />
                        </button>
                    </div>
                )}
                
                <div className="absolute bottom-4 left-4 md:bottom-16 md:left-16 z-10 w-[90%] md:w-auto">
                    <span className="px-2 md:px-3 py-1 md:py-1.5 rounded-lg bg-violet-600 text-white text-[7px] md:text-[10px] font-black uppercase tracking-[0.2em] md:tracking-[0.3em] mb-2 md:mb-5 inline-block shadow-2xl">
                        {property.type}
                    </span>
                    <h1 className="text-xl sm:text-4xl md:text-6xl lg:text-7xl xl:text-8xl font-black text-white uppercase tracking-tighter leading-none mb-2 md:mb-4 text-balance">{property.title}</h1>
                    <div className="flex items-center text-slate-400 font-bold uppercase tracking-[0.2em] text-[7px] md:text-[10px]">
                         <MapPin className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-1.5 text-violet-500" />
                         {property.address}
                    </div>
                </div>
            </div>

            <div className="hidden lg:grid grid-rows-3 gap-6">
                {allImages.slice(1, 4).map((img, idx) => (
                    <div 
                        key={idx} 
                        className="relative rounded-[1.5rem] md:rounded-[2rem] overflow-hidden cursor-pointer border border-white/5 hover:border-lime-400 transition-all group"
                        onClick={() => setActiveImageIndex(idx + 1)}
                    >
                        <img src={img} className="w-full h-full object-cover transition-transform group-hover:scale-110" alt="Gallery" />
                        {activeImageIndex === idx + 1 && (
                            <div className="absolute inset-0 border-4 border-lime-400 rounded-[1.5rem] md:rounded-[2rem] bg-lime-400/10" />
                        )}
                    </div>
                ))}
            </div>
        </div>

        <div className="flex overflow-x-auto items-center gap-1 md:gap-2 mb-8 md:mb-12 bg-slate-900/40 p-1 md:p-1.5 rounded-[1.5rem] md:rounded-[2rem] border border-white/5 backdrop-blur-xl w-full lg:w-fit hide-scrollbar snap-x snap-mandatory">
            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 md:gap-2 px-3 md:px-6 py-2.5 md:py-3 rounded-full text-[7px] md:text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap snap-center ${activeTab === tab.id ? 'bg-lime-400 text-black shadow-lg' : 'text-slate-500 hover:text-lime-400'}`}
                >
                    {tab.icon}
                    {tab.label}
                </button>
            ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-16">
            
            <div className="lg:col-span-8 order-2 lg:order-1">
                <AnimatePresence mode="wait">
                    {activeTab === 'overview' && (
                        <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-10 md:space-y-16">
                            <div className="grid grid-cols-3 gap-2 md:gap-8">
                                {[
                                    { icon: <Home />, val: property.beds, label: 'BHK' },
                                    { icon: <Grid />, val: property.baths, label: 'Baths' },
                                    { icon: <Maximize />, val: property.sqft, label: 'Sq. Ft' }
                                ].map((stat, i) => (
                                    <div key={i} className="p-4 md:p-10 rounded-[1.25rem] md:rounded-[2.5rem] bg-slate-900/40 border border-white/5 flex flex-col items-center justify-center text-center group hover:border-lime-400 transition-all shadow-xl">
                                        <div className="text-violet-500 mb-1.5 md:mb-5 group-hover:text-lime-400 transition-colors">{React.cloneElement(stat.icon as any, { size: 16, className: 'md:w-10 md:h-10' })}</div>
                                        <span className="text-base md:text-4xl font-black text-white group-hover:text-lime-400 leading-none">{stat.val}</span>
                                        <span className="text-[5px] md:text-[10px] text-slate-500 uppercase font-black tracking-[0.15em] md:tracking-[0.3em] mt-1 group-hover:text-lime-600">{stat.label}</span>
                                    </div>
                                ))}
                            </div>

                            {/* NEURAL MATCH DASHBOARD */}
                            <div className="bg-slate-900/40 border border-white/5 rounded-[1.5rem] md:rounded-[3rem] p-5 md:p-12 relative overflow-hidden shadow-2xl">
                                <div className="mb-8 md:mb-12 relative z-10">
                                    <h3 className="text-lg md:text-3xl font-black text-white uppercase tracking-tighter flex items-center gap-3 md:gap-4">
                                        <Cpu className="text-violet-500 w-5 h-5 md:w-8 md:h-8" /> Neural Match Dashboard
                                    </h3>
                                    <p className="text-[7px] md:text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1">AI-driven Persona Alignment Algorithm</p>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-6 relative z-10 mb-10 md:mb-16">
                                    {personaOptions.map((p) => (
                                      <MatchGauge 
                                        key={p.id}
                                        score={getMatchScore(p.id as PersonaType)}
                                        label={p.label}
                                        icon={p.icon}
                                        isActive={activePersona === p.id}
                                        onClick={() => setActivePersona(p.id as PersonaType)}
                                      />
                                    ))}
                                </div>

                                <div className="bg-slate-950/60 p-6 md:p-10 rounded-[1.5rem] md:rounded-[2.5rem] border border-white/5 shadow-inner relative overflow-hidden">
                                  <AnimatePresence mode="wait">
                                      <motion.div key={activePersona} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}>
                                          <div className="flex items-center gap-3 mb-4">
                                            <div className="w-1 h-8 bg-lime-400 rounded-full" />
                                            <span className="text-[10px] font-black text-lime-400 uppercase tracking-widest">{activePersona} Insight</span>
                                          </div>
                                          <p className="text-sm md:text-2xl text-slate-300 leading-relaxed font-medium italic text-balance">
                                              {activePersona === 'techie' && <>Optimized for <span className="text-violet-400 font-black">Silicon North</span>. High-speed commute nodes and minimal latency living for the digital vanguard.</>}
                                              {activePersona === 'student' && <>Close proximity to <span className="text-amber-400 font-black">Global Universities</span>. Quiet study-zones and vibrant social hubs designed for elite learners.</>}
                                              {activePersona === 'investor' && <>High-yield <span className="text-emerald-400 font-black">Strategic Asset</span>. Secured rental demand via nearby Fortune 500 tech clusters.</>}
                                              {activePersona === 'senior' && <>Engineered for <span className="text-blue-400 font-black">Passive Wellness</span>. Emergency healthcare access and green walkway loops for tranquil living.</>}
                                              {activePersona === 'family' && <>Engineered for <span className="text-emerald-400 font-black">Generational Comfort</span>. Secured perimeters and child-safe verified recreation zones.</>}
                                          </p>
                                      </motion.div>
                                  </AnimatePresence>
                                </div>
                                
                                <div className="absolute top-0 right-0 w-[150px] md:w-[350px] h-[150px] md:h-[350px] bg-violet-600/5 blur-[120px] rounded-full pointer-events-none" />
                            </div>

                            <div className="px-1 md:px-2">
                                <h3 className="text-lg md:text-3xl font-black text-white uppercase tracking-tighter mb-4">Asset Brief</h3>
                                <p className="text-slate-400 leading-relaxed text-sm md:text-2xl font-medium italic text-balance">
                                    {property.description}
                                </p>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'amenities' && (
                        <motion.div key="amenities" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 md:space-y-10">
                            <h3 className="text-lg md:text-3xl font-black text-white uppercase tracking-tighter">Elite Provisions</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-5">
                                {property.features.map(feature => (
                                    <div key={feature} className="flex items-center gap-3 md:gap-4 p-4 md:p-5 rounded-[1.2rem] md:rounded-[1.5rem] bg-slate-900/60 border border-white/5 text-slate-300 shadow-lg">
                                        <CheckCircle className="w-4 h-4 md:w-5 md:h-5 text-emerald-500 shrink-0" />
                                        <span className="font-black uppercase tracking-[0.15em] md:tracking-[0.2em] text-[7px] md:text-[10px] leading-tight">{feature}</span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'infrastructure' && (
                        <motion.div key="infrastructure" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <h3 className="text-lg md:text-3xl font-black text-white uppercase tracking-tighter mb-6 md:mb-8 flex items-center gap-3">
                                <Zap className="text-yellow-500 fill-current w-5 h-5 md:w-8 md:h-8" /> Infrastructure Alpha
                            </h3>
                            <div className="relative border-l border-white/10 ml-2 md:ml-8 space-y-6 md:space-y-12 pl-4 md:pl-10">
                                {infraTimeline.map((item, idx) => (
                                    <div key={idx} className="relative group">
                                        <div className="absolute -left-[24px] md:-left-[47px] top-1 w-3 h-3 md:w-6 md:h-6 rounded-full bg-slate-950 border-2 border-violet-500 flex items-center justify-center z-10" />
                                        <div className="bg-slate-900/40 border border-white/5 p-4 md:p-6 rounded-[1.25rem] md:rounded-[2rem] shadow-xl">
                                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-2 md:mb-5 gap-1.5">
                                                <span className="px-2 py-0.5 bg-slate-800 text-white text-[7px] md:text-[9px] font-black tracking-widest rounded uppercase">{item.year}</span>
                                                <span className="text-emerald-400 text-[7px] md:text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5">
                                                    <TrendingUp size={12}/> {item.impact}
                                                </span>
                                            </div>
                                            <h4 className="text-base md:text-2xl font-black text-white uppercase tracking-tight mb-2 md:mb-3">{item.event}</h4>
                                            <div className="text-[7px] md:text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                                                <Grid size={10} className="md:size-3"/> Connectivity Grid Tier
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {activeTab === '3d' && (
                        <motion.div key="3d" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 md:mb-10 gap-4">
                                <h3 className="text-lg md:text-3xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
                                    <Box className="w-5 h-5 md:w-8 md:h-8 text-violet-500" /> Immersive Twin
                                </h3>
                                <div className="flex bg-slate-900/80 rounded-xl p-0.5 md:p-1 border border-white/10 w-full sm:w-auto">
                                    <button onClick={() => setIs3DMode(false)} className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-[7px] md:text-[9px] font-black uppercase tracking-widest transition-all ${!is3DMode ? 'bg-lime-400 text-black shadow-lg' : 'text-slate-500'}`}>Blueprint</button>
                                    <button onClick={() => setIs3DMode(true)} className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-[7px] md:text-[9px] font-black uppercase tracking-widest transition-all ${is3DMode ? 'bg-lime-400 text-black shadow-lg' : 'text-slate-500'}`}>3D Model</button>
                                </div>
                            </div>
                            
                            <div className="h-[250px] sm:h-[450px] lg:h-[600px] w-full relative">
                                {is3DMode ? <div className="h-full"><Property3DViewer /></div> : (
                                    <div className="bg-white p-4 md:p-12 rounded-[1.5rem] md:rounded-[3rem] h-full flex items-center justify-center border border-white/5 shadow-2xl overflow-hidden">
                                        {property.floorPlanUrl ? <img src={property.floorPlanUrl} alt="Floor Plan" className="max-w-full max-h-full object-contain" /> : <Layers className="w-10 h-10 text-slate-200" />}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="lg:col-span-4 order-1 lg:order-2">
                <div className="lg:sticky lg:top-24 space-y-4 md:space-y-8 z-30">
                    <div className="bg-slate-900/60 backdrop-blur-3xl border border-white/5 rounded-[1.5rem] md:rounded-[3rem] p-5 md:p-10 shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 left-0 right-0 h-1 bg-violet-600 group-hover:bg-lime-400 transition-colors" />
                        <div className="mb-6 md:mb-12">
                            <span className="text-slate-500 text-[7px] md:text-[10px] font-black uppercase tracking-[0.3em] md:tracking-[0.4em]">Asset Capital Entry</span>
                            <div className="text-2xl xs:text-3xl md:text-5xl lg:text-6xl font-black text-white mt-1.5 md:mt-3 tracking-tighter leading-none group-hover:text-lime-400 transition-colors">
                                ₹{(property.price / 100000).toFixed(0)}L<span className="text-xs md:text-lg text-slate-500 ml-1">*</span>
                            </div>
                            <div className="text-violet-400 text-[7px] md:text-[9px] mt-3 md:mt-4 font-black uppercase tracking-widest bg-violet-600/10 inline-block px-2.5 py-1 md:px-3 md:py-1.5 rounded-lg border border-violet-600/20 transition-all">
                                EST. EMI: ₹{(property.price * 0.008).toFixed(0)} / MO
                            </div>
                        </div>

                        <div className="space-y-2 md:space-y-3">
                            <button onClick={() => onEnquire(property, true)} className="w-full py-3.5 md:py-4 bg-violet-600 hover:bg-lime-400 hover:text-black text-white rounded-xl md:rounded-2xl font-black uppercase tracking-widest text-[8px] md:text-[9px] shadow-xl transition-all flex items-center justify-center gap-2 md:gap-3">
                                <Calendar size={16} className="md:size-[18px]"/> Confirm Visit
                            </button>
                            <button onClick={() => onEnquire(property, false)} className="w-full py-3.5 md:py-4 bg-white/5 hover:bg-lime-400 hover:text-black text-white border border-white/10 rounded-xl md:rounded-2xl font-black uppercase tracking-widest text-[8px] md:text-[9px] transition-all flex items-center justify-center gap-2 md:gap-3">
                                <MessageCircle size={16} className="md:size-[18px]" /> Instant Details
                            </button>
                        </div>
                    </div>

                    <div className="bg-slate-900/40 border border-white/5 rounded-[1.5rem] md:rounded-[3rem] p-5 md:p-10 shadow-xl hidden sm:block">
                        <h4 className="text-white font-black uppercase tracking-tight flex items-center gap-3 mb-6">
                            <Coins className="text-emerald-500 w-5 h-5" /> Value Decoder
                        </h4>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center text-[8px] md:text-[10px]">
                                <span className="text-slate-500 font-bold uppercase tracking-widest">Market Cluster Avg</span>
                                <span className="text-white font-black">₹{fairValue.marketAverage}/SQFT</span>
                            </div>
                            <div className="flex justify-between items-center text-[8px] md:text-[10px]">
                                <span className="text-slate-500 font-bold uppercase tracking-widest">Asset Delta</span>
                                <span className="text-violet-400 font-black">+{fairValue.projectPremium}%</span>
                            </div>
                            <div className="h-px bg-white/5 my-3" />
                            <div className="flex justify-between items-center">
                                <span className="text-white font-black uppercase tracking-widest text-[9px]">Fair Value Benchmark</span>
                                <span className="text-emerald-500 font-black text-xl md:text-2xl">₹{(fairValue.fairPrice / 100000).toFixed(0)} L</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </motion.div>
  );
};

export default PropertyDetailsView;
