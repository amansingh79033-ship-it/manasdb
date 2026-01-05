
import { Property } from './types';

export const TAGLINE = "Direct Access to Bengaluru's Top Properties";

export const INITIAL_CHAT_MESSAGE = "Hello! I'm your Propertyfie AI assistant. I can help you find the perfect property in Bengaluru. Ask me about locations, prices, developers, or any property-related questions!";

export const AGENTS_LIST = [
  {
    id: 'agent-1',
    name: 'Aman Kumar Singh',
    role: 'Senior Property Consultant',
    phone: '+919876543210',
    whatsapp: '+919876543210',
    email: 'aman@propertyfie.com',
    gender: 'male'
  },
  {
    id: 'agent-2',
    name: 'Priya Sharma',
    role: 'Investment Specialist',
    phone: '+919876543211',
    whatsapp: '+919876543211',
    email: 'priya@propertyfie.com',
    gender: 'female'
  }
];

export const TOP_LOCATIONS = [
  {
    name: 'Hebbal',
    description: 'The Prime Gateway to North Bengaluru',
    image: 'https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&q=80&w=800'
  },
  {
    name: 'Aerospace Park',
    description: 'High-Growth Tech and Aviation Hub',
    image: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&q=80&w=800'
  },
  {
    name: 'Devanahalli',
    description: 'The Future Business Capital',
    image: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&q=80&w=800'
  }
];

export const ROADMAP = [
  { quarter: 'Q1 2026', title: 'Better Search', detail: 'Advanced search tools for finding your perfect home faster.', color: '#8b5cf6' },
  { quarter: 'Q2 2026', title: 'Virtual Tours', detail: 'High-quality 3D tours of all premium properties.', color: '#6366f1' },
  { quarter: 'Q3 2026', title: 'Verified Payments', detail: 'Secure and transparent property transaction pathways.', color: '#3b82f6' },
  { quarter: 'Q4 2026', title: 'Global Cities', detail: 'Expanding our verified property lists to Dubai and London.', color: '#ec4899' }
];

export const MOCK_PROPERTIES: Property[] = [
  {
    id: 'embassy-greenshore',
    title: 'Embassy Greenshore',
    price: 18500000,
    address: 'Hebbal, North Bengaluru',
    beds: 3,
    baths: 3,
    sqft: 2100,
    type: 'Apartment',
    imageUrl: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=1200',
    description: 'NEW LAUNCH (Launched Nov 2025). Luxury lake-facing apartments by Embassy Group. Featuring private splash pools and unmatched views of Hebbal lake.',
    features: ['Lake Views', 'Private Pools', 'Low Density', 'Grand Lobby'],
    coordinates: { lat: 13.0480, lng: 77.5920 },
    developer: 'Embassy Group',
    completionYear: '2029',
    reraId: 'PRM/KA/RERA/1251/309/PR/2025',
    totalFloors: 24,
    recommendation: 'BUY',
    personas: { techie: 92, family: 96, investor: 98 },
    fairValue: { marketAverage: 12500, projectPremium: 12, fairPrice: 21000000 }
  },
  {
    id: 'brigade-valencia',
    title: 'Brigade Valencia',
    price: 11500000,
    address: 'Chandapura-Anekal Road, Bengaluru',
    beds: 3,
    baths: 3,
    sqft: 1545,
    type: 'Apartment',
    imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&q=80&w=1200',
    description: 'Spanish-themed luxury living. Part of a massive 25-acre development featuring Cielo and Bonita towers. Exceptional connectivity to Electronic City.',
    features: ['Spanish Architecture', 'Large Clubhouse', 'Extensive Greenery', 'Prime E-City Uplink'],
    coordinates: { lat: 12.8020, lng: 77.7010 },
    developer: 'Brigade Group',
    completionYear: '2027',
    reraId: 'PRM/KA/RERA/1251/308/PR/240123/005663',
    totalFloors: 22,
    recommendation: 'BUY',
    personas: { techie: 95, family: 92, investor: 94 },
    fairValue: { marketAverage: 7500, projectPremium: 10, fairPrice: 12500000 }
  },
  {
    id: 'nikoo-7',
    title: 'Bhartiya City Nikoo 7',
    price: 9200000,
    address: 'Thanisandra Main Road, Bengaluru',
    beds: 2,
    baths: 2,
    sqft: 1265,
    type: 'Apartment',
    imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&q=80&w=1200',
    description: 'NEW PHASE (Launched Oct 2025). The latest phase of Nikoo Homes. Part of the 125-acre Bhartiya City township with modern designs and mall access.',
    features: ['Modern Design', 'Integrated Township', 'Exclusive Club', 'Mall Access'],
    coordinates: { lat: 13.0780, lng: 77.6420 },
    developer: 'Bhartiya City',
    recommendation: 'BUY',
    personas: { techie: 98, family: 94, investor: 96 },
    fairValue: { marketAverage: 8200, projectPremium: 8, fairPrice: 9800000 }
  },
  {
    id: 'brigade-insignia',
    title: 'Brigade Insignia',
    price: 26000000,
    address: 'Yelahanka, North Bengaluru',
    beds: 4,
    baths: 4,
    sqft: 2850,
    type: 'Apartment',
    imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1200',
    description: 'Ultra-exclusive residential enclave in Yelahanka. Premium 4BHK apartments with world-class amenities and panoramic city views.',
    features: ['Premium Location', 'World-class Amenities', 'City Views', 'Spacious Layout'],
    coordinates: { lat: 13.2080, lng: 77.6010 },
    developer: 'Brigade Group',
    completionYear: '2028',
    reraId: 'PRM/KA/RERA/1251/307/PR/2024/004521',
    totalFloors: 26,
    recommendation: 'HOLD' as 'BUY' | 'AVOID',
    personas: { techie: 88, family: 90, investor: 85 },
    fairValue: { marketAverage: 9200, projectPremium: 15, fairPrice: 27500000 }
  },
  {
    id: 'godrej-splendour',
    title: 'Godrej Splendour',
    price: 14500000,
    address: 'Whitefield, East Bengaluru',
    beds: 3,
    baths: 3,
    sqft: 1529,
    type: 'Apartment',
    imageUrl: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=1200',
    description: 'Premium living in IT corridor. Part of 17.76-acre development with 9 towers featuring modern amenities, near Whitefield Metro and major tech parks.',
    features: ['Metro Connectivity', 'IT Hub Location', 'Large Clubhouse', '85% Open Space'],
    coordinates: { lat: 12.9698, lng: 77.7500 },
    developer: 'Godrej Properties',
    completionYear: '2027',
    reraId: 'PRM/KA/RERA/1251/446/PR/2022/005123',
    totalFloors: 30,
    recommendation: 'BUY',
    personas: { techie: 98, family: 88, investor: 92 },
    fairValue: { marketAverage: 11740, projectPremium: 8, fairPrice: 15200000 }
  },
  {
    id: 'prestige-city',
    title: 'Prestige City',
    price: 11200000,
    address: 'Sarjapur Road, South Bengaluru',
    beds: 3,
    baths: 3,
    sqft: 1657,
    type: 'Apartment',
    imageUrl: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=1200',
    description: 'Massive 180-acre integrated township with 7000+ apartments. Golf course, retail hub, and premium schools within the township. Completion in 2026.',
    features: ['Golf Course', 'Integrated Township', 'Retail Hub', '40+ Amenities'],
    coordinates: { lat: 12.8560, lng: 77.7820 },
    developer: 'Prestige Group',
    completionYear: '2026',
    reraId: 'PRM/KA/RERA/1251/310/PR/2023/006789',
    totalFloors: 28,
    recommendation: 'BUY',
    personas: { techie: 94, family: 96, investor: 90 },
    fairValue: { marketAverage: 6800, projectPremium: 10, fairPrice: 12000000 }
  },
  {
    id: 'sobha-neopolis',
    title: 'Sobha Neopolis',
    price: 22000000,
    address: 'Panathur, East Bengaluru',
    beds: 3,
    baths: 3,
    sqft: 1850,
    type: 'Apartment',
    imageUrl: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&q=80&w=1200',
    description: 'Greek-themed luxury living on 25 acres. 19 towers with 78% open space, landscaped courtyards, and 65+ world-class amenities. Premium Sobha quality.',
    features: ['Greek Architecture', '78% Open Space', 'Vastu Compliant', '65+ Amenities'],
    coordinates: { lat: 12.9352, lng: 77.7012 },
    developer: 'Sobha Limited',
    completionYear: '2028',
    reraId: 'PRM/KA/RERA/1251/502/PR/2023/007456',
    totalFloors: 24,
    recommendation: 'BUY',
    personas: { techie: 90, family: 94, investor: 88 },
    fairValue: { marketAverage: 11900, projectPremium: 12, fairPrice: 23500000 }
  }
];