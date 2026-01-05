
import React, { useState, useEffect, useRef, useMemo } from 'react';
import Lenis from 'lenis';
import { MOCK_PROPERTIES, AGENTS_LIST, TAGLINE, TOP_LOCATIONS } from './constants';
import { Property, AppView, Lead } from './types';
import Scene3D from './components/Scene3D';
import PropertyCard, { PropertyCardSkeleton } from './components/PropertyCard';
import AIChat from './components/AIChat';
import EnquireModal from './components/EnquireModal';
import AgentContactModal from './components/AgentContactModal';
import PropertyDetailsView from './components/PropertyDetailsView';
import AdminDashboard from './components/AdminDashboard';
import AdminLoginModal from './components/AdminLoginModal';
import InvestmentTool from './components/InvestmentTool';
import PathfinderTool from './components/PathfinderTool';
import { searchTopProperties } from './services/geminiService';
import { mockBackend } from './services/mockBackend';
import { Search, Hexagon, ArrowRight, Loader2, X, ShieldCheck, Mail, Instagram, Linkedin, Contact, UserRound, ArrowUp, Zap, Sparkles, TrendingUp, Crown, MapPin, Plane, Building2, TrainFront, Eye, Cpu, Globe, ZapOff, Star, Menu, Phone, Shield, ExternalLink, Target, Gem, History, BarChart4, Rocket, Users, Quote, Lightbulb, FileText, Activity, Briefcase, MousePointer2, FastForward, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';

const BIHAR_COLORS = [
  '#f87171', '#fb923c', '#fbbf24', '#facc15', '#a3e635', 
  '#4ade80', '#34d399', '#2dd4bf', '#22d3ee', '#38bdf8', 
  '#60a5fa', '#818cf8', '#a78bfa', '#c084fc', '#e879f9', 
  '#f472b6', '#fb7185', '#lime-400', '#violet-400'
];

const PARTNERS = [
  "EMBASSY GROUP", "GODREJ PROPERTIES", "PRESTIGE GROUP", "BHARTIYA CITY", "BRIGADE GROUP", "SOBHA", "TOTAL ENVIRONMENT"
];

const App: React.FC = () => {
  const [view, setView] = useState<AppView>(AppView.HOME);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [properties, setProperties] = useState<Property[]>(MOCK_PROPERTIES);
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [aiSearchInput, setAiSearchInput] = useState('');
  const [isAiSearching, setIsAiSearching] = useState(false);
  const [aiSearchResults, setAiSearchResults] = useState<Property[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalProperty, setModalProperty] = useState<string | undefined>(undefined);
  const [isEOI, setIsEOI] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [scrollDir, setScrollDir] = useState<'up' | 'down'>('up');
  const [hasApiKey, setHasApiKey] = useState(true);

  const [selectedAgent, setSelectedAgent] = useState<any>(null);
  const [isAgentModalOpen, setIsAgentModalOpen] = useState(false);
  
  const lastScrollY = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);

  const { scrollY } = useScroll();
  const heroOpacity = useTransform(scrollY, [0, 500], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 500], [1, 0.98]);
  
  const [displayTagline, setDisplayTagline] = useState(TAGLINE);

  // Random color for Bihar on refresh
  const biharColor = useMemo(() => BIHAR_COLORS[Math.floor(Math.random() * BIHAR_COLORS.length)], []);

  useEffect(() => {
    return scrollY.on('change', (latest) => {
        if (latest > 120) {
            setDisplayTagline("Building the future of property discovery");
        } else {
            setDisplayTagline(TAGLINE);
        }
    });
  }, [scrollY]);

  useEffect(() => {
    const isAnyOverlayActive = isMenuOpen || isModalOpen || isAdminOpen || showAdminLogin || isAgentModalOpen;
    if (isAnyOverlayActive) {
      document.body.style.overflow = 'hidden';
      if (lenisRef.current) lenisRef.current.stop();
    } else {
      document.body.style.overflow = '';
      if (lenisRef.current) lenisRef.current.start();
    }
  }, [isMenuOpen, isModalOpen, isAdminOpen, showAdminLogin, isAgentModalOpen]);

  useEffect(() => {
    const checkApiKey = async () => {
        if (typeof (window as any).aistudio !== 'undefined') {
            const selected = await (window as any).aistudio.hasSelectedApiKey();
            setHasApiKey(selected);
        }
    };
    checkApiKey();
  }, []);

  const handleOpenKeySelector = async () => {
    if (typeof (window as any).aistudio !== 'undefined') {
        await (window as any).aistudio.openSelectKey();
        setHasApiKey(true);
        window.location.reload();
    }
  };

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId: number;
    function raf(time: number) { 
      lenis.raf(time); 
      rafId = requestAnimationFrame(raf); 
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  const scrollToTop = (immediate = false) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate });
    } else {
      window.scrollTo(0, 0);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY.current && currentScrollY > 100) setScrollDir('down');
      else setScrollDir('up');
      lastScrollY.current = currentScrollY;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Smart search function - matches user input against partner properties
  const smartSearchProperties = (query: string): Property[] => {
    const q = query.toLowerCase().trim();
    const words = q.split(/\s+/);
    
    // Keywords mapping
    const priceKeywords = { 'budget': [0, 12000000], 'affordable': [0, 12000000], 'mid': [10000000, 18000000], 'premium': [15000000, 30000000], 'luxury': [20000000, 100000000] };
    const bhkKeywords = { '1bhk': 1, '1 bhk': 1, '2bhk': 2, '2 bhk': 2, '3bhk': 3, '3 bhk': 3, '4bhk': 4, '4 bhk': 4 };
    const locationKeywords = ['hebbal', 'whitefield', 'sarjapur', 'yelahanka', 'thanisandra', 'panathur', 'north', 'east', 'south', 'electronic city', 'chandapura'];
    const developerKeywords = ['embassy', 'godrej', 'prestige', 'brigade', 'sobha', 'bhartiya'];
    
    // Score each property
    const scored = MOCK_PROPERTIES.map(property => {
      let score = 0;
      const pTitle = property.title.toLowerCase();
      const pAddress = property.address.toLowerCase();
      const pDeveloper = property.developer?.toLowerCase() || '';
      const pDesc = property.description?.toLowerCase() || '';
      
      // Direct title/developer match (highest priority)
      words.forEach(word => {
        if (pTitle.includes(word)) score += 50;
        if (pDeveloper.includes(word)) score += 40;
        if (pAddress.includes(word)) score += 30;
        if (pDesc.includes(word)) score += 10;
      });
      
      // Developer name match
      developerKeywords.forEach(dev => {
        if (q.includes(dev) && pDeveloper.includes(dev)) score += 60;
      });
      
      // Location match
      locationKeywords.forEach(loc => {
        if (q.includes(loc) && (pAddress.includes(loc) || pTitle.includes(loc))) score += 45;
      });
      
      // BHK match
      Object.entries(bhkKeywords).forEach(([key, beds]) => {
        if (q.includes(key) && property.beds === beds) score += 35;
      });
      
      // Price range match
      Object.entries(priceKeywords).forEach(([key, [min, max]]) => {
        if (q.includes(key) && property.price >= min && property.price <= max) score += 25;
      });
      
      // Feature match
      property.features?.forEach(feature => {
        if (q.includes(feature.toLowerCase())) score += 15;
      });
      
      // Boost for 'new', 'latest', 'launch'
      if ((q.includes('new') || q.includes('latest') || q.includes('launch')) && pDesc.includes('new')) score += 20;
      
      // Investment/investor keywords
      if ((q.includes('invest') || q.includes('roi') || q.includes('return')) && property.recommendation === 'BUY') score += 25;
      
      // Family keywords
      if ((q.includes('family') || q.includes('kids') || q.includes('school')) && (property.personas?.family || 0) > 90) score += 20;
      
      return { property, score };
    });
    
    // Sort by score and return top 3
    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(s => s.property);
  };

  const handleDeepAiSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!aiSearchInput.trim()) return;
    
    setIsAiSearching(true);
    setView(AppView.LISTINGS);
    scrollToTop();

    // Smart local search - always returns 3 partner properties
    const localResults = smartSearchProperties(aiSearchInput);
    
    // Small delay for UX
    await new Promise(resolve => setTimeout(resolve, 500));
    
    setAiSearchResults(localResults);
    setIsAiSearching(false);
  };

  const handleEOIClick = (propertyName: string) => {
      setModalProperty(propertyName);
      setIsEOI(true);
      setIsModalOpen(true);
  };

  const handleContactAgent = (agent: any) => {
    setSelectedAgent(agent);
    setIsAgentModalOpen(true);
  };

  const handleAdminAccess = () => {
      if (isAdminAuthenticated) setIsAdminOpen(true);
      else setShowAdminLogin(true);
      setIsMenuOpen(false);
  };

  const handleExternalAuditRedirect = () => {
    window.open("https://propsynx.xyz", "_blank");
  };

  const selectedProperty = useMemo(() => 
    properties.find(p => p.id === selectedPropertyId) || aiSearchResults.find(p => p.id === selectedPropertyId) || null
  , [selectedPropertyId, properties, aiSearchResults]);

  const LogoBranding = () => (
    <div className="flex items-center gap-2 md:gap-3 cursor-pointer group" onClick={() => { setView(AppView.HOME); setAiSearchResults([]); scrollToTop(); setIsMenuOpen(false); }}>
        <div className="w-10 h-10 md:w-14 md:h-14 bg-white/5 backdrop-blur-3xl rounded-xl md:rounded-2xl flex items-center justify-center shadow-xl border border-white/10 transform group-hover:scale-105 transition-all duration-500 overflow-hidden shrink-0">
          <svg viewBox="0 0 100 100" className="w-6 h-6 md:w-10 md:h-10 transform -rotate-12 group-hover:rotate-0 transition-transform duration-700">
            <path d="M30,20 Q45,55 35,85" fill="none" stroke="#fdba74" strokeWidth="5" strokeLinecap="round" />
            <path d="M40,30 C75,10 90,55 45,60" fill="none" stroke="#fdba74" strokeWidth="5" strokeLinecap="round" />
            <path d="M20,70 Q55,55 85,80" fill="none" stroke="#fdba74" strokeWidth="5" strokeLinecap="round" />
          </svg>
        </div>
        <div className="flex flex-col min-w-0">
            <span className="text-lg md:text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-tighter uppercase leading-none truncate">Propertyfie</span>
            <span className="text-[7px] md:text-[9px] font-black text-orange-300 uppercase tracking-[0.3em] md:tracking-[0.4em] mt-0.5 md:mt-1">REAL ESTATE EXPERTS</span>
        </div>
    </div>
  );

  const navItems = [
    { name: 'Properties', view: AppView.LISTINGS },
    { name: 'Our Team', view: AppView.AGENTS },
    { name: 'About Us', view: AppView.VISION }
  ];

  return (
    <div className="min-h-screen relative font-inter flex flex-col selection:bg-violet-500 selection:text-white bg-[#020617] overflow-x-hidden">
      <div className="fixed inset-0 z-0"><Scene3D /></div>

      <nav className={`fixed top-0 left-0 right-0 z-[150] flex justify-center pt-3 md:pt-4 px-4 md:px-8 transition-all duration-500 transform ${scrollDir === 'down' && !isMenuOpen ? '-translate-y-40' : 'translate-y-0'}`}>
        <div className="w-full max-w-7xl">
            <div className="bg-slate-900/80 backdrop-blur-3xl border border-white/10 rounded-full px-5 md:px-10 py-2 md:py-3 flex items-center justify-between shadow-2xl relative transition-all duration-500 hover:border-violet-500/30">
                <LogoBranding />
                <div className="hidden lg:flex items-center gap-10">
                    {navItems.map(item => (
                        <button key={item.name} onClick={() => { setView(item.view); scrollToTop(); }} className={`text-[11px] font-black uppercase tracking-[0.3em] transition-all hover:text-lime-400 relative group/nav ${view === item.view ? 'text-violet-500' : 'text-slate-400'}`}>
                            {item.name}
                            <span className={`absolute -bottom-2 left-0 w-0 h-0.5 bg-lime-400 transition-all group-hover/nav:w-full ${view === item.view ? 'w-full' : ''}`} />
                        </button>
                    ))}
                    <div className="w-px h-8 bg-slate-800" />
                    <button onClick={handleAdminAccess} className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400 hover:text-lime-400 flex items-center gap-2 transition-colors">
                        <ShieldCheck size={16} className="text-violet-500"/> Portal
                    </button>
                </div>
                
                <div className="flex items-center justify-center">
                    <button 
                        onClick={() => setIsMenuOpen(!isMenuOpen)} 
                        className={`w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-full transition-all group relative z-[210] border ${isMenuOpen ? 'bg-lime-400 border-lime-300 shadow-[0_0_20px_rgba(163,230,53,0.5)]' : 'bg-slate-800/80 border-white/5 hover:bg-lime-400 hover:border-lime-300'}`}
                    >
                        {isMenuOpen ? <X size={18} className="text-black" /> : <Menu size={18} className="text-white group-hover:text-black transition-colors" />}
                    </button>
                </div>
            </div>
        </div>
      </nav>

      <AnimatePresence>
        {isMenuOpen && (
            <>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsMenuOpen(false)} className="fixed inset-0 z-[190] bg-[#020617]/95 backdrop-blur-xl" />
                <motion.div 
                    initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} 
                    transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                    className="fixed top-0 right-0 bottom-0 z-[200] w-[85%] sm:w-[400px] bg-[#020617] border-l border-white/5 flex flex-col p-10 md:p-16 shadow-2xl overflow-y-auto"
                >
                    <div className="flex flex-col h-full">
                        <div className="flex justify-between items-center mb-20">
                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.5em]">Navigation</span>
                            <button onClick={() => setIsMenuOpen(false)} className="text-slate-500 hover:text-white transition-colors">
                                <X size={24} />
                            </button>
                        </div>
                        
                        <div className="flex-1 space-y-8">
                            {navItems.map((item, i) => (
                                <motion.button 
                                    key={item.name} initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 * i }}
                                    onClick={() => { setView(item.view); setIsMenuOpen(false); scrollToTop(); }} 
                                    className="text-4xl md:text-5xl font-black text-white hover:text-lime-400 transition-all text-left uppercase tracking-tighter flex items-center gap-4 group w-full"
                                >
                                    <span className="text-[10px] font-mono text-slate-800 group-hover:text-lime-500 transition-colors">0{i+1}</span> {item.name}
                                </motion.button>
                            ))}
                            <motion.button 
                                initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }}
                                onClick={handleAdminAccess}
                                className="text-4xl md:text-5xl font-black text-slate-400 hover:text-lime-400 transition-all text-left uppercase tracking-tighter flex items-center gap-4 group w-full"
                            >
                                <span className="text-[10px] font-mono text-slate-800 group-hover:text-lime-500 transition-colors">04</span> Portal
                            </motion.button>
                        </div>
                    </div>
                </motion.div>
            </>
        )}
      </AnimatePresence>

      <main className="relative z-10 pt-24 md:pt-32 flex-grow">
        <AnimatePresence mode="wait">
          {view === AppView.HOME && (
            <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.section 
                style={{ opacity: heroOpacity, scale: heroScale }}
                className="min-h-[70vh] flex flex-col items-center justify-center px-6 md:px-10 text-center relative overflow-hidden"
              >
                <div className="flex flex-wrap justify-center gap-3 mb-6 relative z-20">
                  <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} onClick={() => handleEOIClick("Embassy Verde - Phase Two")} className="cursor-pointer relative group">
                      <div className="absolute inset-0 bg-violet-500/20 rounded-full blur-2xl opacity-60 transition-opacity" />
                      <div className="relative px-5 md:px-8 py-2.5 md:py-3 bg-slate-900/95 backdrop-blur-3xl border border-violet-500/50 rounded-full flex items-center gap-3 md:gap-4 hover:border-lime-400 transition-all shadow-xl hover:shadow-violet-500/20">
                          <Star size={12} className="text-violet-400 fill-current animate-spin-slow" />
                          <span className="text-[8px] md:text-[10px] font-black text-white uppercase tracking-[0.2em] md:tracking-[0.3em] whitespace-nowrap">EMBASSY VERDE <span className="text-violet-400">PHASE II IS LIVE</span></span>
                          <ArrowRight size={12} className="text-violet-400" />
                      </div>
                  </motion.div>
                  <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }} onClick={handleExternalAuditRedirect} className="cursor-pointer relative group">
                      <div className="absolute inset-0 bg-emerald-500/20 rounded-full blur-2xl opacity-60 transition-opacity" />
                      <div className="relative px-5 md:px-8 py-2.5 md:py-3 bg-slate-900/95 backdrop-blur-3xl border border-emerald-500/50 rounded-full flex items-center gap-3 md:gap-4 hover:border-lime-400 transition-all shadow-xl hover:shadow-emerald-500/20">
                          <ShieldCheck size={12} className="text-emerald-400" />
                          <span className="text-[8px] md:text-[10px] font-black text-white uppercase tracking-[0.2em] md:tracking-[0.3em] whitespace-nowrap">IS IT WORTH BUYING? <span className="text-emerald-400">CHECK BACKGROUND</span></span>
                          <ExternalLink size={12} className="text-emerald-400" />
                      </div>
                  </motion.div>
                </div>

                <div className="relative z-10 w-full px-4 mb-10">
                    <motion.h1 
                      initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }}
                      className="text-4xl xs:text-5xl sm:text-6xl md:text-8xl lg:text-[8rem] font-black text-white mb-6 tracking-tighter leading-[0.9] uppercase text-balance"
                    >
                      FIND YOUR <br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-indigo-400 to-fuchsia-400">PERFECT HOME</span>
                    </motion.h1>
                    <div className="min-h-12 flex items-center justify-center">
                        <AnimatePresence mode="wait">
                            <motion.p key={displayTagline} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4 }} className="text-sm sm:text-lg md:text-2xl text-slate-400 font-medium tracking-tight max-w-4xl mx-auto italic px-6 text-balance leading-relaxed">{displayTagline}</motion.p>
                        </AnimatePresence>
                    </div>
                </div>
                
                <div className="w-full max-w-4xl mx-auto px-4 relative z-20">
                   <form onSubmit={handleDeepAiSearch} className="relative group">
                      <div className="absolute -inset-10 bg-violet-600/10 rounded-full blur-[80px] opacity-15 group-focus-within:opacity-30 transition duration-700" />
                      <motion.div 
                        initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}
                        className="relative flex flex-col bg-slate-900/90 backdrop-blur-3xl border border-white/20 p-2 md:p-3 rounded-2xl md:rounded-full shadow-2xl transition-all hover:border-violet-500/50"
                      >
                          <div className="flex flex-col md:flex-row gap-3">
                              <div className="flex-1 relative flex items-center">
                                  <Search className="absolute left-6 text-slate-500 group-focus-within:text-lime-400 transition-colors" size={20} />
                                  <input type="text" value={aiSearchInput} onChange={(e) => setAiSearchInput(e.target.value)} placeholder="Search for projects or developers..." className="w-full bg-transparent border-none text-white pl-14 pr-6 py-4 md:py-5 outline-none text-base md:text-xl placeholder:text-slate-700 font-medium tracking-tight" />
                              </div>
                              <button disabled={isAiSearching} type="submit" className="group/search bg-violet-600 hover:bg-lime-400 hover:text-black disabled:opacity-50 text-white px-10 md:px-14 py-4 md:py-5 rounded-xl md:rounded-full font-black uppercase tracking-[0.25em] text-xs flex items-center justify-center gap-3 transition-all shadow-2xl active:scale-[0.97] relative overflow-hidden">
                                 <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover/search:animate-shimmer" />
                                 {isAiSearching ? <Loader2 size={16} className="animate-spin"/> : <Zap size={16} className="fill-current"/>} 
                                 <span className="relative z-10">{isAiSearching ? 'SEARCHING...' : 'FIND PROJECTS'}</span>
                              </button>
                          </div>
                      </motion.div>
                   </form>
                   
                   <motion.div 
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
                    onClick={() => handleContactAgent(AGENTS_LIST[0])}
                    className="mt-10 flex justify-center"
                   >
                     <button className="flex items-center gap-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full px-8 py-3 transition-all group">
                       <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-[10px] font-black">AS</div>
                       <span className="text-[10px] font-black text-slate-400 group-hover:text-lime-400 uppercase tracking-widest">Chat with Aman Kumar Singh</span>
                       <Zap size={14} className="text-violet-500 group-hover:animate-pulse" />
                     </button>
                   </motion.div>
                </div>
              </motion.section>

              {/* MARKET TICKER */}
              <div className="w-full bg-slate-900/20 border-y border-white/5 py-4 overflow-hidden whitespace-nowrap">
                  <motion.div animate={{ x: [0, -1000] }} transition={{ duration: 40, repeat: Infinity, ease: "linear" }} className="flex gap-16 items-center">
                      {[1,2,3].map(i => (
                          <React.Fragment key={i}>
                              <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.4em] flex items-center gap-3"><TrendingUp size={12} className="text-emerald-500"/> HEBBAL: +14.2% GROWTH</span>
                              <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.4em] flex items-center gap-3"><Zap size={12} className="text-violet-500"/> LATEST: EMBASSY VERDE PHASE 2</span>
                              <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.4em] flex items-center gap-3"><Plane size={12} className="text-blue-500"/> METRO WORK: 65% DONE</span>
                          </React.Fragment>
                      ))}
                  </motion.div>
              </div>

              {/* SIMPLIFIED INFO SECTION */}
              <section className="py-24 md:py-40 bg-slate-950/40 relative border-y border-white/5 overflow-hidden">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    <motion.div whileInView={{ opacity: 1, x: 0 }} initial={{ opacity: 0, x: -50 }} viewport={{ once: true }}>
                        <div className="flex items-center gap-3 text-emerald-500 font-black text-[11px] uppercase tracking-[0.4em] mb-6"><ShieldCheck size={16} /> SECURE BUYING</div>
                        <h2 className="text-4xl md:text-7xl font-black text-white uppercase tracking-tighter leading-none mb-10">BUY WITH <span className="text-emerald-500">CONFIDENCE</span></h2>
                        
                        <div className="mb-12 p-8 bg-slate-900/50 rounded-3xl border border-white/5 shadow-2xl">
                           <div className="flex items-start gap-5">
                              <div className="p-4 bg-violet-600/20 rounded-2xl text-violet-400 shrink-0">
                                 <Activity size={28} />
                              </div>
                              <div>
                                 <h4 className="text-sm font-black text-white uppercase tracking-widest mb-3">Verified Information</h4>
                                 <p className="text-sm md:text-base text-slate-400 font-medium leading-relaxed italic">
                                    We verify legal documents, RERA compliance, and builder history for every project. We make buying property simple, safe, and transparent.
                                 </p>
                              </div>
                           </div>
                        </div>

                        <button onClick={handleExternalAuditRedirect} className="w-full sm:w-auto bg-emerald-600 text-white px-10 py-5 rounded-2xl md:rounded-3xl font-black uppercase tracking-widest text-[11px] hover:bg-lime-400 hover:text-black transition-all shadow-xl flex items-center justify-center gap-4 active:scale-95">Check Background <ExternalLink size={18} /></button>
                    </motion.div>
                    
                    <motion.div whileInView={{ opacity: 1, scale: 1 }} initial={{ opacity: 0, scale: 0.9 }} viewport={{ once: true }} className="relative grid grid-cols-1 gap-8">
                        <div className="p-8 md:p-12 bg-slate-900/60 border border-white/5 rounded-[2.5rem] backdrop-blur-3xl shadow-2xl hover:border-emerald-500/30 transition-colors group">
                           <div className="flex items-center gap-4 mb-8">
                              <FileText className="text-violet-500" size={36} />
                              <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Verified Reports</h3>
                           </div>
                           <div className="grid grid-cols-2 gap-10">
                                <div className="transition-transform duration-500 group-hover:scale-105">
                                  <div className="text-4xl md:text-6xl font-black text-white">100%</div>
                                  <div className="text-[9px] text-slate-500 uppercase font-black tracking-widest mt-3">Verified</div>
                                </div>
                                <div className="transition-transform duration-500 group-hover:scale-105">
                                  <div className="text-4xl md:text-6xl font-black text-emerald-500">12k+</div>
                                  <div className="text-[9px] text-slate-500 uppercase font-black tracking-widest mt-3">Projects</div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
              </section>

              {/* TOOLS SECTION */}
              <section className="py-24 md:py-40 px-6 max-w-7xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 md:gap-16">
                  <InvestmentTool />
                  <PathfinderTool />
                </div>
              </section>

              {/* FEATURED PROJECTS */}
              <section className="py-24 md:py-40 px-6 max-w-7xl mx-auto">
                <motion.div 
                  initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                  className="mb-16 md:mb-24"
                >
                  <h2 className="text-4xl md:text-8xl font-black text-white uppercase tracking-tighter leading-none mb-6">Our Top Picks</h2>
                  <p className="text-slate-500 font-bold uppercase tracking-[0.4em] text-xs md:text-sm flex items-center gap-3"><Gem size={16} className="text-violet-500" /> Premium Property Selection</p>
                </motion.div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
                    {MOCK_PROPERTIES.slice(0, 3).map((p, i) => (
                        <PropertyCard key={p.id} property={p} index={i} onSelect={(p) => { setSelectedPropertyId(p.id); setView(AppView.DETAILS); scrollToTop(); }} onEnquire={(p) => { setModalProperty(p.title); setIsEOI(true); setIsModalOpen(true); }} />
                    ))}
                </div>
              </section>

              {/* PARTNERS SECTION */}
              <section className="py-24 border-t border-white/5 bg-slate-950/20 overflow-hidden">
                <div className="max-w-7xl mx-auto px-6 mb-12">
                   <h2 className="text-[10px] font-black text-slate-600 uppercase tracking-[0.6em] mb-4 text-center">TRUSTED BY THE BEST</h2>
                </div>
                <div className="w-full overflow-hidden flex whitespace-nowrap">
                   <motion.div 
                    animate={{ x: [0, -2000] }} 
                    transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                    className="flex items-center gap-24 shrink-0 px-12"
                   >
                     {[...PARTNERS, ...PARTNERS, ...PARTNERS].map((partner, i) => (
                       <span key={i} className="text-2xl md:text-4xl font-black text-slate-800 hover:text-white transition-colors duration-500 uppercase tracking-tighter italic cursor-default">
                         {partner}
                       </span>
                     ))}
                   </motion.div>
                </div>
              </section>
            </motion.div>
          )}

          {view === AppView.LISTINGS && (
            <motion.div key="listings" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="max-w-7xl mx-auto px-6 py-24 md:py-40 min-h-screen">
              <div className="mb-20">
                 <motion.h2 
                  initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
                  className="text-5xl md:text-8xl lg:text-[10rem] font-black text-white tracking-tighter uppercase leading-none"
                 >
                   Available Homes
                 </motion.h2>
                 <motion.p 
                   initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }}
                   className="text-slate-500 font-bold uppercase tracking-[0.5em] text-xs md:text-sm mt-8 flex items-center gap-4"
                 >
                   <Shield size={18} className="text-emerald-500" /> Verified Projects | Updated Weekly
                 </motion.p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
                  {isAiSearching ? [...Array(6)].map((_, i) => <PropertyCardSkeleton key={i} />) : (aiSearchResults.length > 0 ? aiSearchResults : properties).map((p, i) => (
                        <PropertyCard key={p.id} property={p} index={i} onSelect={(p) => { setSelectedPropertyId(p.id); setView(AppView.DETAILS); scrollToTop(); }} onEnquire={(p) => { setModalProperty(p.title); setIsEOI(true); setIsModalOpen(true); }} />
                  ))}
              </div>
            </motion.div>
          )}

          {view === AppView.VISION && (
            <motion.div key="vision" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-7xl mx-auto px-6 py-24 md:py-40 min-h-screen space-y-32 md:space-y-48">
                {/* HERO VISION */}
                <div className="flex flex-col items-center text-center">
                    <motion.div 
                      initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} 
                      className="w-24 h-24 md:w-40 md:h-40 bg-violet-600 rounded-3xl md:rounded-[3.5rem] flex items-center justify-center mb-10 shadow-2xl relative group overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                        <Eye className="text-white w-12 h-12 md:w-20 md:h-20 group-hover:scale-110 transition-transform" />
                    </motion.div>
                    <h2 className="text-5xl md:text-8xl lg:text-[10rem] font-black text-white uppercase tracking-tighter leading-none mb-10">THE <span className="text-violet-500">REALITY</span></h2>
                    <p className="text-lg md:text-4xl text-slate-400 font-medium max-w-4xl leading-relaxed italic text-balance">"Closing the delta between developer promises and investor outcomes through Neural Auditing."</p>
                </div>

                {/* WHY AI SECTION */}
                <section className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                    <div>
                        <div className="flex items-center gap-3 text-lime-400 font-black text-[11px] uppercase tracking-[0.4em] mb-6">
                            <FastForward size={16} /> ZERO LAG INTELLIGENCE
                        </div>
                        <h3 className="text-4xl md:text-7xl font-black text-white uppercase tracking-tighter leading-none mb-10">WHY AI IN <span className="text-violet-500">REAL ESTATE?</span></h3>
                        <div className="space-y-8 text-slate-400 text-lg md:text-xl leading-relaxed font-medium italic">
                            <p>Traditional real estate is plagued by "Information Lag"—the weeks it takes to verify RERA status, litigation history, and true market value. In a high-growth hub like North Bengaluru, lag equals lost opportunity.</p>
                            <div className="p-8 bg-slate-900/60 border border-white/5 rounded-3xl shadow-2xl">
                                <h4 className="text-white font-black uppercase text-sm tracking-widest mb-4 flex items-center gap-3">
                                    <MousePointer2 className="text-lime-400" /> One-Tap Dossier Generation
                                </h4>
                                <p className="text-base text-slate-500 mb-6">Our neural engine compiles 50+ data points—from infrastructure timelines to fair-price clusters—into a single report, delivered instantly.</p>
                                <div className="flex flex-wrap gap-4">
                                    {['Litigation Check', 'Fair Price Cluster', 'Neural Match', 'Transit HUD'].map(tag => (
                                        <span key={tag} className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-[9px] font-black uppercase tracking-widest text-slate-400">{tag}</span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="relative">
                        <div className="absolute inset-0 bg-violet-600/20 blur-[120px] rounded-full animate-pulse" />
                        <div className="relative bg-slate-900/80 border border-white/10 rounded-[3rem] p-10 md:p-16 shadow-2xl backdrop-blur-3xl overflow-hidden">
                            <div className="flex items-center gap-4 mb-10">
                                <Activity className="text-lime-400" size={32} />
                                <h4 className="text-2xl font-black text-white uppercase tracking-tighter">Market Fit Analysis</h4>
                            </div>
                            <div className="space-y-10">
                                <div className="space-y-2">
                                    <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase tracking-widest">Data Integrity (Inc Data)</div>
                                    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                                        <motion.div initial={{ width: 0 }} whileInView={{ width: '98%' }} transition={{ duration: 1.5, ease: "easeOut" }} className="h-full bg-lime-400" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase tracking-widest">Verification Speed</div>
                                    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                                        <motion.div initial={{ width: 0 }} whileInView={{ width: '100%' }} transition={{ duration: 1.5, ease: "easeOut" }} className="h-full bg-violet-500" />
                                    </div>
                                </div>
                                <div className="pt-10 border-t border-white/5 grid grid-cols-2 gap-8">
                                    <div>
                                        <div className="text-3xl font-black text-white">40ms</div>
                                        <div className="text-[9px] text-slate-500 uppercase font-black tracking-widest mt-1">Audit Latency</div>
                                    </div>
                                    <div>
                                        <div className="text-3xl font-black text-lime-400">12.4%</div>
                                        <div className="text-[9px] text-slate-500 uppercase font-black tracking-widest mt-1">Avg Asset Growth</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* THE INVESTOR MANDATE */}
                <section className="bg-slate-900/40 border border-white/5 rounded-[3rem] p-10 md:p-24 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Briefcase size={200} />
                    </div>
                    <div className="max-w-4xl relative z-10">
                        <div className="flex items-center gap-3 text-violet-500 font-black text-[11px] uppercase tracking-[0.4em] mb-6">
                            <Crown size={16} /> INSTITUTIONAL ADVISORY
                        </div>
                        <h3 className="text-4xl md:text-7xl font-black text-white uppercase tracking-tighter leading-none mb-10">NOTE TO <span className="text-violet-500">INVESTORS</span></h3>
                        <div className="text-xl md:text-3xl text-slate-300 font-medium italic leading-relaxed text-balance">
                            "North Bengaluru is no longer a spec-play; it is a structural necessity for the Indian Tech-corridor. Propertyfie acts as your digital proxy, providing 'Inc Data' (High-Inclusion Institutional Data) that allows for entry at the exact moment of value-inflection. We don't just find houses; we secure audited assets."
                        </div>
                        <div className="mt-16 flex flex-col sm:flex-row gap-6">
                            <button onClick={() => handleEOIClick("Institutional Entry Consultation")} className="px-10 py-5 bg-violet-600 hover:bg-lime-400 hover:text-black text-white font-black uppercase tracking-widest text-[11px] rounded-2xl transition-all shadow-xl flex items-center justify-center gap-4">
                                Strategic Consultation <Briefcase size={18} />
                            </button>
                            <div className="flex items-center gap-4 px-8 py-5 border border-white/10 rounded-2xl bg-white/5">
                                <CheckCircle2 className="text-lime-400" size={18} />
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Portfolio Management Enabled</span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* METHOD SECTION */}
                <section>
                    <div className="flex flex-col md:flex-row justify-between items-end gap-10 mb-20">
                        <div className="max-w-3xl">
                            <span className="text-[11px] font-black text-lime-400 uppercase tracking-[0.6em] mb-4 block">The Framework</span>
                            <h3 className="text-4xl md:text-7xl font-black text-white uppercase tracking-tighter leading-none">HOW WE <br/> <span className="text-slate-700">EXECUTE</span></h3>
                        </div>
                        <p className="text-slate-500 text-base md:text-xl max-w-sm italic">Engineered for absolute data supremacy and zero-friction navigation.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                        {[
                            { icon: <Cpu className="text-violet-400" />, title: "Neural Deep Verify", desc: "AI-driven litigation and title audit. We verify 50+ data points for structural and legal integrity." },
                            { icon: <Globe className="text-emerald-400" />, title: "Infrastructure Alpha", desc: "Real-time sync with metro, road, and tech-park developments to predict future yield." },
                            { icon: <Target className="text-blue-400" />, title: "Neural Persona Fit", desc: "Matching assets to your lifestyle through a high-fidelity psychological match score." }
                        ].map((v, i) => (
                            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="bg-slate-900/40 border border-white/5 rounded-[2.5rem] p-10 md:p-14 hover:border-lime-400 transition-all group shadow-2xl relative overflow-hidden">
                                <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-lime-400 transition-all">{React.cloneElement(v.icon as any, { size: 28, className: 'group-hover:text-black' })}</div>
                                <h3 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tighter mb-4 group-hover:text-lime-400">{v.title}</h3>
                                <p className="text-slate-400 text-base leading-relaxed">{v.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </section>
            </motion.div>
          )}

          {view === AppView.LISTINGS && (
            <motion.div key="listings" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="max-w-7xl mx-auto px-6 py-24 md:py-40 min-h-screen">
              <div className="mb-20">
                 <motion.h2 
                  initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
                  className="text-5xl md:text-8xl lg:text-[10rem] font-black text-white tracking-tighter uppercase leading-none"
                 >
                   Available Homes
                 </motion.h2>
                 <motion.p 
                   initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }}
                   className="text-slate-500 font-bold uppercase tracking-[0.5em] text-xs md:text-sm mt-8 flex items-center gap-4"
                 >
                   <Shield size={18} className="text-emerald-500" /> Verified Projects | Updated Weekly
                 </motion.p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
                  {isAiSearching ? [...Array(6)].map((_, i) => <PropertyCardSkeleton key={i} />) : (aiSearchResults.length > 0 ? aiSearchResults : properties).map((p, i) => (
                        <PropertyCard key={p.id} property={p} index={i} onSelect={(p) => { setSelectedPropertyId(p.id); setView(AppView.DETAILS); scrollToTop(); }} onEnquire={(p) => { setModalProperty(p.title); setIsEOI(true); setIsModalOpen(true); }} />
                  ))}
              </div>
            </motion.div>
          )}

          {view === AppView.AGENTS && (
            <motion.div key="agents" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto px-6 py-24 md:py-40 min-h-screen">
               <div className="mb-20 md:mb-32"><h2 className="text-5xl md:text-8xl lg:text-[10rem] font-black text-white uppercase tracking-tighter leading-none">OUR <br/><span className="text-violet-500">EXPERT</span></h2></div>
               <div className="flex justify-center">
                  {AGENTS_LIST.map((agent, i) => (
                    <motion.div 
                      key={agent.id} 
                      initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                      className="group bg-slate-900/40 backdrop-blur-2xl border border-white/5 rounded-[3rem] p-10 md:p-16 flex flex-col items-center text-center hover:border-lime-400 transition-all shadow-2xl max-w-sm w-full"
                    >
                      <div className={`w-32 h-32 md:w-44 md:h-44 rounded-full flex items-center justify-center mb-8 group-hover:scale-105 group-hover:bg-lime-400 transition-all duration-500 ${agent.gender === 'female' ? 'bg-gradient-to-br from-violet-600 to-fuchsia-600' : 'bg-gradient-to-br from-indigo-600 to-blue-600'}`}>{agent.gender === 'female' ? <Contact size={64} className="text-white group-hover:text-black transition-colors" /> : <UserRound size={64} className="text-white group-hover:text-black transition-colors" />}</div>
                      <h3 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tighter mb-3 group-hover:text-lime-400 transition-colors">{agent.name}</h3>
                      <p className="text-violet-400 font-black text-[11px] uppercase tracking-[0.5em] mb-10">{agent.role}</p>
                      <button onClick={() => handleContactAgent(agent)} className="w-full py-5 bg-slate-800 text-white font-black rounded-2xl uppercase tracking-[0.4em] text-xs hover:bg-lime-400 hover:text-black transition-all shadow-xl active:scale-95">Message on WhatsApp</button>
                    </motion.div>
                  ))}
               </div>
            </motion.div>
          )}

          {view === AppView.DETAILS && selectedProperty && (
            <PropertyDetailsView property={selectedProperty} onBack={() => { setView(AppView.LISTINGS); scrollToTop(); }} onEnquire={(p, isSchedule) => { setModalProperty(p.title); setIsEOI(false); setIsModalOpen(true); }} />
          )}
        </AnimatePresence>

        <footer className="relative mt-20 md:mt-40 pt-20 pb-12 border-t border-white/5 bg-[#020617]">
          <div className="max-w-7xl mx-auto px-6">
            <LogoBranding />
            <p className="text-slate-500 mt-10 text-lg md:text-2xl font-medium italic text-balance max-w-4xl">"Providing safe and verified property deals in Bengaluru. Your future home is just a chat away."</p>
            
            <div className="mt-8 text-[10px] font-black text-white uppercase tracking-[0.4em]">
              made with pride ❤️ in <span style={{ color: biharColor }}>Bihar</span> globally
            </div>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mt-12 gap-8 border-t border-white/5 pt-12">
                 <div className="text-[10px] font-black text-slate-800 uppercase tracking-[0.6em]">© 2025 PROPERTYFIE • MANAGED BY <span onClick={handleAdminAccess} className="cursor-pointer hover:text-lime-400 transition-all">CURIOUSMINDS</span></div>
                 <div className="flex gap-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]"><button onClick={() => scrollToTop()} className="flex items-center gap-4 hover:text-lime-400 transition-colors group"><ArrowUp size={16} className="group-hover:-translate-y-1 transition-transform" /> Back to Top</button></div>
            </div>
          </div>
        </footer>
      </main>

      <AIChat properties={properties} />
      <EnquireModal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setIsEOI(false); }} propertyName={modalProperty} isEOI={isEOI} onDataCapture={(l) => { setLeads([l, ...leads]); mockBackend.addLead(l); }} />
      <AgentContactModal isOpen={isAgentModalOpen} onClose={() => { setIsAgentModalOpen(false); setSelectedAgent(null); }} agent={selectedAgent} />
      <AnimatePresence>{isAdminOpen && <AdminDashboard onClose={() => setIsAdminOpen(false)} />}</AnimatePresence>
      <AdminLoginModal isOpen={showAdminLogin} onClose={() => setShowAdminLogin(false)} onSuccess={() => { setIsAdminAuthenticated(true); setIsAdminOpen(true); }} />
    </div>
  );
};

export default App;
