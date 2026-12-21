/**
 * Offline UI preview records for Calendar, Daily Progress, Inventory, Vendors, and HR modules.
 * Strictly for local visual inspection when the Express/MongoDB backend is not connected.
 * Production screens must fetch live authorized data from `/api/v1/*` (AGENTS.md §8).
 */

export interface PreviewFollowUp {
  id: string;
  leadId: string;
  leadName: string;
  type: 'Follow-up Call' | 'Site Visit' | 'WhatsApp Template' | 'Quotation Expiry';
  dueDate: string;
  dueTime: string;
  daySlot: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';
  owner: string;
  status: 'Overdue' | 'Due Today' | 'Scheduled' | 'Completed';
  note: string;
}

export const PREVIEW_FOLLOW_UPS: PreviewFollowUp[] = [
  {
    id: 'FU-301',
    leadId: 'LD-2048',
    leadName: 'Apex Logistics Pvt Ltd',
    type: 'Follow-up Call',
    dueDate: '21 Dec 2026',
    dueTime: '10:30 AM',
    daySlot: 'Mon',
    owner: 'Rohan Kapoor',
    status: 'Overdue',
    note: 'Confirm revised PEB span dimensions and flooring load spec.',
  },
  {
    id: 'FU-302',
    leadId: 'LD-2047',
    leadName: 'Vikramaditya Rao',
    type: 'Site Visit',
    dueDate: '21 Dec 2026',
    dueTime: '02:00 PM',
    daySlot: 'Mon',
    owner: 'Neha Sharma',
    status: 'Due Today',
    note: 'Plot soil & setback inspection at Whitefield Sector 4.',
  },
  {
    id: 'FU-303',
    leadId: 'LD-2046',
    leadName: 'Kiran Infra Ltd',
    type: 'Quotation Expiry',
    dueDate: '22 Dec 2026',
    dueTime: '11:00 AM',
    daySlot: 'Tue',
    owner: 'Rohan Kapoor',
    status: 'Scheduled',
    note: 'QT-2026-0884 validity reminder (3 days before expiry).',
  },
  {
    id: 'FU-304',
    leadId: 'LD-2044',
    leadName: 'Harishankar Enterprises',
    type: 'WhatsApp Template',
    dueDate: '23 Dec 2026',
    dueTime: '04:00 PM',
    daySlot: 'Wed',
    owner: 'Neha Sharma',
    status: 'Scheduled',
    note: 'Send approved greeting & showroom brochure (opt-in verified).',
  },
  {
    id: 'FU-305',
    leadId: 'LD-2045',
    leadName: 'Dr. Suresh Kulkarni',
    type: 'Site Visit',
    dueDate: '24 Dec 2026',
    dueTime: '09:30 AM',
    daySlot: 'Thu',
    owner: 'Ananya Iyer',
    status: 'Completed',
    note: 'Completed boundary marking walkthrough with client architect.',
  },
  {
    id: 'FU-306',
    leadId: 'LD-2049',
    leadName: 'Meenakshi Commercials',
    type: 'Follow-up Call',
    dueDate: '26 Dec 2026',
    dueTime: '03:15 PM',
    daySlot: 'Sat',
    owner: 'Rohan Kapoor',
    status: 'Due Today',
    note: 'Discuss milestone billing schedule before contract sign-off.',
  },
];

export interface PreviewDpr {
  id: string;
  projectCode: string;
  projectName: string;
  date: string;
  engineer: string;
  weather: string;
  labourTotal: number;
  status: 'Approved' | 'Pending Review' | 'Issue Flagged';
  summary: string;
  workItems: Array<{ trade: string; description: string; progress: string }>;
  labourBreakdown: Array<{ role: string; count: number; shift: string }>;
  materialsUsed: Array<{ item: string; qty: string }>;
  issues: string[];
  photoCount: number;
}

export const PREVIEW_DPRS: PreviewDpr[] = [
  {
    id: 'DPR-2026-118',
    projectCode: 'PRJ-041',
    projectName: 'Skyline Crest Residences — Tower A & B',
    date: '21 Dec 2026',
    engineer: 'Deepak Verma',
    weather: 'Clear • 28°C',
    labourTotal: 68,
    status: 'Pending Review',
    summary: 'Tower B slab 6 curing completed; brickwork and electrical conduit chasing active on floors 3 and 4.',
    workItems: [
      { trade: 'Civil', description: 'Tower B Slab 6 curing & de-shuttering inspection', progress: '100%' },
      { trade: 'Masonry', description: 'AAC block internal walling (Floor 4 East wing)', progress: '75%' },
      { trade: 'MEP', description: '25mm PVC electrical conduit chasing & junction boxes', progress: '62%' },
    ],
    labourBreakdown: [
      { role: 'Masons (Skilled)', count: 18, shift: 'Day' },
      { role: 'Bar Benders & Carpenters', count: 14, shift: 'Day' },
      { role: 'MEP Technicians', count: 12, shift: 'Day' },
      { role: 'Helpers (Unskilled)', count: 24, shift: 'Day' },
    ],
    materialsUsed: [
      { item: 'OPC 53 Grade Cement', qty: '110 Bags' },
      { item: 'AAC Blocks (600×200×150mm)', qty: '640 Nos' },
      { item: 'PVC Conduit 25mm', qty: '220 m' },
    ],
    issues: ['OPC 53 Cement stock down to 85 bags in Store A — MR-211 raised.'],
    photoCount: 6,
  },
  {
    id: 'DPR-2026-117',
    projectCode: 'PRJ-044',
    projectName: 'Verdant Tech Park Fit-out',
    date: '21 Dec 2026',
    engineer: 'Sanjay Kulkarni',
    weather: 'Partly Cloudy • 27°C',
    labourTotal: 42,
    status: 'Approved',
    summary: 'HVAC main duct installation completed on Wing B; gypsum framing progressing per schedule.',
    workItems: [
      { trade: 'HVAC / MEP', description: 'Insulated ducting installation (Wing B Level 2)', progress: '90%' },
      { trade: 'Finishing', description: 'Ceiling grid & gypsum partition framing', progress: '54%' },
    ],
    labourBreakdown: [
      { role: 'HVAC Ducting Crew', count: 16, shift: 'Day' },
      { role: 'Drywall Technicians', count: 14, shift: 'Day' },
      { role: 'Helpers (Unskilled)', count: 12, shift: 'Day' },
    ],
    materialsUsed: [
      { item: 'GI Duct Sheets', qty: '45 Nos' },
      { item: 'Gypsum Board 12.5mm', qty: '180 Sheets' },
    ],
    issues: [],
    photoCount: 4,
  },
  {
    id: 'DPR-2026-116',
    projectCode: 'PRJ-047',
    projectName: 'Aurelia Villas Phase II',
    date: '20 Dec 2026',
    engineer: 'Karthik Nair',
    weather: 'Light Rain • 24°C',
    labourTotal: 34,
    status: 'Issue Flagged',
    summary: 'External plastering paused briefly after afternoon shower; villa 4 vitrified tiling continued indoors.',
    workItems: [
      { trade: 'Finishing', description: 'Villa 4 living & bedroom floor tiling', progress: '82%' },
      { trade: 'Civil', description: 'External texture plaster (West facade)', progress: '40%' },
    ],
    labourBreakdown: [
      { role: 'Tile Masons', count: 10, shift: 'Day' },
      { role: 'Plaster Crew', count: 12, shift: 'Day' },
      { role: 'Helpers (Unskilled)', count: 12, shift: 'Day' },
    ],
    materialsUsed: [
      { item: 'Vitrified Tiles (600×600)', qty: '140 Boxes' },
      { item: 'River Sand', qty: '8 Tons' },
    ],
    issues: ['External scaffolding tarpaulin cover requested for rain protection.'],
    photoCount: 5,
  },
];

export const PREVIEW_STOCK_BALANCES = [
  { sku: 'MAT-CEM-53', name: 'OPC 53 Grade Cement', category: 'Cement', store: 'Skyline Crest Store', onHand: '85 Bags', reserved: '40 Bags', available: '45 Bags', minThreshold: '200 Bags', status: 'Critical' as const },
  { sku: 'MAT-TMT-16', name: 'Fe550D TMT Bars (16mm)', category: 'Steel', store: 'Verdant Tech Park Store', onHand: '18.4 MT', reserved: '4.2 MT', available: '14.2 MT', minThreshold: '8 MT', status: 'Adequate' as const },
  { sku: 'MAT-AAC-150', name: 'AAC Blocks (600×200×150mm)', category: 'Masonry', store: 'Skyline Crest Store', onHand: '420 Nos', reserved: '200 Nos', available: '220 Nos', minThreshold: '500 Nos', status: 'Low Stock' as const },
  { sku: 'MAT-SND-M', name: 'River Sand & M-Sand', category: 'Aggregates', store: 'Aurelia Villas Store', onHand: '140 Tons', reserved: '25 Tons', available: '115 Tons', minThreshold: '60 Tons', status: 'Adequate' as const },
  { sku: 'MAT-PVC-25', name: 'PVC Conduit 25mm', category: 'Electrical', store: 'Aurelia Villas Store', onHand: '800 m', reserved: '220 m', available: '580 m', minThreshold: '300 m', status: 'Adequate' as const },
  { sku: 'MAT-TILE-60', name: 'Vitrified Floor Tiles', category: 'Finishing', store: 'Aurelia Villas Store', onHand: '92 Boxes', reserved: '60 Boxes', available: '32 Boxes', minThreshold: '100 Boxes', status: 'Low Stock' as const },
];

export const PREVIEW_STOCK_MOVEMENTS = [
  { id: 'MOV-912', type: 'project_issue', item: 'OPC 53 Grade Cement', qty: '110 Bags', route: 'Skyline Store → PRJ-041 Tower B', unitCost: '₹395', date: '21 Dec 2026', by: 'Manoj Tiwari' },
  { id: 'MOV-911', type: 'stock_in', item: 'Fe550D TMT Bars (16mm)', qty: '6.5 MT', route: 'GRN-512 → Verdant Store', unitCost: '₹58,400', date: '21 Dec 2026', by: 'Manoj Tiwari' },
  { id: 'MOV-910', type: 'transfer_out', item: 'PVC Conduit 25mm', qty: '250 m', route: 'Aurelia Store → Skyline Store', unitCost: '₹42', date: '20 Dec 2026', by: 'Sandeep Kulkarni' },
  { id: 'MOV-909', type: 'wastage', item: 'AAC Blocks (600×200×150mm)', qty: '18 Nos', route: 'Skyline Store (Breakage)', unitCost: '₹62', date: '19 Dec 2026', by: 'Deepak Verma' },
  { id: 'MOV-908', type: 'return', item: 'River Sand & M-Sand', qty: '4 Tons', route: 'PRJ-047 → Aurelia Store', unitCost: '₹1,450', date: '18 Dec 2026', by: 'Karthik Nair' },
];

export const PREVIEW_MATERIAL_REQUESTS = [
  { id: 'MR-211', project: 'Skyline Crest (PRJ-041)', requestedBy: 'Deepak Verma', items: '450 Bags OPC 53 Cement', requiredBy: '23 Dec 2026', status: 'Pending Store' as const },
  { id: 'MR-210', project: 'Verdant Tech Park (PRJ-044)', requestedBy: 'Sanjay Kulkarni', items: '200 Sheets Gypsum Board', requiredBy: '24 Dec 2026', status: 'Approved' as const },
  { id: 'MR-209', project: 'Aurelia Villas (PRJ-047)', requestedBy: 'Karthik Nair', items: '120 Boxes Vitrified Tiles', requiredBy: '26 Dec 2026', status: 'PO Raised' as const },
  { id: 'MR-208', project: 'Aurelia Villas (PRJ-047)', requestedBy: 'Karthik Nair', items: '800m PVC Conduit 25mm', requiredBy: '22 Dec 2026', status: 'Issued' as const },
];

export interface PreviewVendor {
  code: string;
  name: string;
  type: 'Material Vendor' | 'Subcontractor' | 'Both';
  gstin: string;
  city: string;
  phone: string;
  email: string;
  bankMasked: string;
  paymentTerms: string;
  tdsDefault: string;
  retentionRate: string;
  payableDue: string;
  retentionHeld: string;
  bills: Array<{ id: string; project: string; date: string; amount: string; status: 'Paid' | 'Pending' | 'Overdue' }>;
}

export const PREVIEW_VENDORS: PreviewVendor[] = [
  {
    code: 'VND-201',
    name: 'JSW Steel Distributors',
    type: 'Material Vendor',
    gstin: '27AABCJ1120D1Z8',
    city: 'Mumbai, MH',
    phone: '+91 98201 33410',
    email: 'orders@jswdist.in',
    bankMasked: 'HDFC •••• •••• 4821',
    paymentTerms: 'Net 30 Days',
    tdsDefault: 'Configure per accountant',
    retentionRate: '0%',
    payableDue: '₹4,20,000',
    retentionHeld: '₹0',
    bills: [
      { id: 'VB-804', project: 'Skyline Crest', date: '03 Dec 2026', amount: '₹8,40,000', status: 'Paid' },
      { id: 'VB-811', project: 'Verdant Tech Park', date: '18 Dec 2026', amount: '₹4,20,000', status: 'Pending' },
    ],
  },
  {
    code: 'VND-208',
    name: 'Shree Sai Civil Contractors',
    type: 'Subcontractor',
    gstin: '29AADCS7721K1Z3',
    city: 'Bengaluru, KA',
    phone: '+91 98455 77102',
    email: 'billing@shreesaicivil.in',
    bankMasked: 'ICICI •••• •••• 9034',
    paymentTerms: 'RA Bill / Net 15',
    tdsDefault: 'Configure per accountant',
    retentionRate: '5%',
    payableDue: '₹5,60,000',
    retentionHeld: '₹1,45,000',
    bills: [
      { id: 'VB-799', project: 'Skyline Crest', date: '29 Nov 2026', amount: '₹5,60,000', status: 'Overdue' },
      { id: 'VB-782', project: 'Aurelia Villas', date: '10 Nov 2026', amount: '₹7,25,000', status: 'Paid' },
    ],
  },
  {
    code: 'VND-214',
    name: 'UltraTech Cement Depot',
    type: 'Material Vendor',
    gstin: '27AAACU4521M1Z1',
    city: 'Pune, MH',
    phone: '+91 97650 88219',
    email: 'supply@ultratechdepot.in',
    bankMasked: 'SBI •••• •••• 2219',
    paymentTerms: 'Net 21 Days',
    tdsDefault: 'Configure per accountant',
    retentionRate: '0%',
    payableDue: '₹3,15,000',
    retentionHeld: '₹0',
    bills: [
      { id: 'VB-812', project: 'Verdant Tech Park', date: '19 Dec 2026', amount: '₹3,15,000', status: 'Pending' },
    ],
  },
  {
    code: 'VND-221',
    name: 'Havells MEP & Electricals',
    type: 'Both',
    gstin: '07AAACH1099P1Z4',
    city: 'Delhi, DL',
    phone: '+91 98110 44192',
    email: 'projects@havellsmep.in',
    bankMasked: 'AXIS •••• •••• 6702',
    paymentTerms: '50% Advance / Net 15',
    tdsDefault: 'Configure per accountant',
    retentionRate: '5%',
    payableDue: '₹1,60,000',
    retentionHeld: '₹42,000',
    bills: [
      { id: 'VB-806', project: 'Aurelia Villas', date: '08 Dec 2026', amount: '₹2,85,000', status: 'Paid' },
    ],
  },
];

export const PREVIEW_EMPLOYEES = [
  { code: 'EMP-101', name: 'Arjun Mehta', dept: 'Executive', designation: 'Managing Director', joined: '01 Apr 2021', status: 'Active', ctcMasked: '₹••,••,•••/yr', ctcPreview: '₹36,00,000/yr', bankMasked: 'HDFC •••• 1024' },
  { code: 'EMP-104', name: 'Karthik Nair', dept: 'Projects', designation: 'Project Manager', joined: '14 Jul 2022', status: 'Active', ctcMasked: '₹••,••,•••/yr', ctcPreview: '₹16,80,000/yr', bankMasked: 'ICICI •••• 4491' },
  { code: 'EMP-109', name: 'Ananya Iyer', dept: 'Finance', designation: 'Finance Manager', joined: '03 Jan 2023', status: 'Active', ctcMasked: '₹••,••,•••/yr', ctcPreview: '₹15,20,000/yr', bankMasked: 'HDFC •••• 7782' },
  { code: 'EMP-115', name: 'Neha Sharma', dept: 'Sales', designation: 'Senior Sales Exec', joined: '20 Aug 2023', status: 'Active', ctcMasked: '₹••,••,•••/yr', ctcPreview: '₹8,40,000/yr', bankMasked: 'SBI •••• 3108' },
  { code: 'EMP-122', name: 'Deepak Verma', dept: 'Projects', designation: 'Site Civil Engineer', joined: '11 Feb 2024', status: 'Active', ctcMasked: '₹••,••,•••/yr', ctcPreview: '₹7,20,000/yr', bankMasked: 'AXIS •••• 5519' },
  { code: 'EMP-129', name: 'Manoj Tiwari', dept: 'Procurement', designation: 'Storekeeper', joined: '05 Jun 2024', status: 'On Leave', ctcMasked: '₹••,••,•••/yr', ctcPreview: '₹4,60,000/yr', bankMasked: 'PNB •••• 8890' },
];

export const PREVIEW_PAYROLL_RUNS = [
  { id: 'PR-2026-12', period: 'December 2026', headcount: 64, gross: '₹38,40,000', deductions: '₹3,92,000', net: '₹34,48,000', createdBy: 'Ritika Bose (HR)', approver: 'Pending — Ananya Iyer', status: 'Pending Approval' as const },
  { id: 'PR-2026-11', period: 'November 2026', headcount: 63, gross: '₹37,90,000', deductions: '₹3,84,000', net: '₹34,06,000', createdBy: 'Ritika Bose (HR)', approver: 'Ananya Iyer (Finance)', status: 'Paid' as const },
  { id: 'PR-2026-10', period: 'October 2026', headcount: 61, gross: '₹36,80,000', deductions: '₹3,71,000', net: '₹33,09,000', createdBy: 'Ritika Bose (HR)', approver: 'Meenakshi Iyer (Admin)', status: 'Paid' as const },
];
