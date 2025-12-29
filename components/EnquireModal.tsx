
import React, { useState, useEffect } from 'react';
import { X, MessageCircle, Calendar, CheckCircle, CheckSquare, ShieldCheck, ZapOff, Fingerprint, Crown, Star, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lead } from '../types';

interface EnquireModalProps {
  isOpen: boolean;
  onClose: () => void;
  propertyName?: string;
  isSchedule?: boolean;
  isEOI?: boolean;
  initialMessage?: string;
  onDataCapture?: (lead: Lead) => void;
}

const EnquireModal: React.FC<EnquireModalProps> = ({ isOpen, onClose, propertyName, isSchedule, isEOI, initialMessage, onDataCapture }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    dob: '',
    residentStatus: 'Indian', 
    unitType: '2 BHK', 
    kyc: { pan: false, aadhar: false, passport: false },
    payment: { bank: '', branch: '', chequeNo: '', amount: '100000' },
    date: '',
    message: ''
  });
  
  const [errors, setErrors] = useState<{phone?: string, date?: string, amount?: string}>({});
  const [status, setStatus] = useState<'idle' | 'success'>('idle');

  useEffect(() => {
    if (isOpen) {
      setFormData({
        name: '',
        phone: '',
        email: '',
        dob: '',
        residentStatus: 'Indian',
        unitType: '2 BHK',
        kyc: { pan: false, aadhar: false, passport: false },
        payment: { bank: '', branch: '', chequeNo: '', amount: '100000' },
        date: '',
        message: initialMessage || ''
      });
      setErrors({});
      setStatus('idle');
      setIsSubmitting(false);
    }
  }, [isOpen, initialMessage]);

  const validateForm = () => {
    const newErrors: {phone?: string, date?: string, amount?: string} = {};
    let isValid = true;

    const phoneRegex = /^\+?[\d\s-]{10,}$/;
    if (!phoneRegex.test(formData.phone.replace(/\s/g,''))) {
        newErrors.phone = "Please enter a valid phone number.";
        isValid = false;
    }

    if (isSchedule && formData.date) {
        const selectedDate = new Date(formData.date);
        const today = new Date();
        today.setHours(0,0,0,0);
        if (selectedDate < today) {
            newErrors.date = "Please select a date in the future.";
            isValid = false;
        }
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1500));

    if (onDataCapture) {
        onDataCapture({
            id: Date.now().toString(),
            name: formData.name,
            phone: formData.phone,
            type: isEOI ? 'EOI' : (isSchedule ? 'Visit' : 'Buy'),
            details: isEOI 
                ? `${propertyName} | ${formData.unitType} | ${formData.residentStatus}` 
                : (propertyName ? `${propertyName} - ${formData.message}` : formData.message || 'General Enquiry'),
            timestamp: new Date(),
            status: 'New'
        });
    }

    setIsSubmitting(false);
    setStatus('success');

    setTimeout(() => {
        let text = '';
        if (isEOI) {
            text = `*New Property Application - ${propertyName}*\n*Name:* ${formData.name}\n*Unit:* ${formData.unitType}\n*Phone:* ${formData.phone}\n*Email:* ${formData.email}`;
        } else {
            text = `*New Property Inquiry*\n*Name:* ${formData.name}\n*Phone:* ${formData.phone}\n${propertyName ? `*Project:* ${propertyName}` : ''}\n${isSchedule ? `*Visit Date:* ${formData.date}` : ''}\n*Message:* ${formData.message || 'I am interested in this project.'}`;
        }
        const encodedText = encodeURIComponent(text);
        // Unified redirect to Aman Kumar Singh's number
        const whatsappUrl = `https://wa.me/919988776655?text=${encodedText}`;
        window.open(whatsappUrl, '_blank');
        onClose();
    }, 1200);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/95 backdrop-blur-xl z-[200]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 40 }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            data-lenis-prevent
            className={`fixed inset-0 m-auto w-[94%] md:w-full ${isEOI ? 'max-w-4xl' : 'max-w-xl'} h-fit max-h-[94vh] overflow-y-auto bg-slate-900 border ${isEOI ? 'border-violet-500 shadow-2xl' : 'border-slate-800 shadow-2xl'} rounded-3xl md:rounded-[3rem] z-[210] p-6 md:p-12 hide-scrollbar scroll-smooth`}
          >
            <div className="pb-6">
            {status === 'success' ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <motion.div 
                        initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} 
                        className="w-24 h-24 md:w-32 md:h-32 bg-emerald-500/20 rounded-full flex items-center justify-center mb-8"
                    >
                        <CheckCircle className="w-12 h-12 md:w-16 md:h-16 text-emerald-500" />
                    </motion.div>
                    <h2 className="text-3xl md:text-5xl font-black text-white mb-4 uppercase tracking-tighter">SENT</h2>
                    <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-xs">Connecting you to our team...</p>
                </div>
            ) : (
                <>
                <div className="flex justify-between items-start mb-10 pb-6 border-b border-white/5">
                    <div className="flex items-center gap-4 md:gap-6">
                        <motion.div 
                          initial={{ rotate: -15, scale: 0.9 }} animate={{ rotate: 0, scale: 1 }}
                          className={`p-4 md:p-5 rounded-2xl ${isEOI ? 'bg-violet-600 shadow-xl' : 'bg-slate-800 border border-white/5'}`}
                        >
                            {isEOI ? <Crown className="w-8 h-8 md:w-10 md:h-10 text-white" /> : (isSchedule ? <Calendar className="w-8 h-8 md:w-10 md:h-10 text-violet-400" /> : <MessageCircle className="w-8 h-8 md:w-10 md:h-10 text-emerald-400" />)}
                        </motion.div>
                        <div className="flex flex-col">
                            <h2 className="text-2xl md:text-4xl font-black text-white uppercase tracking-tighter leading-none mb-1">
                                {isEOI ? 'Application' : (isSchedule ? 'Book Visit' : 'Inquiry')}
                            </h2>
                            <p className="text-[9px] md:text-[11px] text-slate-500 font-black uppercase tracking-[0.4em]">
                                Contacting Aman Kumar Singh
                            </p>
                        </div>
                    </div>
                    <motion.button whileHover={{ rotate: 90, scale: 1.1 }} onClick={onClose} className="p-3 hover:bg-white/10 rounded-xl transition-all text-slate-500 hover:text-white">
                        <X size={24} />
                    </motion.button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    {isEOI ? (
                        <div className="space-y-10">
                            <div className="space-y-6">
                                <h3 className="text-xs font-black text-violet-500 uppercase tracking-widest">Personal Details</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Full Name</label>
                                        <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-950/50 border border-slate-800 rounded-xl px-5 py-4 text-sm text-white focus:border-lime-400 outline-none transition-all font-bold" placeholder="Your Name" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Phone Number</label>
                                        <input required type="tel" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className={`w-full bg-slate-950/50 border rounded-xl px-5 py-4 text-sm text-white focus:border-lime-400 outline-none transition-all font-bold ${errors.phone ? 'border-red-500' : 'border-slate-800'}`} placeholder="+91" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Email Address</label>
                                        <input required type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full bg-slate-950/50 border border-slate-800 rounded-xl px-5 py-4 text-sm text-white focus:border-lime-400 outline-none transition-all font-bold" placeholder="email@example.com" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Resident Status</label>
                                        <div className="flex gap-4 h-full pt-1">
                                            <label className="flex items-center gap-2 cursor-pointer group text-xs text-slate-300">
                                                <input type="radio" checked={formData.residentStatus === 'Indian'} onChange={() => setFormData({...formData, residentStatus: 'Indian'})} className="accent-lime-400" />
                                                Indian
                                            </label>
                                            <label className="flex items-center gap-2 cursor-pointer group text-xs text-slate-300">
                                                <input type="radio" checked={formData.residentStatus === 'NRI'} onChange={() => setFormData({...formData, residentStatus: 'NRI'})} className="accent-lime-400" />
                                                NRI
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <h3 className="text-xs font-black text-violet-500 uppercase tracking-widest">Property Choice</h3>
                                <div className="bg-slate-950/40 p-6 rounded-2xl border border-white/5">
                                    <label className="block text-[10px] font-black text-slate-500 mb-4 uppercase tracking-widest">Unit Size</label>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                        {['1 BHK', '2 BHK', '2.5 BHK', '3 BHK'].map(type => (
                                            <button 
                                                key={type} type="button" 
                                                onClick={() => setFormData({...formData, unitType: type})}
                                                className={`px-3 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${formData.unitType === type ? 'bg-lime-400 border-lime-500 text-black' : 'bg-slate-900 border-slate-800 text-slate-600'}`}
                                            >
                                                {type}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Name</label>
                                    <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-950/50 border border-slate-800 rounded-xl px-5 py-4 text-sm text-white focus:border-lime-400 outline-none transition-all font-bold" placeholder="Your Name" />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Phone</label>
                                    <input required type="tel" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className={`w-full bg-slate-950/50 border rounded-xl px-5 py-4 text-sm text-white focus:border-lime-400 outline-none transition-all font-bold ${errors.phone ? 'border-red-500' : 'border-slate-800'}`} placeholder="+91" />
                                </div>
                            </div>

                            {isSchedule && (
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Choose a Date</label>
                                    <input required type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} className={`w-full bg-slate-950/50 border rounded-xl px-5 py-4 text-sm text-white focus:border-lime-400 outline-none transition-all font-bold scheme-dark ${errors.date ? 'border-red-500' : 'border-slate-800'}`} />
                                </div>
                            )}

                            <div className="space-y-2">
                                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Message</label>
                                <textarea rows={4} value={formData.message} onChange={(e) => setFormData({...formData, message: e.target.value})} className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl px-5 py-4 text-sm text-white focus:border-lime-400 outline-none transition-all resize-none font-medium" placeholder="How can we help you?" />
                            </div>
                        </div>
                    )}

                    <motion.button 
                        type="submit" 
                        disabled={isSubmitting}
                        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                        className={`w-full py-5 md:py-6 rounded-2xl font-black uppercase tracking-[0.2em] text-xs text-white shadow-xl transition-all flex items-center justify-center gap-3 border border-white/5 ${isSubmitting ? 'bg-slate-800' : 'bg-violet-600 hover:bg-lime-400 hover:text-black'}`}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="animate-spin" size={18} />
                                <span>SENDING...</span>
                            </>
                        ) : (
                            <>
                                {isEOI ? 'SUBMIT APPLICATION' : (isSchedule ? 'BOOK SITE VISIT' : 'SEND INQUIRY')}
                                <MessageCircle className="w-5 h-5 fill-current" />
                            </>
                        )}
                    </motion.button>
                </form>
                </>
            )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default EnquireModal;
