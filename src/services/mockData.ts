import { Branch, CatalogItem, RawBranchStock } from './InventorySync';
import { RepairRequest, Technician } from './ServiceBroker';

// --- CUSTOMER MODEL (CRM Database) ---
export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  loyaltyTier: 'Classic' | 'Silver' | 'Gold' | 'Platinum';
  totalSpent: number;
  ordersCount: number;
  registeredBranchId: string;
  notes: string;
}

// --- INITIAL BRANCHES LIST ---
export const INITIAL_BRANCHES: Branch[] = [
  { id: 'br-raipur', name: 'Raipur HQ & Showroom', code: 'RAI', isActive: true },
  { id: 'br-durg', name: 'Durg Retail Outlet', code: 'DUR', isActive: true },
  { id: 'br-bhilai', name: 'Bhilai Warehouse & Center', code: 'BHI', isActive: true },
  { id: 'br-online', name: 'Online E-Commerce Store', code: 'ONL', isActive: true },
];

// --- INITIAL MASTER CATALOG ---
export const INITIAL_CATALOG: CatalogItem[] = [
  { sku: 'MUR-MAKR-GAN-24', name: 'Makrana Marble Ganesha Idol (24")', category: 'Marble Idols', basePrice: 55000, cogs: 22000 },
  { sku: 'MUR-MAKR-RAD-36', name: 'Makrana Marble Radha Krishna Pair (36")', category: 'Marble Idols', basePrice: 125000, cogs: 55000 },
  { sku: 'MUR-MAKR-HAN-18', name: 'White Marble Hanuman Ji Statue (18")', category: 'Marble Idols', basePrice: 38000, cogs: 15000 },
  { sku: 'MUR-MAKR-SAR-24', name: 'Saraswati Marble Sculpture (24")', category: 'Marble Idols', basePrice: 62000, cogs: 26000 },
  { sku: 'MUR-BRS-SHI-18', name: 'Solid Brass Nataraja Shiva Statue (18")', category: 'Brass Statues', basePrice: 28000, cogs: 11000 },
  { sku: 'MUR-BRS-KRI-12', name: 'Flute Krishna Brass Murti (12")', category: 'Brass Statues', basePrice: 12500, cogs: 4500 },
  { sku: 'MUR-BRS-LAX-15', name: 'Goddess Lakshmi Brass Idol (15")', category: 'Brass Statues', basePrice: 18000, cogs: 7200 },
  { sku: 'MUR-WD-TEM-S3', name: 'Teakwood Handcrafted Home Temple (Size-3)', category: 'Wooden Temples', basePrice: 42000, cogs: 18000 },
  { sku: 'MUR-WD-TEM-S1', name: 'Compact Rosewood Puja Mandir (Size-1)', category: 'Wooden Temples', basePrice: 19500, cogs: 8000 },
  { sku: 'PUJ-THALI-01', name: 'Decorative Brass Puja Thali Set', category: 'Puja Accessories', basePrice: 3500, cogs: 1200 },
  { sku: 'PUJ-DIY-COP-10', name: 'Pure Copper Akhand Diya (Pack of 10)', category: 'Puja Accessories', basePrice: 1800, cogs: 600 },
];

// --- INITIAL BRANCH STOCK MATRIX ---
export const INITIAL_BRANCH_STOCKS: RawBranchStock[] = [
  // Raipur HQ
  { branchId: 'br-raipur', sku: 'MUR-MAKR-GAN-24', quantity: 8, minThreshold: 3, lastUpdated: new Date().toISOString() },
  { branchId: 'br-raipur', sku: 'MUR-MAKR-RAD-36', quantity: 3, minThreshold: 2, lastUpdated: new Date().toISOString() },
  { branchId: 'br-raipur', sku: 'MUR-MAKR-HAN-18', quantity: 5, minThreshold: 2, lastUpdated: new Date().toISOString() },
  { branchId: 'br-raipur', sku: 'MUR-MAKR-SAR-24', quantity: 4, minThreshold: 2, lastUpdated: new Date().toISOString() },
  { branchId: 'br-raipur', sku: 'MUR-BRS-SHI-18', quantity: 12, minThreshold: 4, lastUpdated: new Date().toISOString() },
  { branchId: 'br-raipur', sku: 'MUR-BRS-KRI-12', quantity: 15, minThreshold: 5, lastUpdated: new Date().toISOString() },
  { branchId: 'br-raipur', sku: 'MUR-BRS-LAX-15', quantity: 9, minThreshold: 3, lastUpdated: new Date().toISOString() },
  { branchId: 'br-raipur', sku: 'MUR-WD-TEM-S3', quantity: 2, minThreshold: 2, lastUpdated: new Date().toISOString() },
  { branchId: 'br-raipur', sku: 'MUR-WD-TEM-S1', quantity: 5, minThreshold: 2, lastUpdated: new Date().toISOString() },
  { branchId: 'br-raipur', sku: 'PUJ-THALI-01', quantity: 45, minThreshold: 10, lastUpdated: new Date().toISOString() },
  { branchId: 'br-raipur', sku: 'PUJ-DIY-COP-10', quantity: 60, minThreshold: 15, lastUpdated: new Date().toISOString() },

  // Durg Retail
  { branchId: 'br-durg', sku: 'MUR-MAKR-GAN-24', quantity: 2, minThreshold: 3, lastUpdated: new Date().toISOString() }, // LOW
  { branchId: 'br-durg', sku: 'MUR-MAKR-RAD-36', quantity: 1, minThreshold: 1, lastUpdated: new Date().toISOString() },
  { branchId: 'br-durg', sku: 'MUR-MAKR-HAN-18', quantity: 2, minThreshold: 2, lastUpdated: new Date().toISOString() },
  { branchId: 'br-durg', sku: 'MUR-MAKR-SAR-24', quantity: 1, minThreshold: 2, lastUpdated: new Date().toISOString() }, // LOW
  { branchId: 'br-durg', sku: 'MUR-BRS-SHI-18', quantity: 6, minThreshold: 3, lastUpdated: new Date().toISOString() },
  { branchId: 'br-durg', sku: 'MUR-BRS-KRI-12', quantity: 8, minThreshold: 4, lastUpdated: new Date().toISOString() },
  { branchId: 'br-durg', sku: 'MUR-BRS-LAX-15', quantity: 4, minThreshold: 2, lastUpdated: new Date().toISOString() },
  { branchId: 'br-durg', sku: 'MUR-WD-TEM-S3', quantity: 1, minThreshold: 2, lastUpdated: new Date().toISOString() }, // LOW
  { branchId: 'br-durg', sku: 'MUR-WD-TEM-S1', quantity: 3, minThreshold: 2, lastUpdated: new Date().toISOString() },
  { branchId: 'br-durg', sku: 'PUJ-THALI-01', quantity: 18, minThreshold: 10, lastUpdated: new Date().toISOString() },
  { branchId: 'br-durg', sku: 'PUJ-DIY-COP-10', quantity: 22, minThreshold: 12, lastUpdated: new Date().toISOString() },

  // Bhilai Warehouse & Distribution Center
  { branchId: 'br-bhilai', sku: 'MUR-MAKR-GAN-24', quantity: 25, minThreshold: 5, lastUpdated: new Date().toISOString() },
  { branchId: 'br-bhilai', sku: 'MUR-MAKR-RAD-36', quantity: 10, minThreshold: 3, lastUpdated: new Date().toISOString() },
  { branchId: 'br-bhilai', sku: 'MUR-MAKR-HAN-18', quantity: 18, minThreshold: 4, lastUpdated: new Date().toISOString() },
  { branchId: 'br-bhilai', sku: 'MUR-MAKR-SAR-24', quantity: 12, minThreshold: 3, lastUpdated: new Date().toISOString() },
  { branchId: 'br-bhilai', sku: 'MUR-BRS-SHI-18', quantity: 35, minThreshold: 8, lastUpdated: new Date().toISOString() },
  { branchId: 'br-bhilai', sku: 'MUR-BRS-KRI-12', quantity: 40, minThreshold: 8, lastUpdated: new Date().toISOString() },
  { branchId: 'br-bhilai', sku: 'MUR-BRS-LAX-15', quantity: 24, minThreshold: 6, lastUpdated: new Date().toISOString() },
  { branchId: 'br-bhilai', sku: 'MUR-WD-TEM-S3', quantity: 12, minThreshold: 3, lastUpdated: new Date().toISOString() },
  { branchId: 'br-bhilai', sku: 'MUR-WD-TEM-S1', quantity: 16, minThreshold: 4, lastUpdated: new Date().toISOString() },
  { branchId: 'br-bhilai', sku: 'PUJ-THALI-01', quantity: 150, minThreshold: 30, lastUpdated: new Date().toISOString() },
  { branchId: 'br-bhilai', sku: 'PUJ-DIY-COP-10', quantity: 180, minThreshold: 40, lastUpdated: new Date().toISOString() },

  // Online Store
  { branchId: 'br-online', sku: 'MUR-MAKR-GAN-24', quantity: 4, minThreshold: 2, lastUpdated: new Date().toISOString() },
  { branchId: 'br-online', sku: 'MUR-MAKR-RAD-36', quantity: 2, minThreshold: 1, lastUpdated: new Date().toISOString() },
  { branchId: 'br-online', sku: 'MUR-MAKR-HAN-18', quantity: 6, minThreshold: 2, lastUpdated: new Date().toISOString() },
  { branchId: 'br-online', sku: 'MUR-MAKR-SAR-24', quantity: 3, minThreshold: 1, lastUpdated: new Date().toISOString() },
  { branchId: 'br-online', sku: 'MUR-BRS-SHI-18', quantity: 8, minThreshold: 2, lastUpdated: new Date().toISOString() },
  { branchId: 'br-online', sku: 'MUR-BRS-KRI-12', quantity: 14, minThreshold: 3, lastUpdated: new Date().toISOString() },
  { branchId: 'br-online', sku: 'MUR-BRS-LAX-15', quantity: 7, minThreshold: 2, lastUpdated: new Date().toISOString() },
  { branchId: 'br-online', sku: 'MUR-WD-TEM-S3', quantity: 3, minThreshold: 1, lastUpdated: new Date().toISOString() },
  { branchId: 'br-online', sku: 'MUR-WD-TEM-S1', quantity: 5, minThreshold: 2, lastUpdated: new Date().toISOString() },
  { branchId: 'br-online', sku: 'PUJ-THALI-01', quantity: 35, minThreshold: 15, lastUpdated: new Date().toISOString() },
  { branchId: 'br-online', sku: 'PUJ-DIY-COP-10', quantity: 42, minThreshold: 15, lastUpdated: new Date().toISOString() },
];

// --- THIRD PARTY TECHNICIANS (Artisan Registry) ---
export const INITIAL_TECHNICIANS: Technician[] = [
  {
    id: 'tech-ramesh',
    fullName: 'Ramesh Kumar Vishwakarma',
    specialization: 'Master Stone Carver & Marble Restorer',
    phone: '+91 94244 55667',
    agency: 'Devi Shilpkala Workshop, Raipur',
    anonymizedAlias: 'Master Artisan #GG-RC44',
    anonymizedSpecialty: 'Certified Murti Sculptor'
  },
  {
    id: 'tech-vijay',
    fullName: 'Vijay Sharan Verma',
    specialization: 'Metal Polish, Soldering & Welding Expert',
    phone: '+91 98933 11223',
    agency: 'Verma Brass Castings, Durg',
    anonymizedAlias: 'Expert Metalsmith #GG-MV12',
    anonymizedSpecialty: 'Certified Brass Polish Specialist'
  },
  {
    id: 'tech-lalit',
    fullName: 'Lalit Soni',
    specialization: 'Fine Woodworking, Carving & Gold Leafing',
    phone: '+91 93005 88990',
    agency: 'Soni Temples Workshop, Bhilai',
    anonymizedAlias: 'Master Woodwright #GG-WT90',
    anonymizedSpecialty: 'Teakwood Restoration Specialist'
  },
  {
    id: 'tech-sheila',
    fullName: 'Sheila Sharma',
    specialization: 'Clay, Resin & Composite Restoration',
    phone: '+91 91799 44332',
    agency: 'Chitra Kala Niketan, Raipur',
    anonymizedAlias: 'Artisan Decorator #GG-DK77',
    anonymizedSpecialty: 'Composite Material Painter'
  }
];

// --- INITIAL REPAIR TICKET REQUESTS ---
export const INITIAL_REPAIRS: RepairRequest[] = [
  {
    id: 'rep-001',
    ticketNumber: 'REP-2026-8902',
    customerName: 'Sunita Dewangan',
    customerPhone: '+91 98271 99887',
    customerEmail: 'sunita.dewangan@gmail.com',
    itemCategory: 'Marble Murti',
    itemDescription: '24-inch White Makrana Marble Ganesha Idol - chip on flute and crown area',
    receivedBranchId: 'br-raipur',
    receivedBranchName: 'Raipur HQ & Showroom',
    currentStage: 'in_repair',
    stagesHistory: [
      { stage: 'received', timestamp: '2026-07-06T08:30:00Z', notes: 'Idol received at Raipur branch and registered.', updatedBy: 'Raipur Manager' },
      { stage: 'inspected', timestamp: '2026-07-06T10:15:00Z', notes: 'Damage assessed. Requires white Makrana marble resin bonding and re-polishing.', updatedBy: 'Ramesh Kumar Vishwakarma' },
      { stage: 'in_repair', timestamp: '2026-07-07T09:00:00Z', notes: 'Marble powder composite filling successfully applied to chipped parts. Curing in progress.', updatedBy: 'Ramesh Kumar Vishwakarma' }
    ],
    technicianAssignment: INITIAL_TECHNICIANS[0],
    financials: { agreedCustomerPrice: 6500, technicianPayout: 3500, materialsCost: 800, netMargin: 2200 },
    privatePortalToken: 'p_token_8902_gg_makrana',
    communicationLogs: [
      { id: 'log-1', timestamp: '2026-07-06T08:35:00Z', direction: 'outbound_sms', author: 'system', message: 'Dear Sunita, your Ganesha Murti repair has been registered. Track live status here: https://gyanganga.in/portal/repair/p_token_8902_gg_makrana' },
      { id: 'log-2', timestamp: '2026-07-06T13:45:00Z', direction: 'inbound_portal_chat', author: 'customer', message: 'Will the color matching be exact? Makrana marble can be tricky.' },
      { id: 'log-3', timestamp: '2026-07-06T14:02:00Z', direction: 'outbound_portal_chat', author: 'Master Artisan #GG-RC44', message: 'Yes, we are using specialized Makrana marble powder mixed with epoxy resin. It will blend seamlessly.' }
    ],
    createdAt: '2026-07-06T08:30:00Z'
  },
  {
    id: 'rep-002',
    ticketNumber: 'REP-2026-1049',
    customerName: 'Anil Mandhan',
    customerPhone: '+91 97701 44552',
    customerEmail: 'anil.mandhan@yahoo.com',
    itemCategory: 'Brass Statue',
    itemDescription: '18-inch Brass Nataraja Shiva - Oxidation spots and broken bell hanger',
    receivedBranchId: 'br-durg',
    receivedBranchName: 'Durg Retail Outlet',
    currentStage: 'received',
    stagesHistory: [
      { stage: 'received', timestamp: '2026-07-07T08:00:00Z', notes: 'Item submitted at Durg store for restoration.', updatedBy: 'Durg Manager' }
    ],
    technicianAssignment: null,
    financials: { agreedCustomerPrice: 4800, technicianPayout: 0, materialsCost: 400, netMargin: 4400 },
    privatePortalToken: 'p_token_1049_gg_brass',
    communicationLogs: [
      { id: 'log-4', timestamp: '2026-07-07T08:05:00Z', direction: 'outbound_sms', author: 'system', message: 'Dear Anil, your Shiva Statue restoration has been logged. Portal link: https://gyanganga.in/portal/repair/p_token_1049_gg_brass' }
    ],
    createdAt: '2026-07-07T08:00:00Z'
  },
  {
    id: 'rep-003',
    ticketNumber: 'REP-2026-3022',
    customerName: 'Gopal Sahu',
    customerPhone: '+91 99008 11223',
    customerEmail: 'gopal.sahu@outlook.com',
    itemCategory: 'Wooden Temple',
    itemDescription: 'Handcrafted Teakwood home temple - pillar carving cracked due to dry heat, needs re-polishing',
    receivedBranchId: 'br-bhilai',
    receivedBranchName: 'Bhilai Warehouse & Center',
    currentStage: 'quality_check',
    stagesHistory: [
      { stage: 'received', timestamp: '2026-07-04T10:00:00Z', notes: 'Temple logged for restoration.', updatedBy: 'Bhilai Manager' },
      { stage: 'inspected', timestamp: '2026-07-04T14:30:00Z', notes: 'Structurally sound but needs pillar segment swap and teak staining.', updatedBy: 'Lalit Soni' },
      { stage: 'in_repair', timestamp: '2026-07-05T09:00:00Z', notes: 'Pillar carving repaired and sanded.', updatedBy: 'Lalit Soni' },
      { stage: 'quality_check', timestamp: '2026-07-07T11:00:00Z', notes: 'Applied double coat lacquer. Looking for final gloss inspection.', updatedBy: 'Lalit Soni' }
    ],
    technicianAssignment: INITIAL_TECHNICIANS[2],
    financials: { agreedCustomerPrice: 12000, technicianPayout: 6500, materialsCost: 1500, netMargin: 4000 },
    privatePortalToken: 'p_token_3022_gg_wood',
    communicationLogs: [
      { id: 'log-5', timestamp: '2026-07-04T10:05:00Z', direction: 'outbound_sms', author: 'system', message: 'Dear Gopal, tracking link: https://gyanganga.in/portal/repair/p_token_3022_gg_wood' },
      { id: 'log-6', timestamp: '2026-07-07T11:15:00Z', direction: 'outbound_portal_chat', author: 'Master Woodwright #GG-WT90', message: 'Lacquer coat is completed. We are testing moisture resistance today.' }
    ],
    createdAt: '2026-07-04T10:00:00Z'
  }
];

// --- INITIAL ORDERS LEDGER ---
export const INITIAL_ORDERS = [
  { id: 'ord-101', branchCode: 'RAI', branchName: 'Raipur HQ', customerName: 'Priya Mishra', items: 'Makrana Marble Ganesha (1x), Puja Thali Set (2x)', totalAmount: 62000, cogs: 24400, status: 'completed', paymentMethod: 'UPI', createdAt: '2026-07-06T11:30:00Z' },
  { id: 'ord-102', branchCode: 'DUR', branchName: 'Durg Retail', customerName: 'Devendra Chandrakar', items: 'Nataraja Shiva Statue (1x)', totalAmount: 28000, cogs: 11000, status: 'completed', paymentMethod: 'Cash', createdAt: '2026-07-06T15:20:00Z' },
  { id: 'ord-103', branchCode: 'ONL', branchName: 'Online Store', customerName: 'Rohan Sharma', items: 'Teakwood Temple S3 (1x)', totalAmount: 42000, cogs: 18000, status: 'completed', paymentMethod: 'Razorpay', createdAt: '2026-07-07T02:15:00Z' },
  { id: 'ord-104', branchCode: 'RAI', branchName: 'Raipur HQ', customerName: 'Rajesh Agrawal', items: 'Makrana Marble Radha Krishna Pair (1x)', totalAmount: 125000, cogs: 55000, status: 'completed', paymentMethod: 'Cheque', createdAt: '2026-07-05T16:00:00Z' },
  { id: 'ord-105', branchCode: 'ONL', branchName: 'Online Store', customerName: 'Shweta Sen', items: 'Goddess Lakshmi Brass Idol (1x), Puja Thali Set (1x)', totalAmount: 21500, cogs: 8400, status: 'completed', paymentMethod: 'UPI', createdAt: '2026-07-06T09:40:00Z' },
  { id: 'ord-106', branchCode: 'DUR', branchName: 'Durg Retail', customerName: 'Omprakash Sahu', items: 'White Marble Hanuman Ji Statue (1x)', totalAmount: 38000, cogs: 15000, status: 'processing', paymentMethod: 'Cash', createdAt: '2026-07-07T10:10:00Z' },
  { id: 'ord-107', branchCode: 'BHI', branchName: 'Bhilai Center', customerName: 'Hemant Kurre', items: 'Flute Krishna Brass Murti (2x), Compact Rosewood Mandir (1x)', totalAmount: 44500, cogs: 17000, status: 'completed', paymentMethod: 'UPI', createdAt: '2026-07-04T12:00:00Z' },
  { id: 'ord-108', branchCode: 'ONL', branchName: 'Online Store', customerName: 'Amit Verma', items: 'Decorative Brass Puja Thali Set (5x)', totalAmount: 17500, cogs: 6000, status: 'processing', paymentMethod: 'UPI', createdAt: '2026-07-07T07:22:00Z' },
  { id: 'ord-109', branchCode: 'RAI', branchName: 'Raipur HQ', customerName: 'Vikas Sharma', items: 'Saraswati Marble Sculpture (1x)', totalAmount: 62000, cogs: 26000, status: 'completed', paymentMethod: 'UPI', createdAt: '2026-07-03T14:40:00Z' }
];

// --- INITIAL CUSTOMERS DATABASE ---
export const INITIAL_CUSTOMERS: Customer[] = [
  { id: 'cust-1', name: 'Priya Mishra', phone: '+91 98271 88776', email: 'priya.mishra@gmail.com', city: 'Raipur', loyaltyTier: 'Gold', totalSpent: 62000, ordersCount: 1, registeredBranchId: 'br-raipur', notes: 'Prefers high-polish marble idols. Collects Ganesha figures.' },
  { id: 'cust-2', name: 'Devendra Chandrakar', phone: '+91 94255 33445', email: 'devendra.c@rediffmail.com', city: 'Durg', loyaltyTier: 'Silver', totalSpent: 28000, ordersCount: 1, registeredBranchId: 'br-durg', notes: 'Interested in antique brass statues.' },
  { id: 'cust-3', name: 'Rohan Sharma', phone: '+91 88188 99001', email: 'rohan.sharma@gmail.com', city: 'Bilaspur', loyaltyTier: 'Silver', totalSpent: 42000, ordersCount: 1, registeredBranchId: 'br-online', notes: 'Online client. Prefers Rosewood/Teakwood craftsmanship.' },
  { id: 'cust-4', name: 'Rajesh Agrawal', phone: '+91 93000 12345', email: 'agrawal.rajesh@agrawalbuilders.in', city: 'Raipur', loyaltyTier: 'Platinum', totalSpent: 125000, ordersCount: 1, registeredBranchId: 'br-raipur', notes: 'VIP client. Purchased large Makrana Radha Krishna pair for home temple.' },
  { id: 'cust-5', name: 'Sunita Dewangan', phone: '+91 98271 99887', email: 'sunita.dewangan@gmail.com', city: 'Bhilai', loyaltyTier: 'Gold', totalSpent: 6500, ordersCount: 0, registeredBranchId: 'br-raipur', notes: 'Has active repair REP-2026-8902. Very particular about stone matching.' },
  { id: 'cust-6', name: 'Anil Mandhan', phone: '+91 97701 44552', email: 'anil.mandhan@yahoo.com', city: 'Durg', loyaltyTier: 'Classic', totalSpent: 4800, ordersCount: 0, registeredBranchId: 'br-durg', notes: 'Has active repair REP-2026-1049. Brass Nataraja.' }
];

// --- STORAGE KEY CONSTANTS ---
export const STORAGE_KEYS = {
  BRANCHES: 'gg_branches',
  CATALOG: 'gg_catalog',
  STOCKS: 'gg_stocks',
  TECHNICIANS: 'gg_technicians',
  REPAIRS: 'gg_repairs',
  ORDERS: 'gg_orders',
  CUSTOMERS: 'gg_customers'
};

// --- DATA ACCESS HELPERS ---
export function getStoredData<T>(key: string, defaultValue: T): T {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(defaultValue));
    return defaultValue;
  }
  try {
    return JSON.parse(data) as T;
  } catch {
    return defaultValue;
  }
}

export function saveStoredData<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
}
