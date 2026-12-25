import { Customer, Lead, LeadActivity, User } from '../models';
import type { LeadSource, LeadStage } from '../utils/constants';
import { CUSTOMER_NUMBERING, LEAD_NUMBERING, allocateNumber } from '../utils/numbering';
import { normalizePhone } from '../utils/phone';
import { demoEmail } from './accessData';

/**
 * Demo CRM records for the prototype: leads, activities, follow-ups and converted customers.
 * Every record is tagged `demo` (leads) or noted as demo, so it is never mistaken for real business
 * data. Idempotent: a lead whose phone already exists is skipped. Refuses NODE_ENV=production.
 *
 * Phone numbers use the 90000 000xx range so they cannot collide with real customers' numbers.
 */

interface DemoLead {
  name: string;
  phone: string;
  city: string;
  propertyType: string;
  plotSize: string;
  budgetLakh: number;
  source: LeadSource;
  stage: LeadStage;
  owner: 'sales_exec' | 'sales_mgr' | 'admin_sales';
  lostReason?: string;
  followUp?: { inHours: number; type: 'follow_up_call' | 'site_visit' | 'whatsapp_template'; note: string };
  convert?: { stateCode: string; billingAddress: string };
}

const DEMO_LEADS: DemoLead[] = [
  { name: 'Rajesh Kulkarni', phone: '+91 90000 00001', city: 'Pune', propertyType: 'Villa', plotSize: '3200 sq ft', budgetLakh: 85, source: 'website', stage: 'new', owner: 'sales_exec', followUp: { inHours: 3, type: 'follow_up_call', note: 'First call: confirm plot location' } },
  { name: 'Sneha Joshi', phone: '+91 90000 00002', city: 'Pune', propertyType: 'Bungalow', plotSize: '2400 sq ft', budgetLakh: 62, source: 'instagram', stage: 'contacted', owner: 'sales_exec', followUp: { inHours: -20, type: 'follow_up_call', note: 'Share floor plan options' } },
  { name: 'Amit Deshpande', phone: '+91 90000 00003', city: 'Nashik', propertyType: 'Row house', plotSize: '1800 sq ft', budgetLakh: 45, source: 'referral', stage: 'site_visit_scheduled', owner: 'sales_exec', followUp: { inHours: 50, type: 'site_visit', note: 'Site visit with structural engineer' } },
  { name: 'Priya Nair', phone: '+91 90000 00004', city: 'Mumbai', propertyType: 'Villa', plotSize: '4000 sq ft', budgetLakh: 140, source: 'google_ads', stage: 'site_visit_done', owner: 'sales_exec', followUp: { inHours: 26, type: 'whatsapp_template', note: 'Send visit summary and next steps' } },
  { name: 'Vikas Patil', phone: '+91 90000 00005', city: 'Satara', propertyType: 'Farmhouse', plotSize: '1 acre', budgetLakh: 95, source: 'walk_in', stage: 'quotation_sent', owner: 'sales_exec', followUp: { inHours: 74, type: 'follow_up_call', note: 'Discuss quotation line items' } },
  { name: 'Kavita Shah', phone: '+91 90000 00006', city: 'Pune', propertyType: 'Duplex', plotSize: '2000 sq ft', budgetLakh: 70, source: 'property_portal', stage: 'negotiation', owner: 'sales_exec', convert: { stateCode: '27', billingAddress: 'Baner, Pune' } },
  { name: 'Suresh Iyer', phone: '+91 90000 00007', city: 'Bengaluru', propertyType: 'Villa', plotSize: '3600 sq ft', budgetLakh: 120, source: 'partner', stage: 'lost', owner: 'sales_exec', lostReason: 'Chose a builder closer to Bengaluru' },
  { name: 'Meera Kapoor', phone: '+91 90000 00008', city: 'Mumbai', propertyType: 'Bungalow', plotSize: '2800 sq ft', budgetLakh: 110, source: 'facebook', stage: 'new', owner: 'sales_mgr', followUp: { inHours: 5, type: 'follow_up_call', note: 'Qualify budget and timeline' } },
  { name: 'Anil Gupta', phone: '+91 90000 00009', city: 'Thane', propertyType: 'Row house', plotSize: '1500 sq ft', budgetLakh: 40, source: 'phone', stage: 'contacted', owner: 'sales_mgr', followUp: { inHours: -4, type: 'follow_up_call', note: 'Call back after site photos' } },
  { name: 'Deepa Menon', phone: '+91 90000 00010', city: 'Pune', propertyType: 'Villa', plotSize: '3000 sq ft', budgetLakh: 90, source: 'whatsapp', stage: 'negotiation', owner: 'sales_mgr', convert: { stateCode: '27', billingAddress: 'Kothrud, Pune' } },
  { name: 'Harish Reddy', phone: '+91 90000 00011', city: 'Hyderabad', propertyType: 'Villa', plotSize: '4500 sq ft', budgetLakh: 160, source: 'google_ads', stage: 'quotation_sent', owner: 'admin_sales', followUp: { inHours: 98, type: 'site_visit', note: 'Second visit with family' }, convert: { stateCode: '36', billingAddress: 'Gachibowli, Hyderabad' } },
  { name: 'Pooja Sawant', phone: '+91 90000 00012', city: 'Kolhapur', propertyType: 'Bungalow', plotSize: '2200 sq ft', budgetLakh: 55, source: 'referral', stage: 'site_visit_scheduled', owner: 'admin_sales', followUp: { inHours: 28, type: 'site_visit', note: 'Visit plot in Kolhapur' } },
  { name: 'Nikhil Bhosale', phone: '+91 90000 00013', city: 'Pune', propertyType: 'Duplex', plotSize: '1900 sq ft', budgetLakh: 58, source: 'website', stage: 'new', owner: 'admin_sales' },
  { name: 'Farah Siddiqui', phone: '+91 90000 00014', city: 'Mumbai', propertyType: 'Villa', plotSize: '3800 sq ft', budgetLakh: 150, source: 'instagram', stage: 'contacted', owner: 'sales_exec', followUp: { inHours: 1, type: 'whatsapp_template', note: 'Send brochure on WhatsApp' } },
  { name: 'Ganesh More', phone: '+91 90000 00015', city: 'Aurangabad', propertyType: 'Farmhouse', plotSize: '2 acres', budgetLakh: 75, source: 'walk_in', stage: 'site_visit_done', owner: 'sales_mgr' },
];

export interface SeedDemoCrmResult {
  leads: { created: number; skipped: number };
  customers: number;
  followUps: number;
}

export async function seedDemoCrm(options: { nodeEnv: string; now?: Date }): Promise<SeedDemoCrmResult> {
  if (options.nodeEnv === 'production') {
    throw new Error('Demo CRM seeding is disabled when NODE_ENV=production.');
  }
  const now = options.now ?? new Date();
  const owners = await User.find({ email: { $in: ['sales_exec', 'sales_mgr', 'admin_sales'].map(demoEmail) } })
    .select('email departmentId')
    .lean();
  const ownerByCode = new Map(owners.map((u) => [u.email.split('@')[0]!, u]));
  if (ownerByCode.size < 3) {
    throw new Error('Demo users are missing. Run `npm run seed:access` first.');
  }

  const result: SeedDemoCrmResult = { leads: { created: 0, skipped: 0 }, customers: 0, followUps: 0 };

  for (const demo of DEMO_LEADS) {
    const phoneNormalized = normalizePhone(demo.phone)!;
    if (await Lead.exists({ phoneNormalized })) {
      result.leads.skipped += 1;
      continue;
    }
    const owner = ownerByCode.get(demo.owner)!;
    const createdAt = new Date(now.getTime() - (DEMO_LEADS.indexOf(demo) + 1) * 26 * 3600 * 1000);
    // Backdated createdAt so the demo list has a realistic spread of enquiry dates.
    const lead = await new Lead(
      {
        leadCode: await allocateNumber(LEAD_NUMBERING),
        name: demo.name,
        phone: demo.phone,
        phoneNormalized,
        city: demo.city,
        propertyType: demo.propertyType,
        plotSize: demo.plotSize,
        budgetPaise: demo.budgetLakh * 100_000 * 100, // lakh → rupees → paise
        source: demo.source,
        stage: demo.stage,
        lostReason: demo.lostReason,
        tags: ['demo'],
        ownerId: owner._id,
        departmentId: owner.departmentId,
        consent: { whatsappOptIn: demo.source === 'whatsapp' || demo.source === 'instagram', recordedAt: createdAt, source: 'demo_seed' },
        notes: 'Demo record created by the prototype seed.',
        createdBy: owner._id,
        createdAt,
        lastContactedAt: demo.stage === 'new' ? undefined : new Date(createdAt.getTime() + 3 * 3600 * 1000),
      },
    ).save();
    result.leads.created += 1;

    if (demo.stage !== 'new') {
      await LeadActivity.create({
        leadId: lead._id,
        type: 'call',
        title: 'Intro call',
        description: `Discussed a ${demo.propertyType.toLowerCase()} on ${demo.plotSize} in ${demo.city}.`,
        createdBy: owner._id,
      });
    }

    if (demo.followUp) {
      const dueAt = new Date(now.getTime() + demo.followUp.inHours * 3600 * 1000);
      await LeadActivity.create({
        leadId: lead._id,
        type: demo.followUp.type === 'site_visit' ? 'site_visit' : 'follow_up',
        followUpType: demo.followUp.type,
        title: demo.followUp.type === 'site_visit' ? 'Site visit' : demo.followUp.type === 'whatsapp_template' ? 'WhatsApp follow-up' : 'Follow-up call',
        description: demo.followUp.note,
        dueAt,
        assignedTo: owner._id,
        createdBy: owner._id,
      });
      await Lead.updateOne({ _id: lead._id }, { $set: { nextFollowUpAt: dueAt } });
      result.followUps += 1;
    }

    if (demo.convert) {
      const [customer] = await Customer.create([
        {
          customerCode: await allocateNumber(CUSTOMER_NUMBERING),
          name: demo.name,
          contactName: demo.name,
          phone: demo.phone,
          city: demo.city,
          stateCode: demo.convert.stateCode,
          billingAddress: demo.convert.billingAddress,
          siteAddress: demo.convert.billingAddress,
          sourceLeadId: lead._id,
          ownerId: owner._id,
          departmentId: owner.departmentId,
          status: 'active',
          notes: 'Demo record created by the prototype seed.',
          createdBy: owner._id,
        },
      ]);
      await Lead.updateOne({ _id: lead._id }, { $set: { customerId: customer._id, convertedAt: now } });
      result.customers += 1;
    }
  }
  return result;
}
