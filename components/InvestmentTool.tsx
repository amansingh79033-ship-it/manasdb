
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, BarChart3, Calculator, Info, Zap, PieChart } from 'lucide-react';

const InvestmentTool: React.FC = () => {
  const [investment, setInvestment] = useState(15000000); 
  const [years, setYears] = useState(5);
  const [isHovered, setIsHovered] = useState(false);
  const appreciationRate = 0.124; 

  const futureValue = investment * Math.pow(1 + appreciationRate, years);
  const profit = futureValue - investment;

  return (
    <motion.div 
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="bg-slate-900/60 backdrop-blur-2xl border border-slate-700/50 rounded-[2.5rem] p-8 md:p-10 shadow-2xl relative overflow-hidden group transition-all duration-500 hover:border-violet-500/30 h-full"
    >
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg">
              <Calculator className="w-6 h-6 md:w-7 md:h-7 text-white" />
            </div>
            <div>
              <h3 className="text-xl md:text-2xl font-black text-white uppercase tracking-tighter">Profit Calculator</h3>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Investment Forecast</p>
            </div>
          </div>
          <Zap className={`w-6 h-6 ${isHovered ? 'text-violet-400' : 'text-slate-700'} transition-colors duration-500`} />
        </div>

        <div className="space-y-10">
          <div className="space-y-4">
            <div className="flex justify-between items-end">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Initial Investment</label>
              <div className="text-right">
                <span className="text-2xl md:text-3xl font-black text-white">₹{(investment / 10000000).toFixed(2)}</span>
                <span className="text-xs font-bold text-slate-400 ml-1">CR</span>
              </div>
            </div>
            <input 
              type="range" min="5000000" max="150000000" step="1000000"
              value={investment} onChange={(e) => setInvestment(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-full appearance-none cursor-pointer accent-violet-500 transition-all hover:h-3"
            />
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-end">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Years to Hold</label>
              <div className="text-right">
                <span className="text-2xl md:text-3xl font-black text-white">{years}</span>
                <span className="text-xs font-bold text-slate-400 ml-1">YEARS</span>
              </div>
            </div>
            <input 
              type="range" min="1" max="20" step="1"
              value={years} onChange={(e) => setYears(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-full appearance-none cursor-pointer accent-violet-500 transition-all hover:h-3"
            />
          </div>

          <div className="grid grid-cols-2 gap-6 pt-10 border-t border-slate-800/50">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <BarChart3 size={12} className="text-violet-400" />
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Expected Profit</p>
              </div>
              <p className="text-xl md:text-3xl font-black text-white">₹{(profit / 10000000).toFixed(2)} Cr</p>
            </div>
            
            <div>
              <div className="flex items-center gap-2 mb-2">
                <PieChart size={12} className="text-emerald-400" />
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Final Value</p>
              </div>
              <p className="text-xl md:text-3xl font-black text-emerald-400">₹{(futureValue / 10000000).toFixed(2)} Cr</p>
            </div>
          </div>

          <div className="p-5 bg-slate-950/50 rounded-2xl border border-slate-800/50 flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-violet-600/10 flex items-center justify-center shrink-0">
                <Info className="w-5 h-5 text-violet-400" />
            </div>
            <div>
                <p className="text-xs font-bold text-white mb-1 uppercase tracking-widest">How this works</p>
                <p className="text-[10px] text-slate-500 leading-relaxed italic">
                    Based on an average growth rate of <span className="text-violet-400 font-bold">12.4%</span> in North Bengaluru. Property values can change based on market conditions.
                </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default InvestmentTool;
