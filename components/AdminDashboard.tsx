
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { mockBackend, ALL_PERMISSIONS } from '../services/mockBackend';
import { UserProfile, SystemMetric, InteractionEvent, UserRole, LeadCapsule, NeuralComm, AdminCredential } from '../types';
import { Shield, Users, Activity, LogOut, Terminal, Globe, Search, X, Clock, Cpu, MessageSquare, Play, Trash2, Pause, ChevronDown, ChevronUp, UserPlus2, CheckCircle2, Key, Settings, UserCog, Waves, Check, History, Radar, Smartphone, Monitor as DesktopIcon, Tablet as TabletIcon, Inbox, Square } from 'lucide-react';
import TrafficGlobe from './TrafficGlobe';

interface AdminDashboardProps {
  onClose: () => void;
}

const ALL_SECTIONS = [
  { id: 'OVERVIEW', icon: Activity, label: 'Overview' },
  { id: 'VISITORS', icon: Users, label: 'Active Visitors' },
  { id: 'ARCHIVE', icon: Inbox, label: 'Visitor History' },
  { id: 'VOICE_MESSAGES', icon: MessageSquare, label: 'Voice Messages' },
  { id: 'LOGS', icon: Terminal, label: 'System Logs' },
  { id: 'ACCESS', icon: UserCog, label: 'Permissions' },
  { id: 'SETTINGS', icon: Settings, label: 'Settings' }
];

const DeviceIcon = ({ type }: { type: string }) => {
    if (type.includes('Phone')) return <Smartphone className="w-3 h-3" />;
    if (type.includes('Tablet')) return <TabletIcon className="w-3 h-3" />;
    return <DesktopIcon className="w-3 h-3" />;
};

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onClose }) => {
  const [loggedAdmin, setLoggedAdmin] = useState<AdminCredential | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState<string>('OVERVIEW');
  const [selectedUserLogs, setSelectedUserLogs] = useState<{name: string, id: string, logs: InteractionEvent[]} | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [leads, setLeads] = useState<LeadCapsule[]>([]);
  const [neuralComms, setNeuralComms] = useState<NeuralComm[]>([]);
  const [systemMetrics, setSystemMetrics] = useState<SystemMetric | null>(null);
  const [logs, setLogs] = useState<InteractionEvent[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [timeFilter, setTimeFilter] = useState<number>(1440); // 24 hours
  const [logFilter, setLogFilter] = useState<'ALL' | 'FORMS' | 'SYSTEM'>('ALL');
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  
  // Metric expansion state
  const [expandedMetric, setExpandedMetric] = useState<'SESSIONS' | 'MESSAGES' | 'LATENCY' | null>(null);
  
  // Settings - Password Change
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordChangeStatus, setPasswordChangeStatus] = useState<'IDLE' | 'SUCCESS' | 'ERROR'>('IDLE');

  // Permissions - New Admin Creds
  const [adminCredentials, setAdminCredentials] = useState<AdminCredential[]>([]);
  const [newAdminUser, setNewAdminUser] = useState({ username: '', password: '', permissions: [] as string[] });
  const [selectedAdminActivity, setSelectedAdminActivity] = useState<AdminCredential | null>(null);

  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioInstanceRef = useRef<HTMLAudioElement | null>(null);

  const currentSessionId = useMemo(() => mockBackend.getCurrentSessionId(), []);

  const fetchData = () => {
    setSystemMetrics(mockBackend.getSystemMetrics());
    setLogs(mockBackend.getTrafficLogs(timeFilter));
    setUsers(mockBackend.getAllUsers());
    setLeads(mockBackend.getLeads());
    setNeuralComms(mockBackend.getNeuralComms());
    setAdminCredentials(mockBackend.getAdminCredentials());
  };

  useEffect(() => {
    if (!loggedAdmin) return;
    fetchData(); 
    const interval = setInterval(fetchData, 4000); 
    return () => clearInterval(interval);
  }, [loggedAdmin, timeFilter]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const admin = mockBackend.authenticateAdmin(username, password);
    if (admin) {
      setLoggedAdmin(admin);
      if (!admin.permissions.includes(activeTab)) {
        setActiveTab(admin.permissions[0] || 'OVERVIEW');
      }
    }
    else alert("Access denied.");
  };

  const filteredUsers = users.filter(u => 
      u.name.toLowerCase().includes(userSearch.toLowerCase()) || 
      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.ip.includes(userSearch)
  );

  const filteredLogs = logs.filter(l => {
      if (logFilter === 'FORMS') return l.type === 'FORM_SUBMISSION';
      if (logFilter === 'SYSTEM') return l.type !== 'FORM_SUBMISSION';
      return true;
  });

  const toggleAudio = (id: string, base64?: string) => {
    if (!base64) return;
    if (playingId === id) { audioInstanceRef.current?.pause(); setPlayingId(null); return; }
    if (audioInstanceRef.current) { audioInstanceRef.current.pause(); }
    const audio = new Audio(base64);
    audio.volume = 1.0;
    audioInstanceRef.current = audio;
    setPlayingId(id);
    audio.play().catch(err => { console.error("Playback error:", err); setPlayingId(null); });
    audio.onended = () => setPlayingId(null);
  };

  const viewUserHistory = (user: UserProfile) => {
    const userLogs = mockBackend.getUserNavigationLogs(user.id);
    setSelectedUserLogs({ name: user.name, id: user.id, logs: userLogs });
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loggedAdmin) return;
    if (newPassword !== confirmPassword) { alert("Passwords do not match"); return; }
    if (newPassword.length < 6) { alert("Password too short"); return; }
    
    mockBackend.updateAdminPassword(loggedAdmin.id, newPassword);
    setPasswordChangeStatus('SUCCESS');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setPasswordChangeStatus('IDLE'), 3000);
  };

  const handleCreateAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminUser.username || !newAdminUser.password) return;
    if (newAdminUser.permissions.length === 0) { alert("Please select at least one permission"); return; }

    mockBackend.createAdminCredential({
      username: newAdminUser.username,
      passwordHash: newAdminUser.password,
      permissions: newAdminUser.permissions
    });
    setNewAdminUser({ username: '', password: '', permissions: [] });
    setAdminCredentials(mockBackend.getAdminCredentials());
  };

  const togglePermission = (permId: string) => {
    setNewAdminUser(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permId) 
        ? prev.permissions.filter(p => p !== permId)
        : [...prev.permissions, permId]
    }));
  };

  const availableTabs = ALL_SECTIONS.filter(s => loggedAdmin?.permissions.includes(s.id));

  if (!loggedAdmin) {
    return (
      <div className="fixed inset-0 z-[250] flex items-center justify-center bg-black/98 backdrop-blur-3xl p-4">
        <div className="bg-[#0a0a0a] border border-white/10 p-6 sm:p-10 rounded-[2rem] sm:rounded-[3rem] w-full max-w-sm shadow-2xl relative overflow-hidden text-center animate-in zoom-in-95 duration-300">
           <div className="absolute top-0 left-0 w-full h-1 bg-cyan-600"></div>
           <div className="flex flex-col items-center mb-6 sm:mb-8">
              <div className="p-4 bg-cyan-500/10 rounded-2xl border border-cyan-500/20 mb-4">
                 <Shield className="w-8 h-8 text-cyan-500" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tighter uppercase italic">Admin Portal</h2>
              <p className="text-[9px] text-gray-600 uppercase tracking-widest mt-1">Verification Required</p>
           </div>
           <form onSubmit={handleLogin} className="space-y-3 sm:space-y-4">
              <input type="text" value={username} onChange={e => setUsername(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-3.5 text-white outline-none focus:border-cyan-500/50 transition-all text-xs" placeholder="Admin Username" />
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-3.5 text-white outline-none focus:border-cyan-500/50 transition-all text-xs" placeholder="Security Key" />
              <button type="submit" className="w-full bg-white text-black font-black py-4 rounded-xl transition-all active:scale-95 shadow-xl hover:bg-cyan-500 uppercase tracking-widest text-[10px]">Log In</button>
              <button type="button" onClick={onClose} className="w-full py-2 text-gray-500 font-bold hover:text-white transition-colors uppercase tracking-widest text-[9px]">Cancel</button>
           </form>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="fixed inset-0 z-[250] bg-black/50 backdrop-blur-3xl text-white flex flex-col animate-in fade-in duration-300 overflow-hidden font-mono"
      data-lenis-prevent
    >
      <div className="h-16 sm:h-20 border-b border-white/5 flex justify-between items-center px-4 sm:px-10 bg-black/80 shrink-0">
         <div className="flex items-center gap-3 sm:gap-6">
            <Radar className="w-5 h-5 sm:w-7 h-7 text-cyan-500 animate-pulse" />
            <div className="min-0">
               <h2 className="font-black tracking-tighter text-sm sm:text-xl uppercase italic leading-none truncate">Dashboard <span className="text-cyan-500">v2.8</span></h2>
               <div className="flex items-center gap-2 text-[7px] text-gray-500 tracking-[0.2em] uppercase mt-1">
                  Node: {loggedAdmin.username} // Connected
               </div>
            </div>
         </div>
         <button onClick={() => { setLoggedAdmin(null); setUsername(''); setPassword(''); }} className="p-2.5 sm:p-3 bg-red-600/10 border border-red-500/20 rounded-xl text-red-500 hover:bg-red-500 hover:text-white transition-all group active:scale-90">
            <LogOut className="w-4 h-4 sm:w-5 h-5" />
         </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
         <div className="w-14 sm:w-24 bg-black border-r border-white/5 flex flex-col items-center py-6 sm:py-8 space-y-4 sm:space-y-8 shrink-0 overflow-y-auto no-scrollbar">
            {availableTabs.map(tab => (
               <button 
                  key={tab.id} 
                  onClick={() => setActiveTab(tab.id)} 
                  title={tab.label}
                  className={`group relative p-3 sm:p-4 rounded-xl sm:rounded-2xl transition-all ${activeTab === tab.id ? 'bg-cyan-500/10 text-cyan-500 border border-cyan-500/20' : 'text-gray-700 hover:text-white'}`}
               >
                  <tab.icon className="w-4 h-4 sm:w-6 h-6" />
                  {activeTab === tab.id && <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-1 h-6 sm:h-10 bg-cyan-500 rounded-full shadow-[0_0_15px_rgba(34,211,238,0.7)]"></div>}
               </button>
            ))}
         </div>

         <div className="flex-1 h-full overflow-y-auto p-4 sm:p-10 custom-scrollbar bg-transparent" data-lenis-prevent>
            
            {activeTab === 'OVERVIEW' && systemMetrics && (
                <div className="space-y-6 animate-in fade-in max-w-6xl mx-auto pb-24">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {/* ACTIVE SESSIONS CARD */}
                        <div 
                          className="bg-black/60 border border-white/5 p-5 sm:p-8 rounded-3xl relative overflow-hidden group cursor-pointer hover:border-cyan-500/20 transition-all"
                          onClick={() => setExpandedMetric(expandedMetric === 'SESSIONS' ? null : 'SESSIONS')}
                        >
                           <div className="absolute top-4 right-4 text-gray-700 group-hover:text-cyan-500 transition-colors">
                              {expandedMetric === 'SESSIONS' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                           </div>
                           <p className="text-[7px] sm:text-[9px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 sm:mb-4">Active Sessions</p>
                           <h3 className="text-3xl sm:text-5xl font-black text-white tracking-tighter">{systemMetrics.activeConnections}</h3>
                           {expandedMetric === 'SESSIONS' && (
                              <div className="mt-4 pt-4 border-t border-white/5 animate-in slide-in-from-top-1 duration-300">
                                 <p className="text-[9px] text-gray-400 leading-relaxed uppercase tracking-wider">
                                    Real-time concurrent nodes tracking across global ingress points. Load balancing: NOMINAL.
                                 </p>
                              </div>
                           )}
                        </div>

                        {/* VOICE MESSAGES CARD */}
                        <div 
                          className="bg-black/60 border border-white/5 p-5 sm:p-8 rounded-3xl relative overflow-hidden group cursor-pointer hover:border-cyan-500/20 transition-all"
                          onClick={() => setExpandedMetric(expandedMetric === 'MESSAGES' ? null : 'MESSAGES')}
                        >
                           <div className="absolute top-4 right-4 text-gray-700 group-hover:text-cyan-500 transition-colors">
                              {expandedMetric === 'MESSAGES' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                           </div>
                           <p className="text-[7px] sm:text-[9px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 sm:mb-4">Voice Messages</p>
                           <h3 className="text-3xl sm:text-5xl font-black text-white tracking-tighter">{neuralComms.length}</h3>
                           {expandedMetric === 'MESSAGES' && (
                              <div className="mt-4 pt-4 border-t border-white/5 animate-in slide-in-from-top-1 duration-300">
                                 <p className="text-[9px] text-gray-400 leading-relaxed uppercase tracking-wider">
                                    Voice encryption verified. All incoming neural packets stored in secure cold-storage vault.
                                 </p>
                              </div>
                           )}
                        </div>

                        {/* SYSTEM LATENCY CARD */}
                        <div 
                          className="bg-black/60 border border-white/5 p-5 sm:p-8 rounded-3xl relative overflow-hidden group cursor-pointer hover:border-cyan-500/20 transition-all"
                          onClick={() => setExpandedMetric(expandedMetric === 'LATENCY' ? null : 'LATENCY')}
                        >
                           <div className="absolute top-4 right-4 text-gray-700 group-hover:text-cyan-500 transition-colors">
                              {expandedMetric === 'LATENCY' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                           </div>
                           <p className="text-[7px] sm:text-[9px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 sm:mb-4">System Latency</p>
                           <h3 className="text-3xl sm:text-5xl font-black text-white tracking-tighter">{systemMetrics.latency}ms</h3>
                           {expandedMetric === 'LATENCY' && (
                              <div className="mt-4 pt-4 border-t border-white/5 animate-in slide-in-from-top-1 duration-300">
                                 <p className="text-[9px] text-gray-400 leading-relaxed uppercase tracking-wider">
                                    End-to-end telemetry sync. Infrastructure uptime: 99.99%. Network status: EXCELLENT.
                                 </p>
                              </div>
                           )}
                        </div>
                    </div>
                    <div className="aspect-video sm:h-[500px] border border-white/5 rounded-3xl overflow-hidden relative bg-black/40">
                        <TrafficGlobe visitors={users.map(u => ({ id: u.id, ip: u.ip, location: u.location.city, device: u.device, page: 'Overview', status: 'Active', coordinates: [13.0, 77.0] }))} onInteract={() => {}} />
                    </div>
                </div>
            )}

            {activeTab === 'SETTINGS' && (
              <div className="space-y-8 animate-in fade-in max-w-2xl mx-auto pb-24">
                <h3 className="text-lg sm:text-3xl font-black text-white tracking-tighter flex items-center gap-3 uppercase italic">
                  <Settings className="w-8 h-8 text-cyan-500" /> Account Settings
                </h3>
                <div className="bg-black/60 border border-white/5 p-6 sm:p-10 rounded-[2.5rem] shadow-2xl">
                  <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] mb-8">Synchronize Admin Security</p>
                  <form onSubmit={handlePasswordChange} className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-[9px] font-bold text-gray-600 uppercase tracking-widest ml-1">New Password</label>
                       <input 
                         type="password" required value={newPassword} onChange={e => setNewPassword(e.target.value)}
                         className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white outline-none focus:border-cyan-500/50 transition-all text-sm" 
                         placeholder="Min. 6 characters"
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-bold text-gray-600 uppercase tracking-widest ml-1">Confirm New Password</label>
                       <input 
                         type="password" required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                         className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white outline-none focus:border-cyan-500/50 transition-all text-sm" 
                       />
                    </div>
                    <button type="submit" className="w-full bg-white text-black font-black py-5 rounded-2xl transition-all active:scale-[0.98] shadow-2xl hover:bg-cyan-500 uppercase tracking-widest text-xs flex items-center justify-center gap-3">
                       <Key className="w-4 h-4" /> Sync Neural Key
                    </button>
                    {passwordChangeStatus === 'SUCCESS' && (
                      <div className="text-center p-3 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400 text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2">
                        <CheckCircle2 className="w-4 h-4" /> Password Updated and Synced
                      </div>
                    )}
                  </form>
                </div>
              </div>
            )}

            {activeTab === 'ACCESS' && (
              <div className="space-y-8 animate-in fade-in max-w-6xl mx-auto pb-24">
                <h3 className="text-lg sm:text-3xl font-black text-white tracking-tighter flex items-center gap-3 uppercase italic">
                  <UserCog className="w-8 h-8 text-cyan-500" /> Permission Management
                </h3>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-black/60 border border-white/5 p-6 sm:p-10 rounded-[2.5rem] shadow-2xl h-fit">
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] mb-8">Deploy Sub-Admin Node</p>
                    <form onSubmit={handleCreateAdmin} className="space-y-6">
                      <input 
                        required className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white outline-none focus:border-cyan-500/50 text-sm" 
                        placeholder="Assign Username" value={newAdminUser.username} onChange={e => setNewAdminUser({...newAdminUser, username: e.target.value})}
                      />
                      <input 
                        type="password" required className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white outline-none focus:border-cyan-500/50 text-sm" 
                        placeholder="Neural Access Key" value={newAdminUser.password} onChange={e => setNewAdminUser({...newAdminUser, password: e.target.value})}
                      />
                      
                      <div className="space-y-3">
                        <label className="text-[9px] font-bold text-gray-600 uppercase tracking-widest ml-1">Section Permissions</label>
                        <div className="grid grid-cols-2 gap-3">
                          {ALL_SECTIONS.map(sec => (
                            <button 
                              key={sec.id} type="button" 
                              onClick={() => togglePermission(sec.id)}
                              className={`flex items-center justify-between p-3 rounded-xl border text-[10px] font-bold uppercase transition-all ${newAdminUser.permissions.includes(sec.id) ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400' : 'bg-white/5 border-white/10 text-gray-500'}`}
                            >
                              {sec.label}
                              {newAdminUser.permissions.includes(sec.id) ? <Check className="w-3 h-3" /> : <Square className="w-3 h-3 opacity-20" />}
                            </button>
                          ))}
                        </div>
                        <button 
                          type="button" 
                          onClick={() => setNewAdminUser(prev => ({...prev, permissions: ALL_PERMISSIONS}))}
                          className="text-[8px] font-black uppercase text-cyan-500/60 hover:text-cyan-400 transition-colors"
                        >
                          Select All Sectors
                        </button>
                      </div>

                      <button type="submit" className="w-full bg-white text-black font-black py-5 rounded-2xl transition-all active:scale-95 shadow-2xl hover:bg-cyan-500 uppercase tracking-widest text-xs flex items-center justify-center gap-3">
                        <UserPlus2 className="w-4 h-4" /> Authorize Admin Node
                      </button>
                    </form>
                  </div>

                  <div className="bg-black/60 border border-white/5 p-6 sm:p-10 rounded-[2.5rem] shadow-2xl flex flex-col">
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] mb-8">Active Credentials Archive</p>
                    <div className="space-y-4 overflow-y-auto max-h-[500px] custom-scrollbar pr-2">
                       {adminCredentials.map(admin => (
                         <div key={admin.id} className="bg-white/[0.03] border border-white/5 p-5 rounded-2xl flex flex-col gap-4 group hover:border-cyan-500/20 transition-all">
                            <div className="flex justify-between items-start">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-cyan-500/10 rounded-xl flex items-center justify-center text-cyan-500"><Radar className="w-5 h-5" /></div>
                                <div>
                                  <h4 className="text-white font-black uppercase italic text-sm">{admin.username}</h4>
                                  <p className="text-[8px] text-gray-600 mt-0.5">Created: {new Date(admin.createdAt).toLocaleDateString()}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <button onClick={() => setSelectedAdminActivity(admin)} className="p-2 bg-white/5 hover:bg-cyan-500 rounded-lg text-gray-500 hover:text-black transition-all" title="View Node Logs"><History className="w-4 h-4" /></button>
                                {admin.id !== 'master-admin' && (
                                  <button onClick={() => { if(confirm('Revoke Node?')) { mockBackend.deleteAdminCredential(admin.id); setAdminCredentials(mockBackend.getAdminCredentials()); }}} className="p-2 bg-red-500/10 hover:bg-red-500 rounded-lg text-red-500 hover:text-white transition-all"><Trash2 className="w-4 h-4" /></button>
                                )}
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {admin.permissions.map(p => (
                                <span key={p} className="text-[7px] px-1.5 py-0.5 bg-black/40 text-gray-500 border border-white/5 rounded font-black uppercase tracking-widest">{p}</span>
                              ))}
                            </div>
                         </div>
                       ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'LOGS' && (
                <div className="space-y-6 animate-in fade-in max-w-5xl mx-auto pb-24">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                        <h3 className="text-lg sm:text-3xl font-black text-white tracking-tighter flex items-center gap-3 uppercase italic">
                            <Terminal className="w-8 h-8 text-cyan-500" /> System Logs
                        </h3>
                        <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
                            <button onClick={() => setLogFilter('ALL')} className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${logFilter === 'ALL' ? 'bg-white/10 text-white' : 'text-gray-500'}`}>All</button>
                            <button onClick={() => setLogFilter('FORMS')} className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${logFilter === 'FORMS' ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-500'}`}>Form Inputs</button>
                            <button onClick={() => setLogFilter('SYSTEM')} className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${logFilter === 'SYSTEM' ? 'bg-white/10 text-white' : 'text-gray-500'}`}>Activity</button>
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        {filteredLogs.length === 0 ? (
                            <div className="text-center py-20 opacity-20 text-gray-600 uppercase tracking-widest text-xs">No entries archived</div>
                        ) : filteredLogs.map(log => (
                            <div key={log.id} className="bg-black/40 border border-white/5 rounded-xl overflow-hidden transition-all hover:border-white/10">
                                <div 
                                    className="p-4 flex items-center justify-between cursor-pointer group"
                                    onClick={() => setExpandedLogId(expandedLogId === log.id ? null : log.id)}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`w-2 h-2 rounded-full ${log.type === 'FORM_SUBMISSION' ? 'bg-cyan-500 shadow-[0_0_8px_rgba(34,211,238,0.5)]' : 'bg-gray-700'}`}></div>
                                        <div>
                                            <p className="text-[10px] font-black text-white uppercase tracking-widest">{log.details}</p>
                                            <p className="text-[8px] text-gray-600 font-mono mt-0.5">{new Date(log.timestamp).toLocaleString()} | ID: {log.userId?.substring(0, 8)}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className={`text-[7px] px-2 py-0.5 rounded border font-black uppercase ${log.type === 'FORM_SUBMISSION' ? 'border-cyan-500/30 text-cyan-400' : 'border-white/10 text-gray-500'}`}>
                                            {log.type.replace('_', ' ')}
                                        </span>
                                        {expandedLogId === log.id ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500 group-hover:text-white" />}
                                    </div>
                                </div>
                                {expandedLogId === log.id && (
                                    <div className="p-4 bg-black/60 border-t border-white/5 animate-in slide-in-from-top-2 duration-200">
                                        <div className="bg-white/[0.02] p-4 rounded-lg border border-white/5">
                                            <p className="text-[7px] font-black text-gray-600 uppercase tracking-[0.2em] mb-3">Payload Data</p>
                                            <pre className="text-[10px] text-cyan-400 font-mono overflow-x-auto custom-scrollbar">
                                                {JSON.stringify(log.payload || { info: "No additional data captured" }, null, 2)}
                                            </pre>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'VOICE_MESSAGES' && (
                <div className="space-y-6 animate-in fade-in max-w-5xl mx-auto pb-24">
                    <h3 className="text-lg sm:text-3xl font-black text-white tracking-tighter flex items-center gap-3 uppercase italic"><MessageSquare className="w-8 h-8 text-cyan-500" /> Voice Messages</h3>
                    <div className="grid grid-cols-1 gap-4">
                        {neuralComms.length === 0 ? (
                            <div className="text-center py-20 opacity-20 text-gray-600 uppercase tracking-widest text-xs">No voice messages found</div>
                        ) : neuralComms.map(comm => (
                            <div key={comm.id} className="bg-black/60 border border-white/5 p-6 rounded-3xl flex flex-col md:flex-row gap-6 hover:border-cyan-500/20 transition-all">
                                <div className="flex-1 space-y-4">
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-cyan-500/10 rounded-xl flex items-center justify-center text-xs font-bold text-gray-400">VM</div>
                                            <div>
                                                <p className="font-black text-white text-sm uppercase italic">{comm.name}</p>
                                                <p className="text-[8px] text-gray-500 uppercase">{comm.phone}</p>
                                            </div>
                                        </div>
                                        <span className={`text-[7px] px-2 py-1 rounded-full font-black uppercase tracking-widest ${comm.status === 'UNREAD' ? 'bg-cyan-500/20 text-cyan-400' : 'bg-white/10 text-gray-500'}`}>
                                            {comm.status}
                                        </span>
                                    </div>
                                    <div className="bg-white/[0.03] p-4 rounded-2xl border border-white/5 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                           <div className="p-3 bg-cyan-500/20 rounded-full text-cyan-400">
                                              {playingId === comm.id ? <AudioVisualizer /> : <Waves className="w-4 h-4" />}
                                           </div>
                                           <div>
                                              <p className="text-[10px] font-black text-white uppercase">Voice Capture</p>
                                              <p className="text-[8px] text-gray-500">{playingId === comm.id ? 'Playing' : `${comm.duration} seconds`}</p>
                                           </div>
                                        </div>
                                        <button 
                                          onClick={() => toggleAudio(comm.id, comm.audioBlobUrl)}
                                          title={playingId === comm.id ? "Pause" : "Play Message"}
                                          className={`p-4 rounded-2xl transition-all active:scale-90 shadow-xl ${playingId === comm.id ? 'bg-cyan-400 text-black' : 'bg-cyan-500 hover:bg-cyan-400 text-black'}`}
                                        >
                                           {playingId === comm.id ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
                                        </button>
                                    </div>
                                </div>
                                <div className="md:w-48 text-[9px] text-gray-500 flex flex-col justify-center space-y-2 border-t md:border-t-0 md:border-l border-white/5 pt-4 md:pt-0 md:pl-6">
                                    <div className="flex items-center gap-2"><Globe className="w-3 h-3" /> {comm.location.city}</div>
                                    <div className="flex items-center gap-2"><Clock className="w-3 h-3 text-cyan-500" /> {new Date(comm.timestamp).toLocaleString()}</div>
                                    <div className="flex items-center gap-2 font-mono text-gray-700">ID: {comm.id.substring(0, 8)}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'ARCHIVE' && (
                <div className="space-y-6 animate-in fade-in max-w-5xl mx-auto pb-24">
                    <h3 className="text-lg sm:text-3xl font-black text-white tracking-tighter flex items-center gap-3 uppercase italic"><Inbox className="w-8 h-8 text-cyan-500" /> Visitor History</h3>
                    <p className="text-[10px] text-gray-600 uppercase tracking-[0.3em] -mt-2">Permanent records of all system encounters</p>
                    <div className="grid grid-cols-1 gap-4">
                        {users.length === 0 ? (
                            <div className="text-center py-20 opacity-20 text-gray-600 uppercase tracking-widest text-xs">No visitor records found</div>
                        ) : users.map(user => (
                            <div key={user.id} className="bg-black/60 border border-white/5 p-5 sm:p-8 rounded-[1.2rem] sm:rounded-[2.5rem] flex flex-col md:flex-row gap-6 hover:border-white/10 transition-colors">
                                <div className="flex-1 space-y-3 min-w-0">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-[10px] font-bold text-gray-500 shrink-0">USER</div>
                                        <div className="min-w-0">
                                            <p className="font-black text-white text-sm uppercase italic truncate">{user.name}</p>
                                            <p className="text-[8px] text-gray-500 uppercase truncate">{user.email}</p>
                                        </div>
                                    </div>
                                    <div className="bg-white/[0.03] p-4 rounded-xl border border-white/5">
                                        <p className="text-[7px] font-black text-cyan-500 uppercase tracking-widest mb-1">Information / Grade</p>
                                        <p className="text-[10px] sm:text-xs text-gray-300 italic break-words">{user.profession || user.type || 'Standard Visitor'}</p>
                                    </div>
                                </div>
                                <div className="md:w-48 text-[9px] text-gray-500 flex flex-col justify-center space-y-2 border-t md:border-t-0 md:border-l border-white/5 pt-4 md:pt-0 md:pl-6">
                                    <div className="flex items-center gap-2"><Globe className="w-3 h-3" /> {user.location?.city || 'Unknown'}</div>
                                    <div className="flex items-center gap-2"><DeviceIcon type={user.device} /> {user.device}</div>
                                    <div className="flex items-center gap-2"><Clock className="w-3 h-3 text-cyan-500" /> Date: {new Date(user.registeredAt).toLocaleDateString()}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'VISITORS' && (
                <div className="space-y-6 animate-in fade-in max-w-6xl mx-auto pb-24">
                    <div className="relative mb-6">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-700" />
                        <input type="text" placeholder="Search Active Visitors..." value={userSearch} onChange={e => setUserSearch(e.target.value)} className="w-full bg-black/60 border border-white/10 rounded-xl sm:rounded-2xl px-12 py-3.5 sm:py-4 outline-none focus:border-cyan-500/50 text-xs sm:text-sm" />
                    </div>
                    
                    <div className="grid grid-cols-1 gap-4">
                        {filteredUsers.map(user => (
                            <div key={user.id} className={`bg-black/60 border p-5 sm:p-8 rounded-[1.5rem] sm:rounded-[2.5rem] flex flex-col gap-6 ${user.id === currentSessionId ? 'border-cyan-500/30 bg-cyan-500/[0.03]' : 'border-white/5'} ${user.isBlocked ? 'opacity-40 grayscale border-red-500/30' : ''}`}>
                                <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-xs font-bold shrink-0">
                                            {user.id === currentSessionId ? 'ADMIN' : 'VSTR'}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h4 className="font-black text-sm sm:text-lg text-white truncate uppercase italic">{user.name}</h4>
                                                <span className="text-[7px] px-2 py-0.5 bg-white/10 text-gray-500 rounded-full font-black uppercase tracking-widest">{user.role}</span>
                                            </div>
                                            <p className="text-[8px] text-gray-500 mt-0.5 font-mono truncate">Visitor ID: {user.id}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 sm:gap-3 w-full lg:w-auto">
                                        <button onClick={() => viewUserHistory(user)} className="flex-1 lg:flex-none p-3.5 bg-white/5 hover:bg-white/10 rounded-xl text-[9px] font-black uppercase tracking-widest border border-white/10 flex items-center justify-center gap-2 active:scale-95">
                                           <History className="w-3.5 h-3.5" /> History
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            
         </div>
      </div>
      
      {selectedUserLogs && (
        <div className="fixed inset-0 z-[300] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[2rem] w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
             <div className="p-6 border-b border-white/5 flex justify-between items-center bg-black/40">
                <div>
                   <h3 className="text-white font-black uppercase italic text-sm sm:text-lg">Activity Log: {selectedUserLogs.name}</h3>
                   <p className="text-[8px] sm:text-[10px] text-gray-500 uppercase font-mono">Visitor ID: {selectedUserLogs.id}</p>
                </div>
                <button onClick={() => setSelectedUserLogs(null)} className="p-2.5 bg-white/5 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-all">
                   <X className="w-5 h-5" />
                </button>
             </div>
             <div className="flex-1 overflow-y-auto p-6 space-y-3 custom-scrollbar">
                {selectedUserLogs.logs.length === 0 ? (
                  <div className="text-center py-20 opacity-20 text-gray-600 uppercase tracking-widest text-xs">No activity logged for this visitor.</div>
                ) : (
                  selectedUserLogs.logs.map(log => (
                    <div key={log.id} className="bg-white/[0.03] p-4 rounded-xl border border-white/5 flex justify-between items-start gap-4 hover:border-cyan-500/20 transition-all">
                       <div className="min-w-0">
                          <p className="text-[8px] font-black text-cyan-500 uppercase tracking-widest mb-1">{log.type}</p>
                          <p className="text-[11px] text-gray-300 italic break-words">"{log.details}"</p>
                       </div>
                       <p className="text-[8px] text-gray-600 whitespace-nowrap mt-1">{new Date(log.timestamp).toLocaleString()}</p>
                    </div>
                  ))
                )}
             </div>
             <div className="p-4 border-t border-white/5 bg-black/40 text-center">
                <button onClick={() => setSelectedUserLogs(null)} className="px-8 py-2 bg-white text-black text-[10px] font-black uppercase tracking-widest rounded-full hover:bg-cyan-500 transition-all">Close History</button>
             </div>
          </div>
        </div>
      )}

      {selectedAdminActivity && (
        <div className="fixed inset-0 z-[310] bg-black/95 backdrop-blur-3xl flex items-center justify-center p-4">
           <div className="bg-[#050505] border border-white/10 rounded-[3rem] w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-300">
              <div className="p-10 border-b border-white/5 flex justify-between items-center bg-black/40">
                 <div>
                    <h3 className="text-white font-black uppercase italic text-lg sm:text-2xl tracking-tighter">Node Activity: {selectedAdminActivity.username}</h3>
                    <p className="text-[8px] sm:text-[10px] text-gray-500 uppercase font-black tracking-widest mt-1">Audit Stream // Authorized Sections Only</p>
                 </div>
                 <button onClick={() => setSelectedAdminActivity(null)} className="p-4 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 text-white transition-all active:scale-90">
                    <X className="w-6 h-6" />
                 </button>
              </div>
              <div className="flex-1 overflow-y-auto p-10 space-y-4 custom-scrollbar">
                {mockBackend.getUserNavigationLogs(selectedAdminActivity.id).length === 0 ? (
                  <div className="text-center py-24 opacity-20 text-gray-600 uppercase tracking-widest text-xs italic">No neural patterns recorded for this node.</div>
                ) : (
                  mockBackend.getUserNavigationLogs(selectedAdminActivity.id).map(log => (
                    <div key={log.id} className="bg-white/[0.03] p-5 rounded-2xl border border-white/5 flex justify-between items-center gap-6 hover:border-cyan-500/30 transition-all group">
                       <div className="min-w-0">
                          <p className="text-[7px] font-black text-cyan-500 uppercase tracking-widest mb-1">{log.type}</p>
                          <p className="text-xs text-gray-300 italic truncate group-hover:text-white transition-colors">"{log.details}"</p>
                       </div>
                       <p className="text-[9px] text-gray-700 font-mono whitespace-nowrap">{new Date(log.timestamp).toLocaleTimeString()}</p>
                    </div>
                  ))
                )}
              </div>
              <div className="p-8 border-t border-white/5 bg-black/40 text-center">
                 <button onClick={() => setSelectedAdminActivity(null)} className="px-12 py-4 bg-cyan-600 text-white text-[10px] font-black uppercase tracking-[0.3em] rounded-full hover:bg-cyan-500 transition-all shadow-xl">Close Node Audit</button>
              </div>
           </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); border-radius: 10px; }
        
        @keyframes sound-wave { 0%, 100% { height: 3px; } 50% { height: 10px; } }
        .animate-sound-wave { animation: sound-wave 0.8s ease-in-out infinite; }
      `}</style>
    </div>
  );
};

const AudioVisualizer = () => (
  <div className="flex items-end gap-[2px] h-3 w-4">
    <div className="w-[2px] bg-cyan-400 animate-sound-wave h-1"></div>
    <div className="w-[2px] bg-cyan-400 animate-sound-wave [animation-delay:0.1s] h-2"></div>
    <div className="w-[2px] bg-cyan-400 animate-sound-wave [animation-delay:0.2s] h-1.5"></div>
  </div>
);

export default AdminDashboard;
