import {SampleConfig} from '../types';
import {CATEGORY_INTELLIGENCE, CategoryIntelligence} from './categoryIntelligence';
import {CATEGORY_PROFILES, CategoryProfile} from './categoryProfiles';

export const CITY_PRESETS = ['Austin', 'Denver', 'Seattle', 'Chicago', 'Miami', 'Boston'] as const;

export function getCityAreas(city: string): string[] {
  const clean = city.trim() || 'Austin';
  const map: Record<string, string[]> = {
    Austin: ['Downtown', 'South Congress', 'North Loop', 'East Austin', 'Westlake', 'Round Rock'],
    Denver: ['Downtown', 'Cherry Creek', 'Capitol Hill', 'Highlands', 'Washington Park', 'Lakewood'],
    Seattle: ['Downtown', 'Capitol Hill', 'Ballard', 'Fremont', 'Queen Anne', 'Bellevue'],
    Chicago: ['The Loop', 'Lincoln Park', 'Wicker Park', 'West Loop', 'Lakeview', 'Evanston'],
    Miami: ['Brickell', 'Coral Gables', 'Coconut Grove', 'Wynwood', 'Miami Beach', 'Doral'],
    Boston: ['Back Bay', 'Beacon Hill', 'South End', 'Cambridge', 'Somerville', 'Brookline'],
  };

  if (map[clean]) {
    return map[clean];
  }

  return [
    `Central ${clean}`,
    `North ${clean}`,
    `South ${clean}`,
    `East ${clean}`,
    `West ${clean}`,
    `Greater ${clean}`,
  ];
}

export function applyCity(text: string, city: string): string {
  return text.replace(/\{CITY\}/g, city.trim() || 'Austin');
}

type RawSampleConfig = Omit<SampleConfig, keyof CategoryProfile | keyof CategoryIntelligence>;

const RAW_SAMPLES: RawSampleConfig[] = [
  {
    id: 'home-services',
    number: 8,
    mode: 'website',
    category: 'Home Services',
    businessType: 'Plumbing, HVAC, Electrical, and Cleaning',
    brandName: 'Prime Home Services',
    tagline: 'Trusted {CITY} Home Repairs',
    aiAgentJob:
      'Agent scores emergency vs. routine jobs, matches local slots, drafts quote prep & runs reminder automation',
    agenticAutomations:
      'Urgency triage, local zone slot matching, quote-range prep, and automated pre-visit reminders',
    primaryColor: '#1D4ED8',
    secondaryColor: '#F97316',
    accentLightBg: '#EFF6FF',
    heroHeadline: 'Booked in 60 seconds, after hours.',
    heroSubheadline:
      'Reliable plumbing, cooling, heating, electrical, and cleaning across {CITY}. Our built-in AI agent qualifies your request, matches open slots, and schedules reminders 24/7.',
    heroImage: '/src/assets/images/hero_home_services_1795797273795.jpg',
    heroVisualKind: 'photo',
    todaySlots: ['Today, 1:30 PM', 'Today, 4:00 PM', 'Tomorrow, 9:00 AM'],
    services: [
      {
        id: 'plumbing',
        title: 'Plumbing Repair',
        benefit: 'Fast leak, pipe, and fixture repairs completed neatly on the first visit.',
        automationTag: 'AI triage flags active leaks for priority dispatch',
        icon: 'wrench',
        jobHint: 'Leaking pipe under kitchen sink or running toilet.',
      },
      {
        id: 'ac-repair',
        title: 'AC Repair and Install',
        benefit: 'Keep your home cool with same-day diagnostics and system tune-ups.',
        automationTag: 'Auto-matches HVAC crew by zone & urgency',
        icon: 'thermometer',
        jobHint: 'AC blowing warm air or thermostat not responding.',
      },
      {
        id: 'heating-repair',
        title: 'Heating Repair',
        benefit: 'Safe furnace and heat pump inspections before cold nights arrive.',
        automationTag: 'Pre-visit system check notes prepared for tech',
        icon: 'shield',
        jobHint: 'Heater making noise or not turning on.',
      },
      {
        id: 'electrical',
        title: 'Electrical Repair',
        benefit: 'Panel checks, outlet replacements, and safe lighting installations.',
        automationTag: 'Safety-priority screening routes urgent breaker issues',
        icon: 'zap',
        jobHint: 'Tripping breaker or flickering hallway lights.',
      },
      {
        id: 'drain-cleaning',
        title: 'Drain Cleaning',
        benefit: 'Clear slow kitchen, bath, and main line clogs without harsh chemicals.',
        automationTag: 'Instant slot matching + pre-arrival text reminder',
        icon: 'droplet',
        jobHint: 'Slow shower drain or backed-up kitchen sink.',
      },
      {
        id: 'home-cleaning',
        title: 'Home Cleaning',
        benefit: 'Deep kitchen, bath, and move-out cleaning scheduled on your terms.',
        automationTag: 'Automated scope checklist & follow-up nudge',
        icon: 'sparkles',
        jobHint: 'Full home deep clean or move-out refresh.',
      },
    ],
    simulation: {
      sampleInput:
        '"Kitchen pipe is dripping fast under the sink in Downtown {CITY}, can someone come today?"',
      triageSummary:
        'Detected Plumbing Repair · Priority: Urgent active leak · Location matched: Downtown {CITY}.',
      slotMatchSummary:
        'Matched next open technician window (Today, 1:30 PM) and prepared preliminary quote-range intake.',
      reminderSummary:
        'Confirmation notice queued immediately; pre-visit reminder scheduled and auto-stops on reschedule.',
      handoffSummary:
        'Structured dispatch brief created with issue notes and sent for technician approval.',
    },
    illustrativeScenarios: [
      'Booked a leak repair at 9pm on a Sunday and the AI assistant locked a morning slot in seconds. The technician arrived on time with full notes.',
      'No phone tag or waiting around all day. I picked a two-hour window online, got an automatic reminder, and the AC was cooling the same afternoon.',
      'Clear communication from start to finish. I knew when the crew was arriving and received a clear quote check before any work started.',
    ],
    faqQuickAnswers: {
      price:
        'We provide a personalized quote range after checking your job details before any work starts. Share what you need and we can lock a slot.',
      timing:
        'Same-day and next-day slots run Monday to Saturday from 8am to 6pm, and our AI intake stays active 24/7.',
      area: 'We serve homes and small offices across {CITY} and nearby neighborhoods. Tell me your area and I will check coverage.',
    },
    faqs: [
      {
        question: 'How fast does the AI assistant and team respond?',
        answer:
          'The AI assistant replies in seconds 24/7 to qualify your job and match open slots. Our {CITY} dispatch team confirms details promptly.',
      },
      {
        question: 'How do quotes and estimates work?',
        answer:
          'Answer three quick questions online to preview your estimate range flow. Your technician confirms exact scope on site before starting work.',
      },
      {
        question: 'How do the AI automations handle after-hours requests?',
        answer:
          'Evenings and weekends, the agent captures job urgency, checks {CITY} zone coverage, locks an open morning slot, and prepares a crew brief.',
      },
      {
        question: 'What if I need to reschedule or change my request?',
        answer:
          'Update your time window or job notes anytime inside the chat assistant or via your confirmation notice without extra fees.',
      },
      {
        question: 'When does a human step in instead of AI?',
        answer:
          'Whenever a request needs custom judgment, special approval, or personal review, the AI prepares a full summary and routes it cleanly to the team.',
      },
      {
        question: 'How and when is payment handled?',
        answer:
          'Payment terms are shared after scope confirmation. No payment or deposit is collected on this demo.',
      },
    ],
    contactSummary:
      'Dependable home repair and maintenance across {CITY} powered by 24/7 AI intake and instant scheduling.',
    ownerOneLiner:
      'Captures missed after-hours calls, scores job urgency, and turns visitors into confirmed visits automatically.',
  },
  {
    id: 'dental-clinic',
    number: 1,
    mode: 'website',
    category: 'Dental / Medical Clinic',
    businessType: 'Dental and Medical Clinic',
    brandName: 'BrightCare Clinic',
    tagline: 'Gentle {CITY} Dental Care',
    aiAgentJob:
      'Agent triages urgency & insurance questions, matches open slots, runs auto-reminders & intake prep',
    agenticAutomations:
      'Symptom urgency triage, chair-slot matching, intake prep checklists, and automated reminders',
    primaryColor: '#0F766E',
    secondaryColor: '#0284C7',
    accentLightBg: '#F0FDFA',
    heroHeadline: 'Book your visit in 60 seconds.',
    heroSubheadline:
      'Modern dental checkups, emergency relief, and family care in {CITY}. Our AI assistant triages urgent care, answers questions, and reserves open slots 24/7.',
    heroImage: '/src/assets/images/hero_dental_clinic_1795797274286.jpg',
    heroVisualKind: 'photo',
    todaySlots: ['Today, 11:00 AM', 'Today, 3:15 PM', 'Tomorrow, 8:30 AM'],
    services: [
      {
        id: 'checkup-cleaning',
        title: 'Checkup and Cleaning',
        benefit: 'Thorough exam, gentle polishing, and preventive care in one visit.',
        automationTag: 'Automated 6-month recall & pre-visit intake prep',
        icon: 'heart',
        jobHint: 'Routine six-month dental exam and cleaning.',
      },
      {
        id: 'tooth-pain',
        title: 'Tooth Pain and Emergency',
        benefit: 'Same-day relief slots reserved for sudden toothaches or chipped teeth.',
        automationTag: 'AI urgency check unlocks reserved emergency slots',
        icon: 'clock',
        jobHint: 'Sharp tooth pain or broken filling needing urgent care.',
      },
      {
        id: 'whitening',
        title: 'Whitening',
        benefit: 'Safe in-clinic brightening tailored to minimize tooth sensitivity.',
        automationTag: 'Sensitivity pre-check & shade-consult scheduling',
        icon: 'sparkles',
        jobHint: 'In-office whitening consultation.',
      },
      {
        id: 'fillings',
        title: 'Fillings',
        benefit: 'Natural tooth-colored restorations completed comfortably and quickly.',
        automationTag: 'Matches treatment length to open chair windows',
        icon: 'shield',
        jobHint: 'Cavity check or replacement of an old filling.',
      },
      {
        id: 'kids-checkup',
        title: 'Kids Checkup',
        benefit: 'Calm, friendly visits built around keeping children comfortable.',
        automationTag: 'Pairs back-to-back family slots automatically',
        icon: 'calendar',
        jobHint: 'First visit or school dental checkup for a child.',
      },
      {
        id: 'implants-consult',
        title: 'Implants Consult',
        benefit: 'Clear treatment options and imaging review with zero pressure.',
        automationTag: 'Prepares consultation checklist & human handoff',
        icon: 'search',
        jobHint: 'Consultation to discuss replacing a missing tooth.',
      },
    ],
    simulation: {
      sampleInput:
        '"Woke up with sharp tooth pain on my back molar near {CITY}, can I get seen today?"',
      triageSummary:
        'Detected Tooth Pain and Emergency · Urgency: High · Flagged for same-day exam window.',
      slotMatchSummary:
        'Matched open relief slot (Today, 11:00 AM) and prepared new-patient intake checklist.',
      reminderSummary:
        'Confirmation note queued with clinic arrival prep; automated reminder set ahead of visit.',
      handoffSummary:
        'Front-desk brief prepared with symptom notes for dentist review before arrival.',
    },
    illustrativeScenarios: [
      'I messaged about a sudden toothache late at night and locked an 8:30 morning slot immediately. The clinic already had my notes ready.',
      'Scheduling for my kids used to mean three phone calls. Here the assistant paired two afternoon slots in less than a minute.',
      'Everything was explained clearly before my cleaning started, and the automated reminder kept me right on schedule.',
    ],
    faqQuickAnswers: {
      price:
        'We share a clear quote range once we know the type of visit and your coverage details. Tell me which service you need to check options.',
      timing:
        'Same-day emergency slots and routine visits run Monday to Saturday, 8am to 6pm, with 24/7 AI booking.',
      area: 'Our clinic welcomes patients from across {CITY} and surrounding neighborhoods. Share your area to check travel convenience.',
    },
    faqs: [
      {
        question: 'How fast does the AI assistant and team respond?',
        answer:
          'Our AI assistant answers instantly 24/7 to triage urgent pain or routine visits. Clinic staff confirm final slot details promptly.',
      },
      {
        question: 'How do quotes and estimates work?',
        answer:
          'Select your visit type in our quick tool to preview estimate options. Your dentist reviews exact treatment details before care begins.',
      },
      {
        question: 'How do the AI automations handle after-hours requests?',
        answer:
          'After hours, the assistant screens symptom urgency, checks open next-morning chairs, and queues an intake brief for the front desk.',
      },
      {
        question: 'What if I need to reschedule or change my request?',
        answer:
          'Update your appointment anytime from your confirmation notice or inside the chat assistant.',
      },
      {
        question: 'When does a human step in instead of AI?',
        answer:
          'Whenever a request needs custom judgment, special approval, or personal review, the AI prepares a full summary and routes it cleanly to the team.',
      },
      {
        question: 'How and when is payment handled?',
        answer:
          'Payment terms are shared after scope confirmation. No payment or deposit is collected on this demo.',
      },
    ],
    contactSummary:
      'Patient-first dental and family clinic in {CITY} with 24/7 AI intake and fast scheduling.',
    ownerOneLiner:
      'Fills open chair time and turns late-night urgent searches into triaged, confirmed clinic visits.',
  },
  {
    id: 'real-estate-agency',
    number: 2,
    mode: 'website',
    category: 'Real Estate Agency',
    businessType: 'Residential and Commercial Real Estate Agency',
    brandName: 'Prime Homes Agency',
    tagline: 'Trusted {CITY} Property Advisors',
    aiAgentJob:
      'Agent qualifies buyer/seller criteria, matches listings, schedules viewings & triggers follow-up sequences',
    agenticAutomations:
      'Buyer/seller intent scoring, neighborhood matching, viewing calendar sync, and follow-up sequences',
    primaryColor: '#1E3A8A',
    secondaryColor: '#D97706',
    accentLightBg: '#EFF6FF',
    heroHeadline: 'Find your home. Book a viewing today.',
    heroSubheadline:
      'Guided buying, selling, and private tours in {CITY}. Our AI agent qualifies criteria, matches neighborhoods, and books viewing slots 24/7.',
    heroImage: '/src/assets/images/hero_real_estate_home_1795797274827.jpg',
    heroVisualKind: 'photo',
    todaySlots: ['Today, 2:00 PM', 'Today, 5:00 PM', 'Tomorrow, 10:30 AM'],
    services: [
      {
        id: 'buy-home',
        title: 'Buy a Home',
        benefit: 'Matched property tours tailored to your neighborhood and timeline goals.',
        automationTag: 'AI qualifies criteria & matches local neighborhoods',
        icon: 'home',
        jobHint: 'Looking for a 3-bedroom home near good schools.',
      },
      {
        id: 'sell-home',
        title: 'Sell a Home',
        benefit: 'Clear pricing strategy, staging guidance, and qualified buyer tours.',
        automationTag: 'Automated seller intake & walkthrough scheduling',
        icon: 'key',
        jobHint: 'Planning to list a single-family home this season.',
      },
      {
        id: 'rent-home',
        title: 'Rent a Home',
        benefit: 'Fast viewing coordination for move-in ready houses and apartments.',
        automationTag: 'Instant move-in timeline & pet-policy screening',
        icon: 'calendar',
        jobHint: 'Need a pet-friendly rental starting next month.',
      },
      {
        id: 'home-valuation',
        title: 'Home Valuation',
        benefit: 'Local comparable analysis based on recent sales on your street.',
        automationTag: 'Collects property details for agent comp prep',
        icon: 'search',
        jobHint: 'Want an updated valuation for my current property.',
      },
      {
        id: 'viewing-booking',
        title: 'Viewing Booking',
        benefit: 'Lock private in-person or live video walkthrough slots immediately.',
        automationTag: 'Automated viewing reminders & route coordination',
        icon: 'clock',
        jobHint: 'Schedule a private walkthrough for this weekend.',
      },
      {
        id: 'mortgage-guidance',
        title: 'Mortgage Guidance',
        benefit: 'Clear pre-approval checklist and introductions to local lenders.',
        automationTag: 'Prepares buyer readiness brief & lender handoff',
        icon: 'briefcase',
        jobHint: 'First-time buyer seeking mortgage step guidance.',
      },
    ],
    simulation: {
      sampleInput:
        '"Moving to {CITY} next month, need a 3-bedroom home viewing this Friday afternoon."',
      triageSummary:
        'Detected Buy a Home + Viewing Booking · Timeline: Next month · Zone: {CITY} residential.',
      slotMatchSummary:
        'Matched advisor availability (Today, 2:00 PM / Friday slot) and prepared neighborhood brief.',
      reminderSummary:
        'Tour confirmation queued; day-before reminder and check-in sequence scheduled automatically.',
      handoffSummary:
        'Qualified buyer profile routed to local advisor with preferred neighborhoods attached.',
    },
    illustrativeScenarios: [
      'We booked three neighborhood viewings on a Friday night and had a full tour schedule ready before breakfast.',
      'Getting a local valuation was simple and pressure-free. The AI collected our home details before our advisor even called.',
      'Scheduling a private walkthrough took three taps on my phone. Automatic reminders kept everyone coordinated.',
    ],
    faqQuickAnswers: {
      price:
        'Buyer consultations and home valuations come with clear terms explained upfront before any agreement. Ask about your goal to book a slot.',
      timing:
        'Private property viewings run Monday to Saturday from 8am to 6pm, and AI viewing capture works 24/7.',
      area: 'Our agents cover neighborhoods throughout {CITY}. Let me know which area you are exploring.',
    },
    faqs: [
      {
        question: 'How fast does the AI assistant and team respond?',
        answer:
          'The AI assistant responds instantly 24/7 to capture your search criteria and match viewing times. Advisors confirm routes promptly.',
      },
      {
        question: 'How do quotes and estimates work?',
        answer:
          'Tell us whether you are buying, selling, or requesting a valuation and we prepare a clear service scope during your consult.',
      },
      {
        question: 'How do the AI automations handle after-hours requests?',
        answer:
          'Late-night inquiries are qualified automatically by timeline, area, and property type so an advisor wakes up to a booked tour.',
      },
      {
        question: 'What if I need to reschedule or change my request?',
        answer:
          'Use your confirmation notice or message the assistant anytime to shift your viewing window or add properties.',
      },
      {
        question: 'When does a human step in instead of AI?',
        answer:
          'Whenever a request needs custom judgment, special approval, or personal review, the AI prepares a full summary and routes it cleanly to the team.',
      },
      {
        question: 'How and when is payment handled?',
        answer:
          'Payment terms are shared after scope confirmation. No payment or deposit is collected on this demo.',
      },
    ],
    contactSummary:
      'Local property advisors serving buyers, sellers, and renters across {CITY} with 24/7 AI qualification.',
    ownerOneLiner:
      'Qualifies high-intent buyers and sellers after hours and converts inquiries into scheduled property viewings.',
  },
  {
    id: 'big-retailer',
    number: 3,
    mode: 'website',
    category: 'Big Retailer',
    businessType: 'Neighborhood Supermarket and General Retailer',
    brandName: 'Prime Mart',
    tagline: 'Fresh {CITY} Retail & Pickup',
    aiAgentJob:
      'Agent resolves item/stock/order/return queries, routes fulfillment checks & escalates exceptions',
    agenticAutomations:
      'Stock lookup simulation, pickup bay reservation, order exception routing, and delivery alerts',
    primaryColor: '#166534',
    secondaryColor: '#EA580C',
    accentLightBg: '#F0FDF4',
    heroHeadline: 'Shop, order, and get it today.',
    heroSubheadline:
      'Fresh produce, pantry staples, and household goods across {CITY}. Our AI assistant resolves stock questions, reserves pickup bays, and routes delivery requests 24/7.',
    heroVisualKind: 'retail',
    todaySlots: ['Pickup Today, 1:00 PM', 'Delivery Today, 4:00 PM', 'Pickup Tomorrow, 9:00 AM'],
    services: [
      {
        id: 'same-day-delivery',
        title: 'Same-Day Delivery',
        benefit: 'Doorstep delivery windows scheduled around your workday.',
        automationTag: 'AI matches delivery slots & sends arrival alerts',
        icon: 'truck',
        jobHint: 'Weekly grocery delivery for a family household.',
      },
      {
        id: 'in-store-pickup',
        title: 'In-Store Pickup',
        benefit: 'Order ahead and pull up to dedicated curbside pickup bays.',
        automationTag: 'Curbside bay scheduling & ready-to-load prompts',
        icon: 'shopping-bag',
        jobHint: 'Curbside pickup order ready before dinner.',
      },
      {
        id: 'weekly-deals',
        title: 'Weekly Deals',
        benefit: 'Seasonal bundles on pantry essentials, snacks, and household goods.',
        automationTag: 'Matches shopper needs to active store bundles',
        icon: 'tag',
        jobHint: 'Looking for current bundle specials and family packs.',
      },
      {
        id: 'fresh-produce',
        title: 'Fresh Produce',
        benefit: 'Hand-picked fruit, vegetables, and bakery items packed to order.',
        automationTag: 'Logs ripeness/substitution notes for pickers',
        icon: 'sparkles',
        jobHint: 'Fresh produce box and bakery items.',
      },
      {
        id: 'home-essentials',
        title: 'Home Essentials',
        benefit: 'Cleaning supplies, paper goods, and daily care stocked year-round.',
        automationTag: 'Instant aisle & stock availability lookup',
        icon: 'home',
        jobHint: 'Household paper and cleaning supply restock.',
      },
      {
        id: 'customer-help',
        title: 'Customer Help',
        benefit: 'Fast item checks, return support, and bulk order coordination.',
        automationTag: 'Routes bulk orders & exceptions to store desk',
        icon: 'search',
        jobHint: 'Check aisle stock or arrange a bulk order.',
      },
    ],
    simulation: {
      sampleInput:
        '"Need curbside pickup for weekly produce and paper essentials around 4pm in {CITY}."',
      triageSummary:
        'Detected In-Store Pickup + Fresh Produce · Fulfillment priority: Same-day afternoon.',
      slotMatchSummary:
        'Matched curbside bay window (Today, 4:00 PM) and verified cold-chain packing notes.',
      reminderSummary:
        'Pickup readiness notification queued; automated check-in sent ahead of arrival.',
      handoffSummary:
        'Order summary routed to store picker queue with substitution preferences attached.',
    },
    illustrativeScenarios: [
      'Reserved a curbside pickup window on my lunch break and my groceries were loaded into the trunk promptly.',
      'I asked the AI assistant if an item was stocked before driving over, got an instant check, and booked pickup.',
      'Same-day delivery arrived right inside the afternoon window with fresh produce packed neatly.',
    ],
    faqQuickAnswers: {
      price:
        'Order estimates and delivery options are confirmed after reviewing your item list. Ask what you need and we can reserve a slot.',
      timing:
        'Pickup and delivery windows run Monday to Saturday from 8am to 6pm, with 24/7 AI slot booking.',
      area: 'We deliver across {CITY} neighborhoods and offer curbside pickup at our central store.',
    },
    faqs: [
      {
        question: 'How fast does the AI assistant and team respond?',
        answer:
          'The AI assistant checks item options and pickup slots in seconds 24/7. Store pickers confirm fulfillment windows promptly.',
      },
      {
        question: 'How do quotes and estimates work?',
        answer:
          'Share which items or bulk order type you need and our team confirms availability and scope before dispatch.',
      },
      {
        question: 'How do the AI automations handle after-hours requests?',
        answer:
          'Overnight orders and stock questions are captured cleanly and queued for first-wave morning picking.',
      },
      {
        question: 'What if I need to reschedule or change my request?',
        answer:
          'Use the chat assistant or your confirmation message to switch your pickup or delivery slot anytime.',
      },
      {
        question: 'When does a human step in instead of AI?',
        answer:
          'Whenever a request needs custom judgment, special approval, or personal review, the AI prepares a full summary and routes it cleanly to the team.',
      },
      {
        question: 'How and when is payment handled?',
        answer:
          'Payment terms are shared after scope confirmation. No payment or deposit is collected on this demo.',
      },
    ],
    contactSummary:
      'Everyday groceries, fresh food, and fast neighborhood delivery across {CITY}.',
    ownerOneLiner:
      'Turns stock questions into reserved pickup bays and same-day delivery slots automatically.',
  },
  {
    id: 'restaurant-cafe',
    number: 4,
    mode: 'website',
    category: 'Restaurant / Cafe',
    businessType: 'Neighborhood Restaurant and Cafe',
    brandName: 'The Daily Table',
    tagline: 'Fresh {CITY} Kitchen & Tables',
    aiAgentJob:
      'Agent handles table/event inquiries, checks dietary/menu rules, logs orders & sends confirmation steps',
    agenticAutomations:
      'Dietary & seating rules check, table/catering triage, auto-confirmation, and event handoff',
    primaryColor: '#92400E',
    secondaryColor: '#B45309',
    accentLightBg: '#FFFBEB',
    heroHeadline: 'Order in 60 seconds. Table ready.',
    heroSubheadline:
      'Warm neighborhood dining, quick takeaway, and group catering in {CITY}. Our AI assistant checks seating and dietary notes and confirms bookings 24/7.',
    heroImage: '/src/assets/images/hero_restaurant_table_1795797274492.jpg',
    heroVisualKind: 'photo',
    todaySlots: ['Table Today, 12:30 PM', 'Table Today, 6:30 PM', 'Brunch Tomorrow, 10:00 AM'],
    services: [
      {
        id: 'dine-in',
        title: 'Dine-In Booking',
        benefit: 'Reserve your booth or patio table instantly with zero wait at the host stand.',
        automationTag: 'Checks party size, seating zone & allergy notes',
        icon: 'utensils',
        jobHint: 'Dinner table for a group near the patio.',
      },
      {
        id: 'takeaway',
        title: 'Takeaway Order',
        benefit: 'Freshly packed meals timed so they are hot when you walk in.',
        automationTag: 'Syncs kitchen prep window to arrival time',
        icon: 'shopping-bag',
        jobHint: 'Lunch pickup ready right at noon.',
      },
      {
        id: 'delivery',
        title: 'Delivery',
        benefit: 'Carefully packed local delivery directly from our kitchen.',
        automationTag: 'Validates {CITY} drop zone & dispatch timing',
        icon: 'truck',
        jobHint: 'Family dinner delivered to our home.',
      },
      {
        id: 'catering',
        title: 'Catering',
        benefit: 'Office lunches and event platters delivered on schedule.',
        automationTag: 'Extracts headcount & dietary rules for chef brief',
        icon: 'briefcase',
        jobHint: 'Team lunch platters for an afternoon meeting.',
      },
      {
        id: 'weekend-brunch',
        title: 'Weekend Brunch',
        benefit: 'Lock in popular morning coffee and brunch seating ahead of the crowd.',
        automationTag: 'Automated waitlist & table-ready reminders',
        icon: 'clock',
        jobHint: 'Weekend morning brunch table request.',
      },
      {
        id: 'private-events',
        title: 'Private Events',
        benefit: 'Dedicated dining room bookings for birthdays and team dinners.',
        automationTag: 'Routes custom group menus to event manager',
        icon: 'calendar',
        jobHint: 'Evening private dining space for a celebration.',
      },
    ],
    simulation: {
      sampleInput:
        '"Dinner table for 6 tonight at 6:30 PM in {CITY}, one guest is gluten-free."',
      triageSummary:
        'Detected Dine-In Booking · Party: 6 guests · Dietary flag: Gluten-free prep noted.',
      slotMatchSummary:
        'Matched indoor/patio table availability (Today, 6:30 PM) and attached allergy rule check.',
      reminderSummary:
        'Table confirmation queued; polite arrival reminder scheduled ahead of seating time.',
      handoffSummary:
        'Host stand & kitchen note generated with party size and gluten-free flag.',
    },
    illustrativeScenarios: [
      'Booked a table on a busy Friday evening in under a minute. Our seats were ready the moment we walked in.',
      'Used the AI assistant to check gluten-free brunch options and reserve a morning table. Fast, clear, and helpful.',
      'Ordered office catering online without playing phone tag during lunch prep. Everything arrived hot and right on time.',
    ],
    faqQuickAnswers: {
      price:
        'Menu and catering quotes depend on party size and dishes selected. Share your group details and timing to get a clear estimate.',
      timing:
        'Kitchen and dining bookings run Monday to Saturday, 8am to 6pm in this demo, with 24/7 AI table capture.',
      area: 'Our dining room is central to {CITY} and our delivery and catering vans serve surrounding neighborhoods.',
    },
    faqs: [
      {
        question: 'How fast does the AI assistant and team respond?',
        answer:
          'The AI assistant answers menu, allergy, and table questions in seconds 24/7. Kitchen and host teams confirm group requests promptly.',
      },
      {
        question: 'How do quotes and estimates work?',
        answer:
          'For catering and private events, tell us your headcount and date to preview scope options right away.',
      },
      {
        question: 'How do the AI automations handle after-hours requests?',
        answer:
          'Late-night table bookings and next-day catering inquiries are logged automatically so nothing is missed during rush or closed hours.',
      },
      {
        question: 'What if I need to reschedule or change my request?',
        answer:
          'Update your table time or party size anytime via your confirmation reminder or inside the chat assistant.',
      },
      {
        question: 'When does a human step in instead of AI?',
        answer:
          'Whenever a request needs custom judgment, special approval, or personal review, the AI prepares a full summary and routes it cleanly to the team.',
      },
      {
        question: 'How and when is payment handled?',
        answer:
          'Payment terms are shared after scope confirmation. No payment or deposit is collected on this demo.',
      },
    ],
    contactSummary:
      'Neighborhood kitchen in {CITY} for dine-in reservations, takeaway, and team catering.',
    ownerOneLiner:
      'Stops missed dinner-rush calls by letting an AI host book tables and log dietary notes 24/7.',
  },
  {
    id: 'law-finance',
    number: 5,
    mode: 'website',
    category: 'Law / Accountant / Financial Advisor',
    businessType: 'Legal, Tax, and Financial Advisory Practice',
    brandName: 'ClearPath Legal and Finance',
    tagline: 'Trusted {CITY} Advisory Counsel',
    aiAgentJob:
      'Agent screens matter type & urgency, collects document checklist, books consults & routes complex cases',
    agenticAutomations:
      'Matter triage, document checklist extraction, consult slot matching, and advisor handoff brief',
    primaryColor: '#1E293B',
    secondaryColor: '#475569',
    accentLightBg: '#F8FAFC',
    heroHeadline: 'Clear answers. Book a consult today.',
    heroSubheadline:
      'Straightforward counsel on contracts, taxes, business setup, and planning in {CITY}. Our AI intake screens your matter, prepares document checklists, and books consults 24/7.',
    heroVisualKind: 'legal',
    todaySlots: ['Today, 2:00 PM', 'Tomorrow, 10:00 AM', 'Tomorrow, 3:30 PM'],
    services: [
      {
        id: 'free-consult',
        title: 'Free Consult',
        benefit: 'A focused intake call to map your options clearly.',
        automationTag: 'AI structures intake facts before the call',
        icon: 'calendar',
        jobHint: 'Initial consult to review my situation and next steps.',
      },
      {
        id: 'contracts',
        title: 'Contracts',
        benefit: 'Drafting and plain-language reviews for vendor, lease, and client agreements.',
        automationTag: 'Collects agreement type & deadline urgency',
        icon: 'file-text',
        jobHint: 'Need a service contract or commercial lease reviewed.',
      },
      {
        id: 'tax-help',
        title: 'Tax Help',
        benefit: 'Year-round tax planning, filings, and clean bookkeeping reviews.',
        automationTag: 'Sends tailored tax-document prep checklist',
        icon: 'briefcase',
        jobHint: 'Quarterly tax planning and small business filing.',
      },
      {
        id: 'business-setup',
        title: 'Business Setup',
        benefit: 'Entity formation, operating agreements, and compliance checklists.',
        automationTag: 'Extracts state filing goals & partner structure',
        icon: 'shield',
        jobHint: 'Setting up an LLC and clean accounting structure.',
      },
      {
        id: 'wills-family',
        title: 'Wills and Family',
        benefit: 'Structured estate plans, wills, and practical family documentation.',
        automationTag: 'Prepares confidential family-plan intake summary',
        icon: 'heart',
        jobHint: 'Updating a family will and beneficiary documents.',
      },
      {
        id: 'financial-planning',
        title: 'Financial Planning',
        benefit: 'Long-term cash flow, retirement, and risk planning built around your goals.',
        automationTag: 'Scores goal horizon & routes to senior advisor',
        icon: 'search',
        jobHint: 'Personal retirement and cash flow planning session.',
      },
    ],
    simulation: {
      sampleInput:
        '"Need a commercial lease contract reviewed before Friday in {CITY}."',
      triageSummary:
        'Detected Contracts · Matter: Commercial lease review · Urgency: Deadline-driven.',
      slotMatchSummary:
        'Matched next open consult slot (Today, 2:00 PM) and prepared lease-review doc checklist.',
      reminderSummary:
        'Consult confirmation queued with document checklist reminder ahead of meeting.',
      handoffSummary:
        'Confidential intake brief routed to senior advisor for human review and approval.',
    },
    illustrativeScenarios: [
      'Booked an initial consult online late Tuesday evening and had a clear plan in hand by Wednesday afternoon.',
      'No confusing jargon or weeks waiting for a callback. The AI intake collected our background details and document list before we met.',
      'Having an automatic reminder and checklist ahead of our tax review saved us hours of back-and-forth emails.',
    ],
    faqQuickAnswers: {
      price:
        'We share a transparent fee range after a quick intake review of your matter. Tell me what you need help with to schedule a consult.',
      timing:
        'Consultations run Monday to Saturday from 8am to 6pm, and AI intake booking stays active 24/7.',
      area: 'We meet clients in {CITY} in person or over secure video across the state.',
    },
    faqs: [
      {
        question: 'How fast does the AI assistant and team respond?',
        answer:
          'The AI assistant captures your intake details and locks consult options in seconds 24/7. Advisors review briefs promptly.',
      },
      {
        question: 'How do quotes and estimates work?',
        answer:
          'Share your topic in the quick quote tool and we provide a clear scope range during your intake call before engagement.',
      },
      {
        question: 'How do the AI automations handle after-hours requests?',
        answer:
          'Evening inquiries are triaged by matter type and urgency, matched to an open consult window, and sent with a document prep checklist.',
      },
      {
        question: 'What if I need to reschedule or change my request?',
        answer:
          'Use your confirmation notice or the chat assistant anytime to move your meeting to another slot.',
      },
      {
        question: 'When does a human step in instead of AI?',
        answer:
          'Whenever a request needs custom judgment, special approval, or personal review, the AI prepares a full summary and routes it cleanly to the team.',
      },
      {
        question: 'How and when is payment handled?',
        answer:
          'Payment terms are shared after scope confirmation. No payment or deposit is collected on this demo.',
      },
    ],
    contactSummary:
      'Trusted legal, tax, and financial advisory in {CITY} with structured AI intake and scheduling.',
    ownerOneLiner:
      'Turns late-night prospect searches into pre-qualified consult bookings with structured document checklists.',
  },
  {
    id: 'specialty-shop',
    number: 6,
    mode: 'website',
    category: 'Specialty Shop',
    businessType: 'Neighborhood Boutique and Specialty Store',
    brandName: 'The Corner Shop',
    tagline: 'Curated {CITY} Goods & Holds',
    aiAgentJob:
      'Agent checks item fit & pickup options, logs special order requests & sends pickup/follow-up prompts',
    agenticAutomations:
      'Item fit matching, counter-hold logging, special-order intake, and pickup reminder prompts',
    primaryColor: '#7F1D1D',
    secondaryColor: '#B45309',
    accentLightBg: '#FEF2F2',
    heroHeadline: 'Find it today. Pick it up today.',
    heroSubheadline:
      'Thoughtful everyday goods, custom orders, and local repair care in {CITY}. Our AI assistant checks item fit, logs counter holds, and tracks pickup readiness 24/7.',
    heroVisualKind: 'retail',
    todaySlots: ['Pickup Today, 1:00 PM', 'Pickup Today, 4:30 PM', 'Tomorrow, 10:00 AM'],
    services: [
      {
        id: 'in-store-pickup',
        title: 'In-Store Pickup',
        benefit: 'Reserve items online and pick them up wrapped and ready at the counter.',
        automationTag: 'Auto-logs shelf hold & sends counter-ready notice',
        icon: 'shopping-bag',
        jobHint: 'Hold an item for same-day counter pickup.',
      },
      {
        id: 'special-orders',
        title: 'Special Orders',
        benefit: 'Request hard-to-find sizes, colors, or custom seasonal items.',
        automationTag: 'Extracts color/size specs for supplier check',
        icon: 'tag',
        jobHint: 'Request a specific color or size not on the shelf.',
      },
      {
        id: 'gift-wrapping',
        title: 'Gift Wrapping',
        benefit: 'Hand-wrapped gifts with handwritten cards ready for your event.',
        automationTag: 'Captures gift note & occasion timing upfront',
        icon: 'sparkles',
        jobHint: 'Gift wrapping and card note for an upcoming birthday.',
      },
      {
        id: 'product-advice',
        title: 'Product Advice',
        benefit: 'Quick 1-on-1 guidance to match the right item to your needs.',
        automationTag: 'Guided AI fit & gift matching in seconds',
        icon: 'search',
        jobHint: 'Need help choosing the right gift or tool.',
      },
      {
        id: 'repairs',
        title: 'Repairs',
        benefit: 'Careful local tune-ups and small repairs that keep favorites lasting.',
        automationTag: 'Intake check & automated ready-for-pickup alert',
        icon: 'wrench',
        jobHint: 'Drop off an item for a quick repair check.',
      },
      {
        id: 'delivery',
        title: 'Delivery',
        benefit: 'Same-day courier drop-off within {CITY} neighborhoods.',
        automationTag: 'Checks {CITY} zone & schedules courier window',
        icon: 'truck',
        jobHint: 'Local gift delivery within the city today.',
      },
    ],
    simulation: {
      sampleInput:
        '"Can you wrap a housewarming gift set and hold it for counter pickup today at 4:30 PM?"',
      triageSummary:
        'Detected In-Store Pickup + Gift Wrapping · Occasion: Housewarming · Priority: Same-day.',
      slotMatchSummary:
        'Reserved counter pickup window (Today, 4:30 PM) and logged card message field.',
      reminderSummary:
        'Hold confirmation queued; pickup reminder scheduled ahead of store closing.',
      handoffSummary:
        'Counter prep ticket created with gift note and wrapping request for staff.',
    },
    illustrativeScenarios: [
      'Asked the AI if a gift set was on the shelf, reserved it in seconds, and picked it up wrapped on my way home.',
      'Love supporting a local shop that feels this effortless to coordinate with. Zero unanswered voicemails.',
      'Booked a quick drop-off for a repair and got an automated pickup notice the moment it was ready.',
    ],
    faqQuickAnswers: {
      price:
        'Item ranges and repair estimates are confirmed as soon as we verify stock or inspect the item. Tell me what you are looking for.',
      timing:
        'In-store pickup and consultations run Monday to Saturday, 8am to 6pm, with 24/7 AI holds.',
      area: 'Our shop serves all of {CITY} with same-day local courier delivery.',
    },
    faqs: [
      {
        question: 'How fast does the AI assistant and team respond?',
        answer:
          'The AI assistant handles item questions and hold requests in seconds 24/7. Store staff verify shelf stock promptly.',
      },
      {
        question: 'How do quotes and estimates work?',
        answer:
          'For custom orders and repairs, send a short note in the quote tool and our staff confirms scope right away.',
      },
      {
        question: 'How do the AI automations handle after-hours requests?',
        answer:
          'After hours, the assistant logs special-order specs, reserves morning pickup slots, and prepares a counter ticket.',
      },
      {
        question: 'What if I need to reschedule or change my request?',
        answer:
          'Message the assistant or use your confirmation notice anytime to extend or adjust your pickup hold.',
      },
      {
        question: 'When does a human step in instead of AI?',
        answer:
          'Whenever a request needs custom judgment, special approval, or personal review, the AI prepares a full summary and routes it cleanly to the team.',
      },
      {
        question: 'How and when is payment handled?',
        answer:
          'Payment terms are shared after scope confirmation. No payment or deposit is collected on this demo.',
      },
    ],
    contactSummary:
      'Independent neighborhood shop in {CITY} offering AI-assisted holds, gift prep, and local delivery.',
    ownerOneLiner:
      'Answers stock questions after hours and locks in-store holds before shoppers buy elsewhere.',
  },
  {
    id: 'ecommerce-store',
    number: 7,
    mode: 'website',
    category: 'E-commerce / Shopify Store',
    businessType: 'Direct-to-Consumer Online Store',
    brandName: 'Prime Store',
    tagline: 'Fast {CITY} Order Dispatch',
    aiAgentJob:
      'Agent guides sizing & product match, automates order/return step lookup & triggers cart/support follow-up',
    agenticAutomations:
      'Guided sizing match, order/return workflow lookup, local dispatch scheduling, and support handoff',
    primaryColor: '#111827',
    secondaryColor: '#2563EB',
    accentLightBg: '#F1F5F9',
    heroHeadline: 'Shop smart. Delivered fast.',
    heroSubheadline:
      'Curated daily gear, clean sizing support, and instant order help in {CITY} and nationwide. Our AI agent matches sizes, looks up order steps, and schedules pickup 24/7.',
    heroVisualKind: 'ecommerce',
    todaySlots: ['Dispatch Today, 2:00 PM', 'Local Pickup, 4:30 PM', 'Priority Next-Day'],
    services: [
      {
        id: 'best-sellers',
        title: 'Best Sellers',
        benefit: 'Our most-requested everyday essentials stocked and ready to ship.',
        automationTag: 'AI matches top picks to customer use case',
        icon: 'sparkles',
        jobHint: 'Looking for top-rated everyday items in stock.',
      },
      {
        id: 'new-arrivals',
        title: 'New Arrivals',
        benefit: 'Fresh seasonal releases added with detailed fit and care notes.',
        automationTag: 'Sends restock & drop alerts automatically',
        icon: 'tag',
        jobHint: 'Want early access or details on new seasonal drops.',
      },
      {
        id: 'track-order',
        title: 'Track Order',
        benefit: 'Instant dispatch updates and local delivery window checks.',
        automationTag: 'Automated order-step lookup & carrier status',
        icon: 'truck',
        jobHint: 'Check dispatch timing on a recent order.',
      },
      {
        id: 'returns',
        title: 'Returns',
        benefit: 'Simple exchanges and return label scheduling with zero hassle.',
        automationTag: 'Self-serve exchange sizing & label workflow',
        icon: 'clock',
        jobHint: 'Exchange an item for a different size.',
      },
      {
        id: 'size-guide',
        title: 'Size Guide',
        benefit: 'Quick fit guidance so you order the right option the first time.',
        automationTag: 'Interactive fit recommendation engine',
        icon: 'search',
        jobHint: 'Need sizing advice before placing an order.',
      },
      {
        id: 'customer-help',
        title: 'Customer Help',
        benefit: 'Real answers on materials, care, and bulk gift orders.',
        automationTag: 'Escalates complex claims to support specialist',
        icon: 'shopping-bag',
        jobHint: 'Question about bundle options or care instructions.',
      },
    ],
    simulation: {
      sampleInput:
        '"Need help picking a travel pack size and scheduling same-day local pickup in {CITY}."',
      triageSummary:
        'Detected Size Guide + Local Pickup · Use case: Travel pack · Fulfillment: {CITY} pickup.',
      slotMatchSummary:
        'Matched sizing recommendation and reserved warehouse pickup slot (Today, 4:30 PM).',
      reminderSummary:
        'Order summary & pickup notice queued; follow-up sizing check scheduled post-pickup.',
      handoffSummary:
        'Fulfillment ticket drafted with chosen size spec and routed to local dispatch.',
    },
    illustrativeScenarios: [
      'Asked the AI assistant for sizing help at midnight, got a clear answer in seconds, and my order fit right out of the box.',
      'Needed to swap a delivery window while traveling and handled the whole update inside the chat without waiting on email.',
      'Fast dispatch and clear automated updates from confirmation to doorstep delivery.',
    ],
    faqQuickAnswers: {
      price:
        'Item ranges, bundle options, and shipping quotes are confirmed once you choose what you need. Ask about any item to get started.',
      timing:
        'Orders placed before cutoff ship same day Monday to Saturday, and our AI support assistant replies 24/7.',
      area: 'We offer same-day local dispatch across {CITY} plus tracked nationwide shipping.',
    },
    faqs: [
      {
        question: 'How fast does the AI assistant and team respond?',
        answer:
          'The AI assistant resolves sizing, order, and return questions in seconds 24/7. Fulfillment specialists handle exceptions promptly.',
      },
      {
        question: 'How do quotes and estimates work?',
        answer:
          'For bundle or custom orders, share what you need in the quick quote tool and receive an instant range confirmation.',
      },
      {
        question: 'How do the AI automations handle after-hours requests?',
        answer:
          'Overnight sizing chats, return requests, and local pickup holds are logged automatically so morning dispatch moves without delay.',
      },
      {
        question: 'What if I need to reschedule or change my request?',
        answer:
          'Update your delivery slot or exchange preference anytime through your confirmation notice or chat.',
      },
      {
        question: 'When does a human step in instead of AI?',
        answer:
          'Whenever a request needs custom judgment, special approval, or personal review, the AI prepares a full summary and routes it cleanly to the team.',
      },
      {
        question: 'How and when is payment handled?',
        answer:
          'Payment terms are shared after scope confirmation. No payment or deposit is collected on this demo.',
      },
    ],
    contactSummary:
      'Direct-to-consumer store delivering reliable everyday goods from {CITY} with 24/7 AI support.',
    ownerOneLiner:
      'Stops cart abandonment by resolving sizing, stock, and order-tracking questions in seconds.',
  },
  {
    id: 'single-real-estate-agent',
    number: 9,
    mode: 'website',
    category: 'Single Real Estate Agent',
    businessType: 'Dedicated Local Real Estate Advisor',
    brandName: 'Your Local Agent - Prime Homes',
    tagline: 'Personal {CITY} Home Advisor',
    aiAgentJob:
      'Agent qualifies leads, sends property/area matches, books viewings & runs automated check-in follow-ups',
    agenticAutomations:
      'Lead qualification, neighborhood matching, private calendar booking, and automated check-ins',
    primaryColor: '#0F766E',
    secondaryColor: '#1E293B',
    accentLightBg: '#F0FDFA',
    heroHeadline: 'Your home search, handled smoothly.',
    heroSubheadline:
      'One dedicated local advisor guiding your purchase or sale in {CITY}. Our AI assistant qualifies criteria, matches areas, and locks private viewings 24/7.',
    heroImage: '/src/assets/images/hero_real_estate_home_1795797274827.jpg',
    heroVisualKind: 'photo',
    todaySlots: ['Today, 1:00 PM', 'Today, 4:30 PM', 'Tomorrow, 10:00 AM'],
    services: [
      {
        id: 'buyers-guide',
        title: 'Buyers Guide',
        benefit: 'Step-by-step tour planning, offer prep, and inspection checklists.',
        automationTag: 'Qualifies target beds, commute & timeline',
        icon: 'home',
        jobHint: 'Planning to buy a home in the coming months.',
      },
      {
        id: 'sellers-guide',
        title: 'Sellers Guide',
        benefit: 'Pre-listing prep plan designed to attract serious local buyers.',
        automationTag: 'Generates pre-listing prep checklist & slot',
        icon: 'key',
        jobHint: 'Preparing my home for market this season.',
      },
      {
        id: 'home-valuation',
        title: 'Home Valuation',
        benefit: 'Street-level market review using current neighborhood comparables.',
        automationTag: 'Captures property specs for street-comp brief',
        icon: 'search',
        jobHint: 'Request a walkthrough and current market valuation.',
      },
      {
        id: 'private-viewings',
        title: 'Private Viewings',
        benefit: 'One-on-one property tours scheduled around your calendar.',
        automationTag: 'Auto-syncs private viewing slot & reminders',
        icon: 'calendar',
        jobHint: 'Tour homes in my target neighborhood.',
      },
      {
        id: 'area-guide',
        title: 'Area Guide',
        benefit: 'Honest insights on commute times, parks, and neighborhood blocks.',
        automationTag: 'Instant neighborhood comparison by lifestyle',
        icon: 'briefcase',
        jobHint: 'Comparing neighborhoods across {CITY}.',
      },
      {
        id: 'mortgage-intro',
        title: 'Mortgage Intro',
        benefit: 'Warm introductions to responsive local loan officers.',
        automationTag: 'Pre-screens readiness & prepares lender intro',
        icon: 'file-text',
        jobHint: 'Need a pre-approval intro before touring.',
      },
    ],
    simulation: {
      sampleInput:
        '"Relocating to {CITY}, want to compare two neighborhoods and tour homes tomorrow."',
      triageSummary:
        'Detected Area Guide + Private Viewings · Intent: Relocation buyer · Priority: Active.',
      slotMatchSummary:
        'Matched morning viewing window (Tomorrow, 10:00 AM) and prepared neighborhood comparison.',
      reminderSummary:
        'Tour briefing queued; automated check-in reminder scheduled ahead of arrival.',
      handoffSummary:
        'Lead dossier created with relocation timeline and preferred pockets for personal follow-up.',
    },
    illustrativeScenarios: [
      'Working with a single dedicated agent whose AI assistant responded in minutes made relocating to {CITY} stress-free.',
      'I booked a neighborhood tour from my phone while at work and walked through matched homes the next morning.',
      'Clear updates at every step, automatic viewing reminders, and honest advice on every property we toured.',
    ],
    faqQuickAnswers: {
      price:
        'Initial buyer tours, area guides, and home valuations have clear terms explained upfront before you commit to anything.',
      timing:
        'Private tours and calls run Monday to Saturday, 8am to 6pm, and AI booking works 24/7.',
      area: 'I specialize in neighborhoods throughout {CITY}. Tell me which pockets you are considering.',
    },
    faqs: [
      {
        question: 'How fast does the AI assistant and team respond?',
        answer:
          'The AI assistant answers area questions and books viewing slots in seconds 24/7 while I am with clients.',
      },
      {
        question: 'How do quotes and estimates work?',
        answer:
          'Request your valuation or buyer consult in 30 seconds and receive a straightforward breakdown during your call.',
      },
      {
        question: 'How do the AI automations handle after-hours requests?',
        answer:
          'Evening inquiries are qualified by timeline and preferred pockets, then booked straight into open viewing slots.',
      },
      {
        question: 'What if I need to reschedule or change my request?',
        answer:
          'Use your confirmation notice or message the chat assistant anytime to adjust your tour slot.',
      },
      {
        question: 'When does a human step in instead of AI?',
        answer:
          'Whenever a request needs custom judgment, special approval, or personal review, the AI prepares a full summary and routes it cleanly to the team.',
      },
      {
        question: 'How and when is payment handled?',
        answer:
          'Payment terms are shared after scope confirmation. No payment or deposit is collected on this demo.',
      },
    ],
    contactSummary:
      'Dedicated personal representation for home buyers and sellers across {CITY} backed by 24/7 AI intake.',
    ownerOneLiner:
      'Lets solo agents capture, qualify, and book leads automatically even while showing properties.',
  },
  {
    id: 'salon-spa',
    number: 11,
    mode: 'website',
    category: 'Boutique / Salon / Spa',
    businessType: 'Hair Salon and Wellness Spa',
    brandName: 'Glow Studio',
    tagline: 'Modern {CITY} Salon & Spa',
    aiAgentJob:
      'Agent matches services/add-ons, books appointments, handles rescheduling rules & sends reminders',
    agenticAutomations:
      'Treatment matching, duration-aware slot booking, rescheduling rules, and automated reminders',
    primaryColor: '#BE185D',
    secondaryColor: '#DB2777',
    accentLightBg: '#FDF2F8',
    heroHeadline: 'Book your appointment in 60 seconds.',
    heroSubheadline:
      'Precision haircuts, color, facials, and relaxing spa care in {CITY}. Our AI assistant matches treatments, checks stylist windows, and books slots 24/7.',
    heroImage: '/src/assets/images/hero_salon_studio_1795797275028.jpg',
    heroVisualKind: 'photo',
    todaySlots: ['Today, 12:30 PM', 'Today, 3:45 PM', 'Tomorrow, 10:15 AM'],
    services: [
      {
        id: 'haircut-colour',
        title: 'Haircut and Colour',
        benefit: 'Tailored cuts, dimensional color, and healthy gloss treatments.',
        automationTag: 'Matches session length to color & cut combo',
        icon: 'sparkles',
        jobHint: 'Haircut with root touch-up or gloss treatment.',
      },
      {
        id: 'facial',
        title: 'Facial',
        benefit: 'Custom hydrating and calming facials tailored to your skin goals.',
        automationTag: 'Screens skin goals & pre-visit care rules',
        icon: 'heart',
        jobHint: 'Deep hydration facial for sensitive skin.',
      },
      {
        id: 'mani-pedi',
        title: 'Manicure and Pedicure',
        benefit: 'Clean nail shaping, cuticle care, and long-wear polish finishes.',
        automationTag: 'Pairs nail station timing & add-on notes',
        icon: 'clock',
        jobHint: 'Classic manicure and spa pedicure combo.',
      },
      {
        id: 'massage',
        title: 'Massage',
        benefit: 'Targeted deep-tissue or relaxation massage to ease tight shoulders.',
        automationTag: 'Collects pressure preference ahead of arrival',
        icon: 'shield',
        jobHint: 'Relaxation massage session for neck and back.',
      },
      {
        id: 'bridal',
        title: 'Bridal',
        benefit: 'Trial sessions and calm event-day hair and skin preparation.',
        automationTag: 'Coordinates bridal trial timeline & stylist handoff',
        icon: 'calendar',
        jobHint: 'Bridal hair and skincare trial consultation.',
      },
      {
        id: 'membership',
        title: 'Membership',
        benefit: 'Monthly self-care visits with priority booking windows.',
        automationTag: 'Automated monthly visit reminder & slot hold',
        icon: 'key',
        jobHint: 'Interested in monthly blowouts or facial visits.',
      },
    ],
    simulation: {
      sampleInput:
        '"Want a haircut plus gloss refresh this afternoon in {CITY} if a stylist is free."',
      triageSummary:
        'Detected Haircut and Colour · Add-on: Gloss refresh · Duration matched to afternoon block.',
      slotMatchSummary:
        'Matched stylist chair window (Today, 3:45 PM) and logged color history prep prompt.',
      reminderSummary:
        'Confirmation queued with prep note; day-before reminder and easy reschedule link set.',
      handoffSummary:
        'Stylist brief prepared with service combo and gloss request before guest arrival.',
    },
    illustrativeScenarios: [
      'Booked a Friday afternoon facial while waiting for coffee. The AI matched the right skin treatment and locked my slot.',
      'The assistant helped me match the right color service and locked my Saturday slot in under a minute.',
      'Clean studio, friendly stylists, and automated reminders made rescheduling effortless once when work ran late.',
    ],
    faqQuickAnswers: {
      price:
        'Treatment quotes depend on hair length, color steps, or session time. Share what you want done and we will provide a clear range.',
      timing:
        'Studio appointments run Monday to Saturday, 8am to 6pm, and AI booking stays active 24/7.',
      area: 'Our studio welcomes guests from across {CITY} with easy neighborhood parking.',
    },
    faqs: [
      {
        question: 'How fast does the AI assistant and team respond?',
        answer:
          'The AI assistant matches treatments and open chairs in seconds 24/7. Front-desk coordinators confirm special requests promptly.',
      },
      {
        question: 'How do quotes and estimates work?',
        answer:
          'Choose your treatment in the quick tool to preview options. Your stylist confirms exact timing and quote before starting.',
      },
      {
        question: 'How do the AI automations handle after-hours requests?',
        answer:
          'After hours, guests can match services, pick open next-day chairs, and receive automatic prep reminders.',
      },
      {
        question: 'What if I need to reschedule or change my request?',
        answer:
          'Use your confirmation notice or message our chat assistant anytime to move your appointment smoothly.',
      },
      {
        question: 'When does a human step in instead of AI?',
        answer:
          'Whenever a request needs custom judgment, special approval, or personal review, the AI prepares a full summary and routes it cleanly to the team.',
      },
      {
        question: 'How and when is payment handled?',
        answer:
          'Payment terms are shared after scope confirmation. No payment or deposit is collected on this demo.',
      },
    ],
    contactSummary:
      'Boutique salon and wellness studio in {CITY} with 24/7 AI treatment matching and booking.',
    ownerOneLiner:
      'Keeps stylists focused on guests while AI automations fill empty chairs and stop no-shows.',
  },
  {
    id: 'gym-fitness',
    number: 13,
    mode: 'website',
    category: 'Gym / Fitness',
    businessType: 'Strength, Conditioning, and Personal Training Club',
    brandName: 'Prime Fitness Club',
    tagline: 'Coaching & Classes in {CITY}',
    aiAgentJob:
      'Agent matches fitness goals & class times, books trials/tours & triggers automated visit reminders',
    agenticAutomations:
      'Goal-to-class matching, trial slot reservation, coach intro routing, and visit reminder triggers',
    primaryColor: '#111827',
    secondaryColor: '#65A30D',
    accentLightBg: '#F7FEE7',
    heroHeadline: 'Start your trial in 60 seconds.',
    heroSubheadline:
      'Coach-led group classes, personal training, and clean recovery spaces in {CITY}. Our AI assistant matches your goals to classes and books trial sessions 24/7.',
    heroVisualKind: 'fitness',
    todaySlots: ['Class Today, 5:30 PM', 'Intro Today, 6:30 PM', 'Morning Tomorrow, 7:30 AM'],
    services: [
      {
        id: 'personal-training',
        title: 'Personal Training',
        benefit: 'Structured 1-on-1 coaching built around your strength and mobility.',
        automationTag: 'Matches goal profile to coach intro slot',
        icon: 'dumbbell',
        jobHint: 'Want a 1-on-1 coaching intro and movement check.',
      },
      {
        id: 'group-classes',
        title: 'Group Classes',
        benefit: 'Small-group conditioning sessions with coach feedback every rep.',
        automationTag: 'Live spot matching & pre-class arrival reminder',
        icon: 'clock',
        jobHint: 'Reserve a spot in an evening conditioning class.',
      },
      {
        id: 'yoga',
        title: 'Yoga',
        benefit: 'Guided mobility and breath sessions to balance heavy training days.',
        automationTag: 'Recommends recovery classes based on schedule',
        icon: 'heart',
        jobHint: 'Looking for an evening flexibility and recovery class.',
      },
      {
        id: 'strength',
        title: 'Strength',
        benefit: 'Progressive barbell and kettlebell programs for every fitness level.',
        automationTag: 'Screens experience level for coach onboarding',
        icon: 'shield',
        jobHint: 'Beginner-friendly strength fundamentals session.',
      },
      {
        id: 'nutrition-plan',
        title: 'Nutrition Plan',
        benefit: 'Practical daily meal habits tailored to your schedule.',
        automationTag: 'Captures schedule habits ahead of consult',
        icon: 'sparkles',
        jobHint: 'Nutrition check-in alongside weekly workouts.',
      },
      {
        id: 'membership',
        title: 'Membership',
        benefit: 'Flexible access options starting with a no-pressure trial visit.',
        automationTag: 'Automated tour & trial pass confirmation',
        icon: 'key',
        jobHint: 'Tour the gym and try an introductory class.',
      },
    ],
    simulation: {
      sampleInput:
        '"Beginner wanting strength fundamentals after work around 5:30 PM in {CITY}."',
      triageSummary:
        'Detected Strength + Group Classes · Experience: Beginner · Preferred window: Evening.',
      slotMatchSummary:
        'Matched beginner-friendly evening session (Today, 5:30 PM) with coach intro note.',
      reminderSummary:
        'Trial pass queued with parking & gear checklist; automated reminder set ahead of class.',
      handoffSummary:
        'Coach onboarding card created so trainer greets the member with beginner notes.',
    },
    illustrativeScenarios: [
      'Claimed my intro class at 10pm after work and walked into a welcoming, well-organized session the next afternoon.',
      'The AI answered my beginner questions right away without pushy sales calls, so I actually showed up.',
      'Clean equipment, supportive coaches, and automated reminders that keep my training week consistent.',
    ],
    faqQuickAnswers: {
      price:
        'Trial visits let you experience a session first, and membership or coaching options are shared clearly during your visit with zero pressure.',
      timing:
        'Classes and coaching intros run Monday to Saturday, 8am to 6pm in this demo, with 24/7 AI class booking.',
      area: 'Our club serves members across {CITY} with dedicated parking and shower suites.',
    },
    faqs: [
      {
        question: 'How fast does the AI assistant and team respond?',
        answer:
          'The AI assistant matches your goals to open trial slots in seconds 24/7. Coaching staff confirm intro details promptly.',
      },
      {
        question: 'How do quotes and estimates work?',
        answer:
          'Pick your training interest in the quick tool and we match you with the right trial or coaching option.',
      },
      {
        question: 'How do the AI automations handle after-hours requests?',
        answer:
          'Late-night trial signups are matched to morning or evening classes immediately and sent with what-to-bring reminders.',
      },
      {
        question: 'What if I need to reschedule or change my request?',
        answer:
          'Switch your class or intro session anytime via your confirmation notice or chat assistant.',
      },
      {
        question: 'When does a human step in instead of AI?',
        answer:
          'Whenever a request needs custom judgment, special approval, or personal review, the AI prepares a full summary and routes it cleanly to the team.',
      },
      {
        question: 'How and when is payment handled?',
        answer:
          'Payment terms are shared after scope confirmation. No payment or deposit is collected on this demo.',
      },
    ],
    contactSummary:
      'Supportive strength, conditioning, and personal coaching club in {CITY} with 24/7 AI trial booking.',
    ownerOneLiner:
      'Turns late-night fitness interest into booked trial sessions with automated coach handoffs.',
  },
  {
    id: 'car-auto',
    number: 14,
    mode: 'website',
    category: 'Car Dealership / Auto Service',
    businessType: 'Auto Service Center and Vehicle Sales',
    brandName: 'Prime Auto',
    tagline: 'Trusted {CITY} Auto Service',
    aiAgentJob:
      'Agent triages service vs. vehicle/trade-in inquiries, books bay/test-drive slots & sends reminders',
    agenticAutomations:
      'Service vs sales triage, bay & test-drive scheduling, symptom intake brief, and pickup alerts',
    primaryColor: '#991B1B',
    secondaryColor: '#374151',
    accentLightBg: '#FEF2F2',
    heroHeadline: 'Book your service. Drive same day.',
    heroSubheadline:
      'Honest maintenance, brake checks, tire service, and vetted vehicles in {CITY}. Our AI assistant triages service vs. vehicle inquiries and locks bay slots 24/7.',
    heroVisualKind: 'auto',
    todaySlots: ['Bay Today, 1:00 PM', 'Bay Today, 3:30 PM', 'Bay Tomorrow, 8:30 AM'],
    services: [
      {
        id: 'car-service',
        title: 'Car Service',
        benefit: 'Multi-point factory maintenance to keep your vehicle reliable.',
        automationTag: 'Logs mileage interval & prepares bay checklist',
        icon: 'car',
        jobHint: 'Scheduled mileage check and fluid inspection.',
      },
      {
        id: 'oil-change',
        title: 'Oil Change',
        benefit: 'Fast synthetic oil and filter service while you wait.',
        automationTag: 'Express bay slot matching + ready text alert',
        icon: 'droplet',
        jobHint: 'Full synthetic oil and filter change.',
      },
      {
        id: 'brake-check',
        title: 'Brake Check',
        benefit: 'Pad, rotor, and fluid safety inspections with clear findings.',
        automationTag: 'Flags noise/safety symptoms for priority bay',
        icon: 'shield',
        jobHint: 'Squeaking brakes or vibration when stopping.',
      },
      {
        id: 'tyre-service',
        title: 'Tyre Service',
        benefit: 'Rotations, balancing, alignment checks, and fresh tire fitting.',
        automationTag: 'Checks tire size & balances workshop load',
        icon: 'wrench',
        jobHint: 'Tire rotation and pressure warning light check.',
      },
      {
        id: 'buy-car',
        title: 'Buy a Car',
        benefit: 'Inspected pre-owned vehicles with no-pressure test drives.',
        automationTag: 'Qualifies vehicle type & books test-drive slot',
        icon: 'key',
        jobHint: 'Schedule a test drive for a family SUV.',
      },
      {
        id: 'trade-in',
        title: 'Trade-In Valuation',
        benefit: 'Same-day in-person vehicle appraisal with clear terms.',
        automationTag: 'Collects model/year/mileage for appraisal desk',
        icon: 'search',
        jobHint: 'Appraise my current sedan for a trade-in.',
      },
    ],
    simulation: {
      sampleInput:
        '"Brakes squeaking when stopping in {CITY}, need a safety check and oil change today."',
      triageSummary:
        'Detected Brake Check + Oil Change · Safety priority: Elevated · Combined bay job.',
      slotMatchSummary:
        'Matched combined service bay (Today, 1:00 PM) and prepared inspection intake sheet.',
      reminderSummary:
        'Drop-off confirmation queued; automated status & pickup reminder workflow scheduled.',
      handoffSummary:
        'Service advisor brief created with brake symptom notes before keys are handed over.',
    },
    illustrativeScenarios: [
      'Booked a brake check on my phone when a warning light came on, dropped the car off at 1pm, and drove home before dinner.',
      'No endless hold music just to schedule an oil change. Got a clear quote check and an exact pickup notice.',
      'Booked a test drive and trade-in check together in one slot. Straightforward team from arrival to handoff.',
    ],
    faqQuickAnswers: {
      price:
        'We provide an upfront service quote range once we know your vehicle and issue, and confirm before any work starts.',
      timing:
        'Service bays and test drives run Monday to Saturday, 8am to 6pm, with 24/7 AI booking.',
      area: 'Our workshop and showroom serve drivers across {CITY} and surrounding suburbs.',
    },
    faqs: [
      {
        question: 'How fast does the AI assistant and team respond?',
        answer:
          'The AI assistant books service bays and test drives in seconds 24/7. Service advisors confirm bay readiness promptly.',
      },
      {
        question: 'How do quotes and estimates work?',
        answer:
          'Answer three quick questions to preview your estimate flow. Your advisor confirms exact parts and labor before touching the car.',
      },
      {
        question: 'How do the AI automations handle after-hours requests?',
        answer:
          'Overnight breakdown or maintenance requests are triaged by symptom and locked into first-morning service bays.',
      },
      {
        question: 'What if I need to reschedule or change my request?',
        answer:
          'Use your confirmation message or chat assistant anytime to move your drop-off window.',
      },
      {
        question: 'When does a human step in instead of AI?',
        answer:
          'Whenever a request needs custom judgment, special approval, or personal review, the AI prepares a full summary and routes it cleanly to the team.',
      },
      {
        question: 'How and when is payment handled?',
        answer:
          'Payment terms are shared after scope confirmation. No payment or deposit is collected on this demo.',
      },
    ],
    contactSummary:
      'Full-service auto workshop and inspected vehicle showroom in {CITY} with 24/7 AI bay booking.',
    ownerOneLiner:
      'Keeps service bays and showroom calendars full by triaging drivers and booking visits 24/7.',
  },
  // AUDIT / DASHBOARD SAMPLES (Categories 10, 12, 15)
  {
    id: 'retail-audit-dashboard',
    number: 10,
    mode: 'dashboard',
    category: 'Big Retailer / Supermarket Audit',
    businessType: 'Retail Operations and Catalog Audit',
    brandName: 'Prime Mart Audit Dashboard',
    tagline: 'Agentic Catalog Audit ({CITY})',
    aiAgentJob:
      'Agent flags pricing/stock/catalog anomalies, ranks fix impact & explains remediation steps interactively',
    agenticAutomations:
      'POS vs web price parity scan, low-stock buffer triggers, and catalog spec validation',
    primaryColor: '#14532D',
    secondaryColor: '#65A30D',
    accentLightBg: '#F7FEE7',
    heroHeadline: 'Catch pricing, stock, and listing gaps fast.',
    heroSubheadline:
      'Agentic retail audit workspace flagging pricing mismatches, shelf stockout risks, and incomplete listings across {CITY} store channels.',
    heroVisualKind: 'retail',
    todaySlots: [],
    services: [],
    simulation: {
      sampleInput:
        '"Audit flagged SKU-4410 price mismatch and SKU-1082 dairy cooler zero-stock risk."',
      triageSummary:
        'Agent scanned POS vs online catalog rules and prioritized High severity revenue-leak SKUs.',
      slotMatchSummary:
        'Matched affected SKUs to store aisles and generated exact POS sync & buffer rules.',
      reminderSummary:
        'Scheduled nightly price-parity check and instant out-of-stock pause alert.',
      handoffSummary:
        'Prepared step-by-step fix queue for store catalog manager approval.',
    },
    illustrativeScenarios: [],
    faqQuickAnswers: {
      price:
        'Click any finding row to inspect root cause, automated agent action, and step-by-step remediation.',
      timing:
        'Audit checks run ahead of daily store restocks and online catalog syncs.',
      area: 'Covers online storefront listings and regional store inventory across {CITY}.',
    },
    faqs: [],
    contactSummary:
      'Actionable store catalog and pricing audit built for supermarket and multi-aisle retail teams.',
    ownerOneLiner:
      'Surfaces pricing errors, stockout risks, and missing listings with autonomous AI remediation steps.',
    auditChecks: [
      'Price Mismatch Check',
      'Stockout Risk Check',
      'Missing Spec Check',
      'Category Health Check',
      'Promo Sync Check',
      'Reorder Queue Check',
    ],
    auditSections: [
      'Price Mismatch Check',
      'Stockout Risk Check',
      'Missing Spec Check',
      'Top Fixes This Week',
    ],
    auditSummaryText:
      'Review active catalog issues prioritized by severity. Filter by High, Medium, or Low, search any SKU or aisle, and click Ask AI to inspect agent actions and fixes.',
    findings: [
      {
        id: 'RM-101',
        severity: 'High',
        category: 'Price Mismatch Check',
        whatIsWrong: 'Online unit price differs from shelf tag at checkout.',
        whereItIs: 'Produce Aisle, Organic Avocado Pack (SKU-4410)',
        whyItMatters:
          'Customers abandon pickup baskets or dispute charges at the register when online and shelf prices conflict.',
        howToFix:
          'Sync POS master price table to the web storefront feed and lock automatic nightly reconciliation.',
        agentAction:
          'Agent flagged POS vs storefront price delta, paused mismatch promotion, and drafted price-sync patch for approval.',
        preventionNote:
          'An automated nightly price-parity check flags any POS vs storefront delta before store opening.',
        aiSummary:
          'This price error happens when store POS promotions update locally without pushing to the online pickup feed. Re-syncing the POS price rule resolves checkout conflicts immediately.',
      },
      {
        id: 'RM-102',
        severity: 'High',
        category: 'Stockout Risk Check',
        whatIsWrong: 'Top-selling milk SKU shows Available online while backroom count is zero.',
        whereItIs: 'Dairy Cooler, Whole Milk Gallon (SKU-1082)',
        whyItMatters:
          'Pickers must substitute or cancel items after the customer already booked a delivery slot.',
        howToFix:
          'Set a safety buffer threshold on fast-moving dairy items and auto-hide online once shelf count drops below buffer.',
        agentAction:
          'Agent detected zero backroom count, queued temporary online hide rule, and alerted dairy lead.',
        preventionNote:
          'Low-stock automation pauses online ordering automatically as soon as cooler inventory crosses your reserve limit.',
        aiSummary:
          'Fast-moving perishables need a safety stock buffer. Setting an automatic reserve threshold prevents customers from ordering out-of-stock gallons during peak hours.',
      },
      {
        id: 'RM-103',
        severity: 'High',
        category: 'Promo Sync Check',
        whatIsWrong: 'Multi-buy bundle discount fails to apply on mobile pickup checkout.',
        whereItIs: 'Beverages, Sparkling Water Pack Bundle (SKU-2914)',
        whyItMatters:
          'Shoppers remove items from their cart when advertised weekly deal savings fail to appear.',
        howToFix:
          'Map the weekly circular promo ID directly to the mobile cart discount engine and test a multi-pack checkout.',
        agentAction:
          'Agent simulated mobile cart checkout, caught missing promo mapping, and isolated the circular rule ID.',
        preventionNote:
          'A pre-publish promo validation check tests every weekly circular item against live cart rules before flyers go live.',
        aiSummary:
          'The weekly deal tag displays on the product card, but the promo ID was never linked to the mobile cart rule. Linking the promo rule fixes checkout savings instantly.',
      },
      {
        id: 'RM-104',
        severity: 'Medium',
        category: 'Missing Spec Check',
        whatIsWrong: 'Allergen and ingredient table missing on bakery product pages.',
        whereItIs: 'In-Store Bakery, Sourdough Country Loaf (SKU-3120)',
        whyItMatters:
          'Customers with dietary restrictions skip purchasing when gluten or nut details are missing.',
        howToFix:
          'Import standardized bakery nutrition labels into the catalog CMS and require allergen fields before publishing.',
        agentAction:
          'Agent scanned published bakery SKUs, identified missing allergen block, and matched supplier sheet.',
        preventionNote:
          'Catalog validation blocks incomplete fresh-bakery drafts from publishing until allergen fields are populated.',
        aiSummary:
          'Shoppers rely on allergen tags before adding fresh bakery items to pickup orders. Importing the nutrition block from your bakery supplier sheet resolves buyer hesitation.',
      },
      {
        id: 'RM-105',
        severity: 'Medium',
        category: 'Category Health Check',
        whatIsWrong: 'Weekend grill charcoal stocked in aisle display but unmapped in pickup system.',
        whereItIs: 'Seasonal Endcap, Hardwood Briquettes (SKU-7741)',
        whyItMatters:
          'Online shoppers search for seasonal items and assume the store does not carry them.',
        howToFix:
          'Assign seasonal endcap bin locations to the picker app so online inventory reflects floor stock.',
        agentAction:
          'Agent cross-checked floor display manifest with picker map and flagged unmapped endcap bin.',
        preventionNote:
          'Weekly endcap scans ensure promotional floor displays automatically sync with pickup picker maps.',
        aiSummary:
          'Seasonal endcaps often bypass main aisle mapping. Adding the endcap bin code makes the item searchable online and gives pickers the exact shelf location.',
      },
      {
        id: 'RM-106',
        severity: 'Low',
        category: 'Reorder Queue Check',
        whatIsWrong: 'Unit weight missing from fresh herb product titles.',
        whereItIs: 'Produce Aisle, Fresh Cilantro & Basil Bunches (SKU-4590)',
        whyItMatters:
          'Shoppers cannot tell whether they are ordering a single bunch or a bulk pack.',
        howToFix:
          'Standardize product titles to include pack weight or bunch count across all fresh produce items.',
        agentAction:
          'Agent normalized bunch-count title suggestions for produce catalog review.',
        preventionNote:
          'Title templates enforce unit labels on every new produce SKU added to the catalog.',
        aiSummary:
          'Adding clear unit labels eliminates guesswork for pickup shoppers and reduces support messages.',
      },
    ],
    secondaryRows: {
      title: 'Top Fixes This Week by Store Area',
      rows: [
        {label: 'Produce & Fresh Bakery', detail: 'Sync unit weights and allergen tables', status: 'Attention'},
        {label: 'Dairy & Cold Chain', detail: 'Enable low-stock safety buffer rule', status: 'Delayed'},
        {label: 'Weekly Deal Promotions', detail: 'Link mobile cart promo IDs', status: 'Attention'},
        {label: 'Pantry & Household Aisles', detail: 'Catalog titles and barcodes verified', status: 'On Track'},
      ],
    },
  },
  {
    id: 'saas-docs-audit',
    number: 12,
    mode: 'dashboard',
    category: 'SaaS QA / Docs Audit',
    businessType: 'Product QA and Documentation Audit',
    brandName: 'ClearDocs Audit',
    tagline: 'Agentic QA & Docs Audit ({CITY})',
    aiAgentJob:
      'Agent detects flow/doc contradictions, generates repro & fix steps & explains root causes interactively',
    agenticAutomations:
      'End-to-end onboarding test runner, OpenAPI-to-docs diff detection, and automated PR fix drafts',
    primaryColor: '#4338CA',
    secondaryColor: '#4F46E5',
    accentLightBg: '#EEF2FF',
    heroHeadline: 'Spot broken flows and doc gaps early.',
    heroSubheadline:
      'Agentic QA and documentation audit surfacing broken onboarding steps, stale code snippets, and doc contradictions with exact reproduction steps and fixes.',
    heroVisualKind: 'legal',
    todaySlots: [],
    services: [],
    simulation: {
      sampleInput:
        '"Docs quickstart cURL returns Unauthorized and invite modal rejects uppercase emails."',
      triageSummary:
        'Agent verified live API auth rules against quickstart docs and reproduced invite validation bug.',
      slotMatchSummary:
        'Generated verified Bearer cURL fix and lowercase email normalization patch.',
      reminderSummary:
        'Added CI doc-test rule to catch header or parameter drift on future releases.',
      handoffSummary:
        'Ready-to-review fix summary prepared with reproduction steps for engineering approval.',
    },
    illustrativeScenarios: [],
    faqQuickAnswers: {
      price:
        'Click any finding row to inspect reproduction steps, automated agent action, and recommended fix.',
      timing:
        'Each audit runs against live onboarding, API quickstarts, and account setup flows.',
      area: 'Covers web app onboarding, developer docs, webhook guides, and account settings.',
    },
    faqs: [],
    contactSummary:
      'Hands-on QA and developer documentation audit built for SaaS product and engineering teams.',
    ownerOneLiner:
      'Detects broken user flows and stale docs costing trial activations with reproducible AI fix steps.',
    auditChecks: [
      'Onboarding Flow Check',
      'API/Docs Sync Check',
      'Pricing Page Check',
      'Checkout/Signup Check',
      'Edge-Case QA Check',
      'Release Readiness Check',
    ],
    auditSections: [
      'Onboarding Flow Check',
      'API/Docs Sync Check',
      'Checkout/Signup Check',
      'Release Readiness Check',
    ],
    auditSummaryText:
      'Inspect findings tested from a first-time user perspective. Filter by High, Medium, or Low severity, search by endpoint or screen, and click Ask AI for reproduction and prevention steps.',
    findings: [
      {
        id: 'QA-201',
        severity: 'High',
        category: 'API/Docs Sync Check',
        whatIsWrong: 'Quickstart cURL example uses deprecated auth header and returns Unauthorized.',
        whereItIs: 'Docs / Getting Started / First API Request',
        whyItMatters:
          'New developers fail on step two of onboarding and leave before testing the product.',
        howToFix:
          'Update the snippet to pass Bearer authentication and add an inline verification response example.',
        agentAction:
          'Agent executed quickstart cURL against sandbox, captured 401 mismatch, and generated updated Bearer snippet.',
        preventionNote:
          'Automated CI doc-tests execute every quickstart cURL snippet against staging before each release.',
        codeSnippet:
          'curl -X POST https://api.example.com/v2/projects \\\n  -H "Authorization: Bearer $API_TOKEN" \\\n  -H "Content-Type: application/json"',
        aiSummary:
          'Reproduction: Copy the quickstart snippet from step 2 and run it with a fresh token. Result: Server rejects the legacy X-Auth-Key header. Fix: Replace with standard Authorization Bearer header.',
      },
      {
        id: 'QA-202',
        severity: 'High',
        category: 'Onboarding Flow Check',
        whatIsWrong: 'Team invite button stays disabled after typing a valid email with uppercase letters.',
        whereItIs: 'App / Workspace Settings / Invite Teammates',
        whyItMatters:
          'Admins trying to onboard teammates hit a silent dead end with no error message.',
        howToFix:
          'Normalize email input to lowercase before validation and display a clear inline hint if format is invalid.',
        agentAction:
          'Agent tested mixed-case email edge case, isolated strict regex failure, and drafted normalization patch.',
        preventionNote:
          'End-to-end Playwright onboarding tests cover mixed-case emails and whitespace inputs on every pull request.',
        codeSnippet:
          'const normalizedEmail = emailInput.trim().toLowerCase();\nconst isValid = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(normalizedEmail);',
        aiSummary:
          'Reproduction: Type "Alex@Company.com" into the invite modal. The regex fails on uppercase characters without showing an error. Fix: Lowercase and trim input prior to validation.',
      },
      {
        id: 'QA-203',
        severity: 'High',
        category: 'Edge-Case QA Check',
        whatIsWrong: 'Webhook signature guide omits raw request body requirement.',
        whereItIs: 'Docs / Webhooks / Verifying Signatures',
        whyItMatters:
          'Developers parse JSON first, causing every webhook signature check to fail in production.',
        howToFix:
          'Document raw body middleware explicitly with a working Node.js Express example.',
        agentAction:
          'Agent compared webhook verification middleware to guide snippet and surfaced missing raw-body step.',
        preventionNote:
          'A runnable webhook verification smoke test keeps docs synced whenever middleware signatures change.',
        codeSnippet:
          'app.post("/webhooks", express.raw({ type: "application/json" }), (req, res) => {\n  const valid = verifySignature(req.body, req.headers["x-signature"]);\n  res.sendStatus(valid ? 200 : 400);\n});',
        aiSummary:
          'Reproduction: Follow the current Express webhook guide using express.json(). Signature verification fails because whitespace changes. Fix: Use express.raw() on the webhook route.',
      },
      {
        id: 'QA-204',
        severity: 'Medium',
        category: 'API/Docs Sync Check',
        whatIsWrong: 'Pagination cursor parameter documented as "page_token" instead of "cursor".',
        whereItIs: 'Docs / API Reference / List Events',
        whyItMatters:
          'Integrations silently receive page one repeatedly when passing the wrong query parameter.',
        howToFix:
          'Update parameter table and TypeScript SDK example to use "cursor".',
        agentAction:
          'Agent diffed OpenAPI schema against reference docs and flagged parameter name drift.',
        preventionNote:
          'Generating API reference tables directly from OpenAPI schemas eliminates manual parameter drift.',
        aiSummary:
          'When testing List Events beyond the first batch, passing page_token is ignored by the API. Renaming the documented parameter to cursor matches live server behavior.',
      },
      {
        id: 'QA-205',
        severity: 'Medium',
        category: 'Release Readiness Check',
        whatIsWrong: 'Missing screenshot and role permissions table for SSO configuration.',
        whereItIs: 'Docs / Security / SAML Single Sign-On',
        whyItMatters:
          'Enterprise IT admins open support tickets because field names do not match the current UI.',
        howToFix:
          'Replace outdated setup steps with current Identity Provider field mapping and annotated screen callouts.',
        agentAction:
          'Agent compared latest UI labels in SSO settings against docs and listed three renamed fields.',
        preventionNote:
          'Release checklists link UI label changes in settings screens directly to documentation review tasks.',
        aiSummary:
          'The SSO screen was redesigned recently, leaving three field labels out of sync with the docs. Updating the field table removes common IT setup friction.',
      },
      {
        id: 'QA-206',
        severity: 'Low',
        category: 'Checkout/Signup Check',
        whatIsWrong: 'Rate limit retry guide lacks recommended backoff interval explanation.',
        whereItIs: 'Docs / Guides / Rate Limits and Retries',
        whyItMatters:
          'Clients retry immediately in tight loops instead of reading the Retry-After header.',
        howToFix:
          'Add a short Retry-After header snippet and recommended exponential delay pattern.',
        agentAction:
          'Agent drafted copy-ready Retry-After helper snippet for developer guide.',
        preventionNote:
          'Standardized API guide templates ensure every rate-limit section ships with copy-ready retry helpers.',
        aiSummary:
          'Adding a short retry helper prevents client scripts from hammering the endpoint during bursts.',
      },
    ],
    secondaryRows: {
      title: 'Audited User Journeys',
      rows: [
        {label: 'New User Quickstart', detail: 'Auth header snippet update needed', status: 'Attention'},
        {label: 'Team Member Invites', detail: 'Uppercase email validation blocker', status: 'Delayed'},
        {label: 'Webhook Verification', detail: 'Raw body middleware note missing', status: 'Attention'},
        {label: 'Signup & Plan Selection', detail: 'Flows tested cleanly end to end', status: 'On Track'},
      ],
    },
  },
  {
    id: 'wholesaler-dashboard',
    number: 15,
    mode: 'dashboard',
    category: 'Wholesaler / Distributor Dashboard',
    businessType: 'Wholesale Inventory and Fulfillment Operations',
    brandName: 'Prime Supply Dashboard',
    tagline: 'Agentic Ops & Stock ({CITY})',
    aiAgentJob:
      'Agent monitors low-stock/delay flags, drafts reorder/escalation steps & answers ops questions live',
    agenticAutomations:
      'Safety-buffer PO drafting, late-pallet dispatch reassignment, and supplier lead-time checks',
    primaryColor: '#1E3A8A',
    secondaryColor: '#0284C7',
    accentLightBg: '#F0F9FF',
    heroHeadline: 'Track stock, orders, and delays clearly.',
    heroSubheadline:
      'Agentic wholesale operations view monitoring low-stock warehouse alerts, delayed shipments, and supplier lead times across {CITY} routes.',
    heroVisualKind: 'retail',
    todaySlots: [],
    services: [],
    simulation: {
      sampleInput:
        '"Bay A-14 cartons hit reorder threshold and Route 4 pallet missed morning departure."',
      triageSummary:
        'Agent flagged High priority stockout & route delay risks across active {CITY} fulfillment.',
      slotMatchSummary:
        'Drafted supplier carton PO and matched Route 4 pallet to afternoon express van.',
      reminderSummary:
        'Receiving dock ETA update queued; dock departure scan timer armed.',
      handoffSummary:
        'Warehouse manager approval card prepared with PO draft and van reassignment.',
    },
    illustrativeScenarios: [],
    faqQuickAnswers: {
      price:
        'Click any watchlist or delay row to inspect automated agent actions, reorder steps, and prevention rules.',
      timing:
        'Warehouse stock counts and route dispatch alerts update ahead of daily truck loading.',
      area: 'Covers central warehouse bays and regional wholesale delivery routes around {CITY}.',
    },
    faqs: [],
    contactSummary:
      'Wholesale distribution control view built for warehouse managers and supply teams.',
    ownerOneLiner:
      'Monitors low stock and late deliveries automatically and drafts reorder or dispatch actions for approval.',
    auditChecks: [
      'Low-Stock Watchlist',
      'Order Delay Tracker',
      'Catalog Completeness',
      'Customer Order Flow',
      'Dispatch Queue',
      'Supplier Lead-Time Check',
    ],
    auditSections: [
      'Low-Stock Watchlist',
      'Order Delay Tracker',
      'Dispatch Queue',
      'Supplier Lead-Time Check',
    ],
    auditSummaryText:
      'Track active fulfillment exceptions across warehouse bins and delivery routes. Filter by High, Medium, or Low priority, search by SKU or route, and click Ask AI for agent actions and reorder steps.',
    findings: [
      {
        id: 'WS-301',
        severity: 'High',
        category: 'Low-Stock Watchlist',
        whatIsWrong: 'Heavy-duty shipping cartons below minimum warehouse reorder threshold.',
        whereItIs: 'Bay A-14, Corrugated Carton (SKU-BOX-18)',
        whyItMatters:
          'Packing lines stall when standard box sizes run out mid-shift.',
        howToFix:
          'Trigger purchase order with primary packaging supplier for next-morning dock delivery.',
        agentAction:
          'Agent detected bin drop below threshold and drafted supplier replenishment PO ready for human approval.',
        preventionNote:
          'Automated reorder triggers draft a supplier PO whenever bin counts cross the safety buffer.',
        aiSummary:
          'Recommended action: Issue a priority replenishment order with Midwest Packaging Supply today so morning packing shifts are not interrupted.',
      },
      {
        id: 'WS-302',
        severity: 'High',
        category: 'Order Delay Tracker',
        whatIsWrong: 'Route 4 wholesale pallet shipment missed scheduled morning dock departure.',
        whereItIs: 'Order #ORD-8824, North {CITY} Commercial Route',
        whyItMatters:
          'Receiving docks at retail accounts close early afternoon, risking a full-day delivery delay.',
        howToFix:
          'Reassign pallet to afternoon express van and send updated ETA notice to the receiving manager.',
        agentAction:
          'Agent spotted missed departure scan, checked express van capacity, and drafted ETA alert.',
        preventionNote:
          'Dock departure timers alert dispatch automatically if a staged pallet misses scan-out.',
        aiSummary:
          'Order #ORD-8824 is staged at Loading Door 3 waiting on carrier pickup. Moving it to the afternoon van preserves same-day delivery before the buyer dock closes.',
      },
      {
        id: 'WS-303',
        severity: 'High',
        category: 'Low-Stock Watchlist',
        whatIsWrong: 'Food-grade nitrile gloves down to emergency reserve pallet.',
        whereItIs: 'Bay C-04, Disposable Gloves Case Pack (SKU-GLV-09)',
        whyItMatters:
          'Repeat restaurant and clinic accounts order this case pack weekly.',
        howToFix:
          'Split reorder between backup regional distributor and standing weekly supplier.',
        agentAction:
          'Agent matched standing account demand and queued split-supplier bridge order.',
        preventionNote:
          'Standing account demand forecasting reserves weekly case allocations ahead of supplier cutoffs.',
        aiSummary:
          'Lead time from the primary supplier is several days. Placing a bridge order with your secondary regional supplier covers standing weekly customer accounts.',
      },
      {
        id: 'WS-304',
        severity: 'Medium',
        category: 'Supplier Lead-Time Check',
        whatIsWrong: 'Supplier inbound shipment delayed at regional freight hub.',
        whereItIs: 'Inbound PO-419, Harbor Paper Products',
        whyItMatters:
          'Pending customer backorders depend on this inbound pallet.',
        howToFix:
          'Hold partial fulfillment notice for affected accounts and offer split shipment on in-stock items.',
        agentAction:
          'Agent linked delayed PO-419 to affected buyer orders and prepared split-ship notice.',
        preventionNote:
          'Carrier delay alerts trigger proactive customer split-ship notifications before promised ship dates.',
        aiSummary:
          'PO-419 is held at the regional hub. Notifying affected customers with an automatic split-ship option prevents order cancellations.',
      },
      {
        id: 'WS-305',
        severity: 'Medium',
        category: 'Dispatch Queue',
        whatIsWrong: 'Delivery signature scan missing from completed drop-off.',
        whereItIs: 'Order #ORD-8791, Central {CITY} Kitchen Supply',
        whyItMatters:
          'Invoice reconciliation waits until proof of delivery is attached.',
        howToFix:
          'Request driver photo confirmation upload before end-of-shift route closeout.',
        agentAction:
          'Agent flagged missing POD scan at route check-in and sent tablet upload prompt to driver.',
        preventionNote:
          'Route closeout rules require a proof-of-delivery photo or signature scan before marking a stop complete.',
        aiSummary:
          'The route driver completed the stop, but the tablet did not sync the signature image. Prompting a quick photo sync closes out the order record.',
      },
      {
        id: 'WS-306',
        severity: 'Low',
        category: 'Catalog Completeness',
        whatIsWrong: 'Backup cold-pack supplier contact sheet needs quarterly lead-time check.',
        whereItIs: 'Supplier Directory, Insulated Cold Packs',
        whyItMatters:
          'Verified lead times prevent last-minute scrambling during warm weather spikes.',
        howToFix:
          'Confirm updated lead times and minimum order rules with supplier rep this week.',
        agentAction:
          'Agent scheduled routine quarterly lead-time verification prompt for buyer desk.',
        preventionNote:
          'Quarterly supplier check-in reminders keep backup lead times accurate inside reorder workflows.',
        aiSummary:
          'Routine directory review: verifying seasonal lead times keeps automated reorder suggestions accurate.',
      },
    ],
    secondaryRows: {
      title: 'Active Supplier & Route Status',
      rows: [
        {label: 'Midwest Packaging Supply', detail: 'Priority carton restock queued', status: 'Attention'},
        {label: 'North {CITY} Delivery Route', detail: 'Afternoon van reassignment needed', status: 'Delayed'},
        {label: 'Harbor Paper Inbound', detail: 'Hub transit update pending', status: 'Delayed'},
        {label: 'South {CITY} Delivery Route', detail: 'All scheduled drops confirmed', status: 'On Track'},
      ],
    },
  },
];

export const SAMPLES: SampleConfig[] = RAW_SAMPLES.map((sample) => {
  const profile = CATEGORY_PROFILES[sample.id] || CATEGORY_PROFILES['home-services'];
  const intelligence =
    CATEGORY_INTELLIGENCE[sample.id] || CATEGORY_INTELLIGENCE['home-services'];
  return {
    ...sample,
    ...profile,
    ...intelligence,
    faqQuickAnswers: {
      ...sample.faqQuickAnswers,
      timing: profile.chatbotInstructions.hoursSummary,
    },
  };
});

const CATEGORY_ALIASES: Record<string, string> = {
  'real-estate': 'real-estate-agency',
  restaurant: 'restaurant-cafe',
  'legal-accounting': 'law-finance',
  ecommerce: 'ecommerce-store',
  'real-estate-agent': 'single-real-estate-agent',
  'salon-medspa': 'salon-spa',
  'fitness-wellness': 'gym-fitness',
  automotive: 'car-auto',
  'saas-b2b': 'saas-docs-audit',
  'website-audit-dashboard': 'saas-docs-audit',
};

export function isValidSampleId(id: string | null): boolean {
  if (!id) return false;
  const resolved = CATEGORY_ALIASES[id] || id;
  return SAMPLES.some((s) => s.id === resolved);
}

export function getSampleById(id: string | null): SampleConfig {
  if (!id) return SAMPLES[0];
  const resolved = CATEGORY_ALIASES[id] || id;
  return SAMPLES.find((s) => s.id === resolved) || SAMPLES[0];
}

export function getSampleByPathOrParam(pathname: string, catParam: string | null): SampleConfig {
  if (catParam) {
    const resolvedParam = CATEGORY_ALIASES[catParam] || catParam;
    const matchedParam = SAMPLES.find((s) => s.id === resolvedParam);
    if (matchedParam) return matchedParam;
  }
  const cleanSlug = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (cleanSlug) {
    const resolvedSlug = CATEGORY_ALIASES[cleanSlug] || cleanSlug;
    const matchedPath = SAMPLES.find((s) => s.id === resolvedSlug);
    if (matchedPath) return matchedPath;
  }
  return SAMPLES[0];
}
