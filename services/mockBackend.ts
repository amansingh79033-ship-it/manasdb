
import { UserProfile, SystemMetric, InteractionEvent, AdminCredential, Lead, NeuralComm } from '../types';

export const ALL_PERMISSIONS = ['OVERVIEW', 'VISITORS', 'ARCHIVE', 'VOICE_MESSAGES', 'LOGS', 'ACCESS', 'SETTINGS'];

class MockBackend {
  private users: UserProfile[] = [
    { id: 'usr-1', name: 'Aman Singh', email: 'aman@propertyfie.com', ip: '122.161.50.22', location: { city: 'Bengaluru', country: 'IN' }, device: 'Desktop Mac', registeredAt: new Date(), type: 'Investor', role: 'VSTR' },
    { id: 'usr-2', name: 'Sanskriti S.', email: 'sanskriti@curious.com', ip: '182.75.122.10', location: { city: 'Delhi', country: 'IN' }, device: 'iPhone 15', registeredAt: new Date(Date.now() - 3600000), type: 'Strategic Partner', role: 'VSTR' }
  ];

  private adminCredentials: AdminCredential[] = [
    { id: 'master-admin', username: 'admin', passwordHash: 'admin2025#', permissions: ALL_PERMISSIONS, createdAt: new Date() }
  ];

  private leads: Lead[] = [];
  private neuralComms: NeuralComm[] = [];
  private logs: InteractionEvent[] = [];

  getCurrentSessionId() {
    return 'master-admin';
  }

  getSystemMetrics(): SystemMetric {
    return {
      activeConnections: 12 + Math.floor(Math.random() * 8),
      latency: 18 + Math.floor(Math.random() * 45),
      uptime: '99.99%'
    };
  }

  getTrafficLogs(timeFilter: number): InteractionEvent[] {
    return this.logs;
  }

  getAllUsers(): UserProfile[] {
    return this.users;
  }

  getLeads(): Lead[] {
    return this.leads;
  }

  getNeuralComms(): NeuralComm[] {
    return this.neuralComms;
  }

  getAdminCredentials(): AdminCredential[] {
    return this.adminCredentials;
  }

  authenticateAdmin(username: string, passwordHash: string): AdminCredential | null {
    const admin = this.adminCredentials.find(a => a.username === username && a.passwordHash === passwordHash);
    return admin || null;
  }

  getUserNavigationLogs(userId: string): InteractionEvent[] {
    return this.logs.filter(l => l.userId === userId);
  }

  updateAdminPassword(adminId: string, newPass: string) {
    const admin = this.adminCredentials.find(a => a.id === adminId);
    if (admin) admin.passwordHash = newPass;
  }

  createAdminCredential(data: Omit<AdminCredential, 'id' | 'createdAt'>) {
    const newAdmin: AdminCredential = {
      ...data,
      id: `admin-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date()
    };
    this.adminCredentials.push(newAdmin);
  }

  deleteAdminCredential(id: string) {
    this.adminCredentials = this.adminCredentials.filter(a => a.id !== id);
  }

  // Internal helpers to feed data
  addLead(lead: Lead) {
    this.leads.unshift(lead);
    this.logs.unshift({
      id: `log-${Date.now()}`,
      userId: 'anonymous',
      type: 'FORM_SUBMISSION',
      details: `Lead captured: ${lead.name}`,
      payload: lead,
      timestamp: new Date()
    });
  }
}

export const mockBackend = new MockBackend();
