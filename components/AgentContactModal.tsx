
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, User, Phone, MessageSquare, ShieldCheck, Sparkles, Loader2, CheckCircle } from 'lucide-react';

interface Agent {
  id: number;
  name: string;
  role: string;
  specialty: string;
  gender: string;
  phone: string;
}

interface AgentContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  agent: Agent | null;
}

const AgentContactModal: React.FC<AgentContactModalProps> = ({ isOpen, onClose, agent }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '', message: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agent) return;
    setIsSubmitting(true);
    
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    setIsSubmitting(false);
    setIsSuccess(true);
    
    setTimeout(() => {
        const text = `*New Property Chat*\n*From:* ${formData.name}\n*Phone:* ${formData.phone}\n*Message:* ${formData.message}`;
        // Redirecting to Aman's number exclusively
        const whatsappUrl = `https://wa.me/919988776655?text=${encodeURIComponent(text)}`;
        window.open(whatsappUrl, '_blank');
        onClose();
        setIsSuccess(false);
        setFormData({ name: '', phone: '', message: '' });
    }, 1200);
  };

  return (
    <AnimatePresence>
      {isOpen && agent && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl z-[300]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-0 m-auto w-[92%] max-w-lg h-fit bg-slate-900 border border-slate-800 rounded-3xl p-8 md:p-12 z-[310] shadow-2xl"
          >
            <button onClick={onClose} className="absolute top-6 right-6 text-slate-500 hover:text-white transition-colors">
              <X size={24} />
            </button>

            {isSuccess ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mb-6">
                  <CheckCircle className="text-emerald-500 w-10 h-10" />
                </motion.div>
                <h3 className="text-2xl font-black text-white uppercase tracking-tighter mb-2">Connecting...</h3>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Opening WhatsApp Chat</p>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-5 mb-10 pb-8 border-b border-white/5">
                  <div className={`w-16 h-16 md:w-24 md:h-24 rounded-full flex items-center justify-center shrink-0 ${agent.gender === 'female' ? 'bg-gradient-to-br from-violet-600 to-fuchsia-600' : 'bg-gradient-to-br from-indigo-600 to-blue-600'}`}>
                    <User className="text-white w-8 h-8 md:w-12 md:h-12" />
                  </div>
                  <div>
                    <h3 className="text-xl md:text-2xl font-black text-white uppercase tracking-tighter leading-none mb-1">{agent.name}</h3>
                    <p className="text-violet-400 text-[10px] font-black uppercase tracking-[0.3em] mb-2">{agent.role}</p>
                    <div className="flex items-center gap-2 text-slate-500 text-[8px] font-bold uppercase tracking-widest">
                      <ShieldCheck size={14} className="text-emerald-500" /> Professional Verified
                    </div>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-600 uppercase ml-1">Your Name</label>
                    <input 
                      required type="text" placeholder="Full Name" 
                      value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                      className="w-full bg-slate-950/50 border border-slate-800 rounded-xl py-4 px-6 text-sm text-white focus:border-violet-500 transition-all outline-none font-bold" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-600 uppercase ml-1">Your Phone</label>
                    <input 
                      required type="tel" placeholder="Mobile Number" 
                      value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})}
                      className="w-full bg-slate-950/50 border border-slate-800 rounded-xl py-4 px-6 text-sm text-white focus:border-violet-500 transition-all outline-none font-bold" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-600 uppercase ml-1">Your Message</label>
                    <textarea 
                      required rows={3} placeholder="Tell us about your property search..." 
                      value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})}
                      className="w-full bg-slate-950/50 border border-slate-800 rounded-xl py-4 px-6 text-sm text-white focus:border-violet-500 transition-all outline-none font-bold resize-none" 
                    />
                  </div>
                  <button 
                    disabled={isSubmitting}
                    className="w-full py-5 bg-violet-600 hover:bg-lime-400 hover:text-black text-white font-black uppercase tracking-widest text-xs rounded-xl flex items-center justify-center gap-3 transition-all shadow-xl active:scale-95 disabled:opacity-50"
                  >
                    {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                    {isSubmitting ? 'Connecting...' : 'Start Chat'}
                  </button>
                </form>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default AgentContactModal;
