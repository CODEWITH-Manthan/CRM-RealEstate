/**
 * Offline UI preview records mirroring the Stitch prototype screens.
 * Strictly for local visual inspection when the Express/MongoDB backend is not connected.
 * Production screens must fetch live authorized data from `/api/v1/*` (AGENTS.md §8).
 */

export const REVENUE_SERIES = {
  monthly: [
    { label: 'Jul', current: 28, previous: 22 },
    { label: 'Aug', current: 31, previous: 26 },
    { label: 'Sep', current: 35, previous: 29 },
    { label: 'Oct', current: 33, previous: 30 },
    { label: 'Nov', current: 38, previous: 34 },
    { label: 'Dec', current: 42.8, previous: 36.1 },
  ],
  weekly: [
    { label: 'W1', current: 9.2, previous: 7.5 },
    { label: 'W2', current: 10.6, previous: 8.8 },
    { label: 'W3', current: 11.1, previous: 9.4 },
    { label: 'W4', current: 11.9, previous: 10.4 },
  ],
  yearly: [
    { label: '2022', current: 185, previous: 140 },
    { label: '2023', current: 242, previous: 185 },
    { label: '2024', current: 318, previous: 242 },
    { label: '2025', current: 384, previous: 318 },
    { label: '2026', current: 428, previous: 384 },
  ],
};

export const PREVIEW_LEADS = [
  { id: 'LD-2048', customer: 'Apex Logistics Pvt Ltd', phone: '+91 98112 73094', requirement: 'Warehouse Shed • 22,000 sqft', source: 'Partner', owner: 'Rohan Kapoor', stage: 'Negotiation', followUp: '10 Dec 2026', value: '₹1.64 Cr' },
  { id: 'LD-2047', customer: 'Vikramaditya Rao', phone: '+91 99001 44521', requirement: '4BHK Luxury Villa', source: 'Referral', owner: 'Neha Sharma', stage: 'Site Visit', followUp: '12 Dec 2026', value: '₹2.40 Cr' },
  { id: 'LD-2046', customer: 'Kiran Infra Ltd', phone: '+91 98204 88310', requirement: 'Commercial Turnkey Fit-out', source: 'Website', owner: 'Rohan Kapoor', stage: 'Quotation Sent', followUp: '14 Dec 2026', value: '₹1.18 Cr' },
  { id: 'LD-2045', customer: 'Dr. Suresh Kulkarni', phone: '+91 97654 11902', requirement: 'Custom Duplex Residence', source: 'Google Ads', owner: 'Ananya Iyer', stage: 'Booked', followUp: '15 Dec 2026', value: '₹48.5 L' },
  { id: 'LD-2044', customer: 'Harishankar Enterprises', phone: '+91 98451 60233', requirement: 'Retail Showroom Renovation', source: 'Walk-in', owner: 'Neha Sharma', stage: 'New', followUp: '10 Dec 2026', value: '₹32.0 L' },
];

export const PREVIEW_CUSTOMERS = [
  {
    code: 'CUS-104',
    name: 'Arvind Developers Pvt. Ltd.',
    shortName: 'Arvind Developers',
    initials: 'AD',
    gstin: '27AABCA8942K1Z5',
    city: 'Bengaluru, KA',
    contact: 'Rajiv Arvind',
    phone: '+91 98450 11234',
    email: 'rajiv@arvinddev.in',
    projectsSummary: '2 Active Projects • ₹1.84 Cr Billed',
    totalPaid: '₹1,72,50,000',
    badge: 'VIP Account',
    projects: [
      { name: 'Skyline Crest Residences', meta: '74% Complete • Contract: ₹1.40 Cr' },
      { name: 'Crest Clubhouse Annex', meta: '100% Complete • Contract: ₹44.0 L' },
    ],
    documents: [
      { name: 'Signed_Turnkey_Agreement_2026.pdf', size: '2.4 MB' },
      { name: 'Structural_BOQ_Rev4.xlsx', size: '840 KB' },
    ],
  },
  {
    code: 'CUS-109',
    name: 'Nexa Corp Infra',
    shortName: 'Nexa Corp Infra',
    initials: 'NC',
    gstin: '29AADCN4190M1Z2',
    city: 'Hyderabad, TS',
    contact: 'Siddharth Rao',
    phone: '+91 98802 54119',
    email: 'siddharth@nexainfra.in',
    projectsSummary: '1 Active Project • ₹92.0 L Billed',
    totalPaid: '₹78,00,000',
    badge: 'Corporate',
    projects: [{ name: 'Verdant Tech Park Fit-out', meta: '62% Complete • Contract: ₹92.0 L' }],
    documents: [{ name: 'Work_Order_Verdant_2026.pdf', size: '1.1 MB' }],
  },
  {
    code: 'CUS-112',
    name: 'Mehta Holdings',
    shortName: 'Mehta Holdings',
    initials: 'MH',
    gstin: '27AAECM7711H1Z9',
    city: 'Pune, MH',
    contact: 'Ramesh Mehta',
    phone: '+91 98220 99012',
    email: 'ramesh@mehtaholdings.in',
    projectsSummary: '1 Active Project • ₹1.45 Cr Billed',
    totalPaid: '₹1,40,80,000',
    badge: 'Active',
    projects: [{ name: 'Aurelia Villas Phase II', meta: '81% Complete • Contract: ₹1.45 Cr' }],
    documents: [{ name: 'Aurelia_Phase2_Contract.pdf', size: '3.2 MB' }],
  },
];

export const PREVIEW_QUOTATIONS = [
  {
    id: 'QT-2026-0884',
    title: 'Kiran Infra Ltd — Commercial Fit-out',
    type: 'Turnkey Commercial',
    amount: '₹1,18,47,200',
    status: 'Approved',
    validUntil: '25 Dec 2026',
    lines: [
      { desc: 'RCC Superstructure & Core Civil', cat: 'Civil', qty: '14,200 sqft', rate: '₹420', total: '₹59,64,000' },
      { desc: 'MEP, Electrical & HVAC Rough-in', cat: 'MEP', qty: '1 Lot', rate: '₹24,50,000', total: '₹24,50,000' },
      { desc: 'Interior Partition & Finishing', cat: 'Finishing', qty: '8,400 sqft', rate: '₹195', total: '₹16,38,000' },
    ],
  },
  {
    id: 'QT-2026-0883',
    title: 'Vikramaditya Rao — 4BHK Villa',
    type: 'Residential Luxury',
    amount: '₹2,40,12,000',
    status: 'Pending Review',
    validUntil: '30 Dec 2026',
    lines: [
      { desc: 'Excavation, Plinth & Foundation', cat: 'Civil', qty: '1 Lot', rate: '₹38,00,000', total: '₹38,00,000' },
      { desc: 'Turnkey RCC & Masonry Package', cat: 'Civil', qty: '6,800 sqft', rate: '₹2,150', total: '₹1,46,20,000' },
    ],
  },
  {
    id: 'QT-2026-0882',
    title: 'Apex Logistics — Warehouse Shed',
    type: 'Industrial PEB',
    amount: '₹1,64,80,000',
    status: 'Sent to Client',
    validUntil: '22 Dec 2026',
    lines: [
      { desc: 'PEB Steel Structure Fabrication', cat: 'Structure', qty: '22,000 sqft', rate: '₹520', total: '₹1,14,40,000' },
      { desc: 'Industrial VDF Flooring', cat: 'Civil', qty: '22,000 sqft', rate: '₹160', total: '₹35,20,000' },
    ],
  },
];

export const PREVIEW_INVOICES = [
  { id: 'INV-9024', customer: 'Arvind Developers', due: '15 Dec 2026', amount: '₹24,50,000', paid: '₹24,50,000', balance: '₹0', status: 'Paid', project: 'Skyline Crest' },
  { id: 'INV-9023', customer: 'Nexa Corp Infra', due: '12 Dec 2026', amount: '₹14,00,000', paid: '₹9,80,000', balance: '₹4,20,000', status: 'Partially Paid', project: 'Verdant Tech Park' },
  { id: 'INV-9022', customer: 'Mehta Holdings', due: '02 Dec 2026', amount: '₹4,20,000', paid: '₹0', balance: '₹4,20,000', status: 'Overdue', project: 'Aurelia Villas' },
  { id: 'INV-9021', customer: 'Kiran Infra Ltd', due: '20 Dec 2026', amount: '₹18,50,000', paid: '₹0', balance: '₹18,50,000', status: 'Sent', project: 'Kiran Fit-out' },
  { id: 'INV-9020', customer: 'Dr. Suresh Kulkarni', due: '28 Dec 2026', amount: '₹6,80,000', paid: '₹0', balance: '₹6,80,000', status: 'Draft', project: 'Duplex Residence' },
];

export const PREVIEW_POS = [
  { id: 'PO-4412', vendor: 'JSW Steel Distributors', site: 'Skyline Crest', value: '₹8,40,000', status: 'Delivered' },
  { id: 'PO-4411', vendor: 'UltraTech Cement Depot', site: 'Verdant Tech Park', value: '₹3,15,000', status: 'In Transit' },
  { id: 'PO-4410', vendor: 'Havells Electricals', site: 'Aurelia Villas', value: '₹2,85,000', status: 'Approved' },
];

export const PREVIEW_USERS = [
  { id: 1, name: 'Arjun Mehta', email: 'arjun.mehta@buildcore.in', designation: 'Managing Director', dept: 'Executive', role: 'Super Admin', status: 'Active' },
  { id: 2, name: 'Vikram Sethi', email: 'vikram.sethi@buildcore.in', designation: 'VP Operations', dept: 'Operations', role: 'Admin', status: 'Active' },
  { id: 3, name: 'Meenakshi Iyer', email: 'meenakshi.iyer@buildcore.in', designation: 'Head of Finance', dept: 'Finance', role: 'Admin', status: 'Active' },
  { id: 4, name: 'Kabir Malhotra', email: 'kabir.malhotra@buildcore.in', designation: 'Head of Sales', dept: 'Sales', role: 'Admin', status: 'Active' },
  { id: 5, name: 'Rohan Kapoor', email: 'rohan.kapoor@buildcore.in', designation: 'Sales Manager', dept: 'Sales', role: 'Sales Mgr', status: 'Active' },
  { id: 6, name: 'Neha Sharma', email: 'neha.sharma@buildcore.in', designation: 'Senior Sales Exec', dept: 'Sales', role: 'Sales Exec', status: 'Active' },
  { id: 7, name: 'Manoj Tiwari', email: 'manoj.tiwari@buildcore.in', designation: 'Storekeeper', dept: 'Procurement', role: 'Procurement', status: 'Inactive' },
];

export const PREVIEW_MATRIX_ROWS: Array<{ module: string; perms: string[] }> = [
  { module: 'Dashboard', perms: ['Full', 'Full', 'View', 'View', 'View', 'View', 'View', 'View', 'View', 'View'] },
  { module: 'Leads & CRM', perms: ['Full', 'Full', 'No Access', 'No Access', 'Approve', 'Own', 'No Access', 'No Access', 'No Access', 'No Access'] },
  { module: 'Customers', perms: ['Full', 'Full', 'View', 'No Access', 'Full', 'Own', 'No Access', 'No Access', 'No Access', 'No Access'] },
  { module: 'Quotations', perms: ['Full', 'Full', 'View', 'No Access', 'Approve', 'Own', 'View', 'No Access', 'No Access', 'No Access'] },
  { module: 'Projects & Budgets', perms: ['Full', 'Full', 'View', 'No Access', 'View', 'No Access', 'Approve', 'Own', 'View', 'No Access'] },
  { module: 'Site Expenses', perms: ['Full', 'Full', 'Approve', 'Edit', 'No Access', 'No Access', 'Approve', 'Own', 'No Access', 'No Access'] },
  { module: 'Purchase Orders', perms: ['Full', 'Full', 'View', 'No Access', 'No Access', 'No Access', 'Approve', 'No Access', 'Full', 'No Access'] },
  { module: 'Inventory & Stores', perms: ['Full', 'Full', 'No Access', 'No Access', 'No Access', 'No Access', 'Edit', 'View', 'Full', 'No Access'] },
  { module: 'Invoices', perms: ['Full', 'Full', 'Approve', 'Edit', 'View', 'No Access', 'View', 'No Access', 'No Access', 'No Access'] },
  { module: 'Payments & Gateway', perms: ['Full', 'Full', 'Approve', 'Edit', 'No Access', 'No Access', 'No Access', 'No Access', 'No Access', 'No Access'] },
  { module: 'Ledgers & Journal', perms: ['Full', 'Full', 'Approve', 'Edit', 'No Access', 'No Access', 'No Access', 'No Access', 'No Access', 'No Access'] },
  { module: 'Payroll & HR', perms: ['Full', 'Full', 'Approve', 'No Access', 'No Access', 'No Access', 'No Access', 'No Access', 'No Access', 'Edit'] },
  { module: 'Analytics & Reports', perms: ['Full', 'Full', 'Edit', 'Own', 'Edit', 'Own', 'Edit', 'Own', 'Edit', 'Edit'] },
  { module: 'Roles, Audit & Settings', perms: ['Full', 'View', 'No Access', 'No Access', 'No Access', 'No Access', 'No Access', 'No Access', 'No Access', 'No Access'] },
];

export const MATRIX_ROLES = [
  'Super Admin',
  'Admin',
  'Finance Mgr',
  'Accountant',
  'Sales Mgr',
  'Sales Exec',
  'Project Mgr',
  'Site Sup',
  'Procurement',
  'HR',
];
