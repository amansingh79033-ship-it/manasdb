
export interface Property {
  id: string;
  title: string;
  price: number;
  address: string;
  beds: number;
  baths: number;
  sqft: number;
  type: 'House' | 'Condo' | 'Apartment' | 'Villa';
  imageUrl: string;
  description: string;
  features: string[];
  gallery?: string[];
  floorPlanUrl?: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  developer?: string;
  completionYear?: string;
  reraId?: string;
  totalFloors?: number;
  // New Growth Features
  infrastructureTimeline?: {
    year: string;
    event: string;
    impact: string; // e.g., "+15% Appreciation"
    icon: 'metro' | 'road' | 'tech' | 'airport';
  }[];
  personas?: {
    techie: number; // Match score 0-100
    family: number;
    investor: number;
    student?: number;
    senior?: number;
  };
  fairValue?: {
    marketAverage: number; // Per sqft
    projectPremium: number; // Percentage
    fairPrice: number; // Total Fair Price
  };
  // Audit Recommendation
  recommendation?: 'BUY' | 'AVOID' | 'HOLD' | 'UNDER_REVIEW';
  riskReason?: string;
}

export interface Agent {
  id: string;
  name: string;
  role: string;
  gender: 'male' | 'female';
  phone?: string;
  email?: string;
}


export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email?: string;
  type: 'Buy' | 'Sell' | 'Visit' | 'General' | 'EOI' | 'Brochure' | 'ExternalAudit';
  details: string;
  timestamp: Date;
  status: 'New' | 'Contacted' | 'Closed';
}

// Admin Dashboard Types
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  ip: string;
  location: { city: string; country: string };
  device: string;
  registeredAt: Date;
  type: string;
  profession?: string;
  role: string;
  isBlocked?: boolean;
}

export interface SystemMetric {
  activeConnections: number;
  latency: number;
  uptime: string;
}

export interface InteractionEvent {
  id: string;
  userId: string;
  type: 'PAGE_VIEW' | 'FORM_SUBMISSION' | 'CLICK' | 'NAVIGATE';
  details: string;
  payload?: any;
  timestamp: Date;
}

export interface NeuralComm {
  id: string;
  name: string;
  phone: string;
  audioBlobUrl?: string;
  duration: number;
  status: 'UNREAD' | 'READ';
  location: { city: string };
  timestamp: Date;
}

export interface AdminCredential {
  id: string;
  username: string;
  passwordHash: string;
  permissions: string[];
  createdAt: Date;
}

export type LeadCapsule = Lead;

export type UserRole = 'Super Admin' | 'Manager' | 'Agent';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'Active' | 'Inactive';
  lastActive: Date;
}

export interface Visitor {
  id: string;
  ip: string;
  location: string;
  device: string;
  page: string;
  status: 'Active' | 'Idle' | 'Blocked';
  coordinates: [number, number]; // lat, lng
  role?: UserRole;
  isLocal?: boolean;
}

export enum AppView {
  HOME = 'HOME',
  LISTINGS = 'LISTINGS',
  DETAILS = 'DETAILS',
  COMPARE = 'COMPARE',
  BUY = 'BUY',
  SELL = 'SELL',
  AGENTS = 'AGENTS',
  VISION = 'VISION'
}
