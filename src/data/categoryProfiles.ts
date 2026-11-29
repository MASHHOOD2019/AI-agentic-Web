import {
  BookingSettings,
  ChatbotInstructions,
  ContactConfig,
  QuoteFormConfig,
} from '../types';

export interface CategoryProfile {
  logoInitials: string;
  hours: string;
  serviceAreaSummary: string;
  trustHighlights: string[];
  quoteFormConfig: QuoteFormConfig;
  bookingSettings: BookingSettings;
  chatbotInstructions: ChatbotInstructions;
  contactConfig: ContactConfig;
}

export const CATEGORY_PROFILES: Record<string, CategoryProfile> = {
  'home-services': {
    logoInitials: 'PH',
    hours: 'Mon to Sat, 8:00 AM to 6:00 PM (24/7 online demo intake)',
    serviceAreaSummary: 'Residential & small office zones across {CITY}',
    trustHighlights: [
      'Structured Scope Before Dispatch',
      '24/7 AI Request Triage',
      'Automated Visit Reminders',
      'Serving Neighborhoods in {CITY}',
    ],
    quoteFormConfig: {
      heading: 'Request a Service Quote',
      description:
        'Describe the repair or installation needed so we can prepare a preliminary scope summary.',
      detailLabel: 'Urgency & property type',
      detailOptions: [
        'Urgent issue today (House)',
        'Standard visit this week (House)',
        'Apartment / Condo unit',
        'Small office or retail space',
      ],
      notesLabel: 'Describe the issue or work needed',
      notesPlaceholder: 'Example: Kitchen sink pipe dripping when running water, shutoff valve is under the cabinet.',
    },
    bookingSettings: {
      timeWindows: [
        'Morning Dispatch (8:00 AM - 12:00 PM)',
        'Afternoon Dispatch (12:00 PM - 4:00 PM)',
        'Late Afternoon (4:00 PM - 6:00 PM)',
      ],
      locationLabel: 'Neighborhood / Zone in {CITY}',
      requiresLocation: true,
    },
    chatbotInstructions: {
      scopePolicy: 'Covers plumbing, cooling, heating, electrical checks, drain clearing, and home cleaning inquiries.',
      pricingPolicy: 'No fixed prices are quoted in demo mode. Explain that an estimate range is confirmed after inspecting job details.',
      handoffPolicy: 'Route active leaks, electrical breaker hazards, or multi-room remodels directly to human dispatch review.',
      hoursSummary: 'Service crews operate Mon to Sat, 8:00 AM to 6:00 PM; online intake works 24/7.',
    },
    contactConfig: {
      demoPhone: '555-000-0000',
      demoEmail: 'dispatch-demo@example.com',
      addressNote: 'Illustrative service dispatch covering {CITY}',
    },
  },
  'dental-clinic': {
    logoInitials: 'BC',
    hours: 'Mon to Sat, 8:00 AM to 6:00 PM (Same-day pain check slots)',
    serviceAreaSummary: 'Clinic visits welcoming patients across {CITY}',
    trustHighlights: [
      'Urgent Pain Slot Triage',
      '24/7 Patient Intake',
      'Pre-Visit Checklists',
      'Convenient {CITY} Clinic Access',
    ],
    quoteFormConfig: {
      heading: 'Request Visit Estimate Info',
      description:
        'Share the care you are looking for and whether this is a first visit so our front desk can prepare options.',
      detailLabel: 'Patient type',
      detailOptions: [
        'New patient visit',
        'Returning patient',
        'Urgent toothache / chipped tooth',
        'Child or family booking',
      ],
      notesLabel: 'Symptoms, questions, or coverage notes',
      notesPlaceholder: 'Example: Sensitivity on lower back tooth since yesterday, prefer morning appointment.',
    },
    bookingSettings: {
      timeWindows: [
        'Morning Clinic (8:30 AM - 12:00 PM)',
        'Afternoon Clinic (1:00 PM - 4:30 PM)',
        'Late Afternoon (4:30 PM - 6:00 PM)',
      ],
      locationLabel: 'Preferred Clinic Area in {CITY}',
      requiresLocation: true,
    },
    chatbotInstructions: {
      scopePolicy: 'Covers routine checkups, cleanings, emergency tooth pain, whitening, fillings, kids visits, and implant consults.',
      pricingPolicy: 'Never invent medical fees or insurance payouts. Explain that visit estimates depend on exam findings and coverage.',
      handoffPolicy: 'Escalate severe pain, swelling, or medical history questions immediately to clinic staff.',
      hoursSummary: 'Clinic hours are Mon to Sat, 8:00 AM to 6:00 PM with 24/7 appointment request intake.',
    },
    contactConfig: {
      demoPhone: '555-000-0000',
      demoEmail: 'care-demo@example.com',
      addressNote: 'Illustrative clinic location in {CITY}',
    },
  },
  'real-estate-agency': {
    logoInitials: 'PH',
    hours: 'Mon to Sat, 9:00 AM to 7:00 PM (Private tours by schedule)',
    serviceAreaSummary: 'Neighborhood tours across {CITY} and nearby suburbs',
    trustHighlights: [
      'Buyer & Seller Qualification',
      'Neighborhood Tour Matching',
      'Automated Viewing Reminders',
      'Coverage Across {CITY}',
    ],
    quoteFormConfig: {
      heading: 'Request a Property Consultation or Valuation',
      description:
        'Share whether you are buying, selling, or renting so an advisor can prepare relevant local comparables.',
      detailLabel: 'Goal & property type',
      detailOptions: [
        'Buying a single-family home',
        'Selling / Requesting valuation',
        'Condo or townhome search',
        'Rental search',
      ],
      notesLabel: 'Preferred bedrooms, timeline, and requirements',
      notesPlaceholder: 'Example: Looking for 3+ bedrooms near parks, aiming to move within 60 days.',
    },
    bookingSettings: {
      timeWindows: [
        'Morning Viewing (9:30 AM - 12:00 PM)',
        'Afternoon Viewing (1:00 PM - 4:30 PM)',
        'Evening Tour (4:30 PM - 7:00 PM)',
      ],
      locationLabel: 'Target Neighborhood in {CITY}',
      requiresLocation: true,
    },
    chatbotInstructions: {
      scopePolicy: 'Helps qualify buyer, seller, rental, valuation, viewing, and mortgage-prep inquiries.',
      pricingPolicy: 'Do not quote commission rates or home prices not supplied by the user. Offer a consultation summary instead.',
      handoffPolicy: 'Hand off specific property offers, contract terms, or custom valuation requests to an agency advisor.',
      hoursSummary: 'Advisors host viewings Mon to Sat, 9:00 AM to 7:00 PM; online lead intake runs 24/7.',
    },
    contactConfig: {
      demoPhone: '555-000-0000',
      demoEmail: 'agency-demo@example.com',
      addressNote: 'Illustrative brokerage office in {CITY}',
    },
  },
  'big-retailer': {
    logoInitials: 'PM',
    hours: 'Daily, 7:00 AM to 10:00 PM (Curbside & same-day slots)',
    serviceAreaSummary: 'Store pickup & local delivery across {CITY}',
    trustHighlights: [
      'Curbside Bay Scheduling',
      '24/7 Stock & Order Help',
      'Bulk Order Coordination',
      'Local {CITY} Delivery Zones',
    ],
    quoteFormConfig: {
      heading: 'Request Bulk Order or Delivery Estimate',
      description:
        'Need groceries for an office, event, or recurring household order? Share your list for fulfillment prep.',
      detailLabel: 'Order type',
      detailOptions: [
        'Curbside pickup order',
        'Same-day home delivery',
        'Office / Bulk pantry order',
        'Special item stock check',
      ],
      notesLabel: 'Items, quantities, or substitution preferences',
      notesPlaceholder: 'Example: Weekly produce boxes and sparkling water packs for an office of 20.',
    },
    bookingSettings: {
      timeWindows: [
        'Morning Window (9:00 AM - 12:00 PM)',
        'Afternoon Window (1:00 PM - 4:00 PM)',
        'Evening Pickup (4:30 PM - 7:30 PM)',
      ],
      locationLabel: 'Delivery Zone or Pickup Store in {CITY}',
      requiresLocation: true,
    },
    chatbotInstructions: {
      scopePolicy: 'Assists with delivery windows, curbside pickup, weekly deals, produce notes, and store support.',
      pricingPolicy: 'Never invent product prices or live stock numbers. Explain that store staff verify live shelf availability.',
      handoffPolicy: 'Route damaged order claims, bulk corporate quotes, or special returns to the store support desk.',
      hoursSummary: 'Store operates daily 7:00 AM to 10:00 PM; pickup and delivery slots are scheduled online 24/7.',
    },
    contactConfig: {
      demoPhone: '555-000-0000',
      demoEmail: 'store-demo@example.com',
      addressNote: 'Illustrative central store serving {CITY}',
    },
  },
  'restaurant-cafe': {
    logoInitials: 'DT',
    hours: 'Tue to Sun, 11:00 AM to 10:00 PM (Weekend brunch from 9:00 AM)',
    serviceAreaSummary: 'Neighborhood dining in {CITY} plus local catering routes',
    trustHighlights: [
      'Instant Table Request Flow',
      'Dietary & Allergy Flagging',
      'Catering & Group Coordination',
      'Central {CITY} Kitchen',
    ],
    quoteFormConfig: {
      heading: 'Request Catering or Group Event Estimate',
      description:
        'Planning an office lunch, family dinner, or private event? Share guest count and dietary needs.',
      detailLabel: 'Dining or event type',
      detailOptions: [
        'Group dining reservation (6+ guests)',
        'Office lunch catering',
        'Private evening event',
        'Custom takeaway platter',
      ],
      notesLabel: 'Guest count, dishes, and dietary notes',
      notesPlaceholder: 'Example: Lunch platters for 18 people on Thursday, including 3 vegetarian and 2 gluten-free meals.',
    },
    bookingSettings: {
      timeWindows: [
        'Lunch Seating (12:00 PM - 2:30 PM)',
        'Early Dinner (5:30 PM - 7:30 PM)',
        'Late Dinner (7:30 PM - 9:30 PM)',
      ],
      locationLabel: 'Seating Preference or Catering Area ({CITY})',
      requiresLocation: true,
    },
    chatbotInstructions: {
      scopePolicy: 'Handles table bookings, takeaway timing, local delivery checks, brunch hours, and catering requests.',
      pricingPolicy: 'Do not invent dish prices or fixed catering packages. Offer a custom catering estimate after guest count is shared.',
      handoffPolicy: 'Route severe food allergies, buyouts, or events over 15 guests to the event coordinator.',
      hoursSummary: 'Open Tue to Sun, 11:00 AM to 10:00 PM (brunch Sat/Sun from 9:00 AM).',
    },
    contactConfig: {
      demoPhone: '555-000-0000',
      demoEmail: 'table-demo@example.com',
      addressNote: 'Illustrative kitchen & dining room in {CITY}',
    },
  },
  'law-finance': {
    logoInitials: 'CP',
    hours: 'Mon to Fri, 9:00 AM to 5:30 PM (In-person & video consults)',
    serviceAreaSummary: 'Advisory consultations in {CITY} and remote video',
    trustHighlights: [
      'Structured Matter Intake',
      'Document Checklist Prep',
      'Confidential Human Handoff',
      'In-Person or Video ({CITY})',
    ],
    quoteFormConfig: {
      heading: 'Request Engagement Scope & Fee Estimate',
      description:
        'Outline your legal, tax, or planning topic so an advisor can prepare an initial scope summary.',
      detailLabel: 'Practice area',
      detailOptions: [
        'Contract review / drafting',
        'Business setup & entity docs',
        'Small business tax planning',
        'Personal estate or financial plan',
      ],
      notesLabel: 'Summary of matter & target deadline',
      notesPlaceholder: 'Example: Reviewing a 3-year commercial office lease before signing next Wednesday.',
    },
    bookingSettings: {
      timeWindows: [
        'Morning Consult (9:30 AM - 12:00 PM)',
        'Afternoon Consult (1:30 PM - 4:30 PM)',
        'Late Afternoon Video (4:30 PM - 5:30 PM)',
      ],
      locationLabel: 'Meeting Preference ({CITY} Office or Video)',
      requiresLocation: true,
    },
    chatbotInstructions: {
      scopePolicy: 'Screens initial consultations for contracts, tax planning, entity formation, estate docs, and financial planning.',
      pricingPolicy: 'Never give legal/tax advice or fixed legal fees. Clarify that scope and fee terms are set by an advisor.',
      handoffPolicy: 'All substantive legal, tax, or compliance questions must be handed off cleanly to a human advisor.',
      hoursSummary: 'Consultations run Mon to Fri, 9:00 AM to 5:30 PM; intake requests are logged 24/7.',
    },
    contactConfig: {
      demoPhone: '555-000-0000',
      demoEmail: 'advisory-demo@example.com',
      addressNote: 'Illustrative advisory practice in {CITY}',
    },
  },
  'specialty-shop': {
    logoInitials: 'CS',
    hours: 'Tue to Sun, 10:00 AM to 7:00 PM (Same-day counter holds)',
    serviceAreaSummary: 'Counter pickup & local courier delivery in {CITY}',
    trustHighlights: [
      'Same-Day Counter Holds',
      'Special Order Sourcing',
      'Custom Gift Prep Notes',
      'Local {CITY} Courier Option',
    ],
    quoteFormConfig: {
      heading: 'Request Special Order or Custom Gift Quote',
      description:
        'Looking for a specific size, custom gift bundle, or small repair? Share details for a staff check.',
      detailLabel: 'Request type',
      detailOptions: [
        'Special order / sizing check',
        'Custom gift wrapping bundle',
        'Local repair drop-off',
        'Bulk event favors',
      ],
      notesLabel: 'Item details, colors, or gift note',
      notesPlaceholder: 'Example: Looking for two ceramic pour-over sets wrapped with a birthday card for Friday pickup.',
    },
    bookingSettings: {
      timeWindows: [
        'Midday Pickup (11:00 AM - 2:00 PM)',
        'Afternoon Pickup (2:00 PM - 5:00 PM)',
        'Evening Counter (5:00 PM - 7:00 PM)',
      ],
      locationLabel: 'Pickup or Courier Zone in {CITY}',
      requiresLocation: true,
    },
    chatbotInstructions: {
      scopePolicy: 'Helps with in-store pickup holds, special orders, gift wrapping, product guidance, and repairs.',
      pricingPolicy: 'Do not guess unconfirmed retail prices or supplier costs. Offer a staff stock & price check.',
      handoffPolicy: 'Route bespoke supplier sourcing or repair condition assessments to store staff.',
      hoursSummary: 'Shop hours are Tue to Sun, 10:00 AM to 7:00 PM.',
    },
    contactConfig: {
      demoPhone: '555-000-0000',
      demoEmail: 'shop-demo@example.com',
      addressNote: 'Illustrative boutique storefront in {CITY}',
    },
  },
  'ecommerce-store': {
    logoInitials: 'PS',
    hours: 'Online 24/7 · Fulfillment Mon to Fri, 9:00 AM to 6:00 PM',
    serviceAreaSummary: 'Tracked shipping nationwide + local dispatch in {CITY}',
    trustHighlights: [
      'Guided Size & Fit Help',
      'Self-Serve Return Intake',
      'Local {CITY} Dispatch Option',
      '24/7 Order Support Bot',
    ],
    quoteFormConfig: {
      heading: 'Request Bundle, Custom Order, or Support Check',
      description:
        'Need sizing guidance, a team bundle quote, or help with an existing order? Tell us what you need.',
      detailLabel: 'Inquiry type',
      detailOptions: [
        'Sizing / Product recommendation',
        'Team or bulk bundle quote',
        'Order dispatch / tracking help',
        'Size exchange or return',
      ],
      notesLabel: 'Product name, order reference, or size question',
      notesPlaceholder: 'Example: Ordering 12 everyday commuter backpacks for our team, need logo-free black.',
    },
    bookingSettings: {
      timeWindows: [
        'Same-Day Local Dispatch (Before 2:00 PM)',
        'Warehouse Pickup (2:00 PM - 5:30 PM)',
        'Next Business Day Ship',
      ],
      locationLabel: 'Shipping Region or Local Pickup ({CITY})',
      requiresLocation: false,
    },
    chatbotInstructions: {
      scopePolicy: 'Handles product fit questions, order tracking inquiries, size exchanges, returns, and bulk bundles.',
      pricingPolicy: 'Never invent discounts, shipping rates, or live inventory counts not in the demo configuration.',
      handoffPolicy: 'Escalate damaged shipments, refund exceptions, or custom B2B orders to a human support specialist.',
      hoursSummary: 'Online store & AI support run 24/7; warehouse fulfillment operates Mon to Fri, 9:00 AM to 6:00 PM.',
    },
    contactConfig: {
      demoPhone: '555-000-0000',
      demoEmail: 'support-demo@example.com',
      addressNote: 'Illustrative fulfillment hub in {CITY}',
    },
  },
  'single-real-estate-agent': {
    logoInitials: 'LA',
    hours: 'Mon to Sat, 8:30 AM to 6:30 PM (Dedicated 1-on-1 showings)',
    serviceAreaSummary: 'Personal buyer & seller guidance across {CITY}',
    trustHighlights: [
      'Direct Advisor Follow-Up',
      'Neighborhood Comparison Intake',
      'Private Calendar Requests',
      'Focused on {CITY} Homes',
    ],
    quoteFormConfig: {
      heading: 'Request a Home Valuation or Buyer Plan',
      description:
        'Tell me about your move or property so I can prepare neighborhood comps before we talk.',
      detailLabel: 'How I can help',
      detailOptions: [
        'Buying a home in the next 3 months',
        'Planning to sell my property',
        'Relocating to {CITY}',
        'Street-level market valuation',
      ],
      notesLabel: 'Target neighborhoods, home details, and timing',
      notesPlaceholder: 'Example: Relocating next month, comparing walkable neighborhoods with 3-bed homes.',
    },
    bookingSettings: {
      timeWindows: [
        'Morning Tour (9:00 AM - 12:00 PM)',
        'Afternoon Tour (1:00 PM - 4:30 PM)',
        'Evening Call / Tour (4:30 PM - 6:30 PM)',
      ],
      locationLabel: 'Preferred Area in {CITY}',
      requiresLocation: true,
    },
    chatbotInstructions: {
      scopePolicy: 'Covers buyer tours, seller prep, home valuations, neighborhood comparisons, and lender introductions.',
      pricingPolicy: 'Do not quote commission percentages or guaranteed sale prices. Offer a personalized valuation walkthrough.',
      handoffPolicy: 'Route pricing strategy, offer negotiation, and specific listing disclosures directly to the advisor.',
      hoursSummary: 'Showings run Mon to Sat, 8:30 AM to 6:30 PM; AI inquiry intake runs 24/7.',
    },
    contactConfig: {
      demoPhone: '555-000-0000',
      demoEmail: 'advisor-demo@example.com',
      addressNote: 'Illustrative solo advisor serving {CITY}',
    },
  },
  'salon-spa': {
    logoInitials: 'GS',
    hours: 'Tue to Sun, 9:00 AM to 7:00 PM (Evening self-care slots)',
    serviceAreaSummary: 'In-studio appointments in {CITY}',
    trustHighlights: [
      'Treatment Length Matching',
      '24/7 Chair & Room Requests',
      'Clear Prep & Reschedule Rules',
      'Located in {CITY}',
    ],
    quoteFormConfig: {
      heading: 'Request Treatment Plan or Bridal Quote',
      description:
        'Unsure which color package, facial, or bridal prep session fits best? Share your hair or skin goals.',
      detailLabel: 'Service focus',
      detailOptions: [
        'Cut + Color or Gloss session',
        'Custom facial / skincare',
        'Massage or nail combo',
        'Bridal / Event styling group',
      ],
      notesLabel: 'Hair/skin history and desired look',
      notesPlaceholder: 'Example: Medium-length hair looking for natural dimensional highlights and a trim.',
    },
    bookingSettings: {
      timeWindows: [
        'Morning Studio (9:30 AM - 12:30 PM)',
        'Afternoon Studio (1:00 PM - 4:30 PM)',
        'Evening Studio (4:30 PM - 7:00 PM)',
      ],
      locationLabel: 'Studio Branch / Area in {CITY}',
      requiresLocation: false,
    },
    chatbotInstructions: {
      scopePolicy: 'Matches haircuts, color, facials, nails, massage, bridal trials, and membership inquiries.',
      pricingPolicy: 'Do not invent exact service prices since color/hair length varies. Explain consultation-based quoting.',
      handoffPolicy: 'Route color corrections, bridal contracts, or skin sensitivity allergies to a senior stylist.',
      hoursSummary: 'Studio is open Tue to Sun, 9:00 AM to 7:00 PM.',
    },
    contactConfig: {
      demoPhone: '555-000-0000',
      demoEmail: 'studio-demo@example.com',
      addressNote: 'Illustrative salon & spa studio in {CITY}',
    },
  },
  'gym-fitness': {
    logoInitials: 'PF',
    hours: 'Mon to Sun, 6:00 AM to 9:00 PM (Morning & evening classes)',
    serviceAreaSummary: 'Training club serving {CITY} members',
    trustHighlights: [
      'Goal-to-Class Matching',
      'Beginner-Friendly Onboarding',
      '24/7 Trial Pass Requests',
      'Training Club in {CITY}',
    ],
    quoteFormConfig: {
      heading: 'Request Coaching Plan or Membership Info',
      description:
        'Tell us your training experience and schedule so a coach can recommend the right starting option.',
      detailLabel: 'Primary training goal',
      detailOptions: [
        'Build strength & fundamentals',
        'Group conditioning classes',
        '1-on-1 personal training',
        'Mobility, yoga & recovery',
      ],
      notesLabel: 'Experience level, schedule, or injury notes',
      notesPlaceholder: 'Example: Beginner looking for 3 evening sessions per week after 5:30 PM.',
    },
    bookingSettings: {
      timeWindows: [
        'Early Morning (6:30 AM - 9:00 AM)',
        'Midday Session (11:30 AM - 2:00 PM)',
        'Evening Class (5:00 PM - 8:00 PM)',
      ],
      locationLabel: 'Preferred Club Area in {CITY}',
      requiresLocation: false,
    },
    chatbotInstructions: {
      scopePolicy: 'Matches fitness goals to personal training, group classes, yoga, strength basics, nutrition, and trial tours.',
      pricingPolicy: 'Never invent monthly dues or package rates. Explain that membership options are shared during an intro visit.',
      handoffPolicy: 'Route medical clearances, rehab needs, or custom corporate memberships to a head coach.',
      hoursSummary: 'Club hours are Mon to Sun, 6:00 AM to 9:00 PM.',
    },
    contactConfig: {
      demoPhone: '555-000-0000',
      demoEmail: 'club-demo@example.com',
      addressNote: 'Illustrative fitness facility in {CITY}',
    },
  },
  'car-auto': {
    logoInitials: 'PA',
    hours: 'Mon to Sat, 8:00 AM to 6:00 PM (Express service bays)',
    serviceAreaSummary: 'Workshop & vehicle showroom serving {CITY}',
    trustHighlights: [
      'Service vs Sales Triage',
      'Pre-Bay Symptom Intake',
      'Automated Pickup Alerts',
      '{CITY} Service Center',
    ],
    quoteFormConfig: {
      heading: 'Request Repair Estimate or Trade-In Check',
      description:
        'Share your vehicle model and symptoms (or trade-in details) to prepare an advisor estimate brief.',
      detailLabel: 'Inquiry type',
      detailOptions: [
        'Scheduled maintenance / oil change',
        'Brakes, tires, or warning light',
        'Test drive a pre-owned vehicle',
        'Trade-in appraisal request',
      ],
      notesLabel: 'Vehicle year/make/model & symptoms',
      notesPlaceholder: 'Example: 2021 Honda CR-V, squeaking from front brakes when slowing down.',
    },
    bookingSettings: {
      timeWindows: [
        'Early Drop-Off (8:00 AM - 10:30 AM)',
        'Midday Bay (11:00 AM - 2:30 PM)',
        'Afternoon Bay (2:30 PM - 5:30 PM)',
      ],
      locationLabel: 'Workshop Bay or Drop-Off Area ({CITY})',
      requiresLocation: true,
    },
    chatbotInstructions: {
      scopePolicy: 'Handles maintenance bays, oil changes, brake/tire checks, test drives, and trade-in appraisal requests.',
      pricingPolicy: 'Never quote parts/labor prices or trade-in dollar offers without vehicle inspection.',
      handoffPolicy: 'Escalate drivable-safety warnings, check-engine alerts, or financing/vehicle negotiations to a service advisor.',
      hoursSummary: 'Service bays and showroom operate Mon to Sat, 8:00 AM to 6:00 PM.',
    },
    contactConfig: {
      demoPhone: '555-000-0000',
      demoEmail: 'service-demo@example.com',
      addressNote: 'Illustrative auto workshop & showroom in {CITY}',
    },
  },
  'retail-audit-dashboard': {
    logoInitials: 'RA',
    hours: 'Mon to Sat, 8:00 AM to 6:00 PM (Scheduled catalog checks)',
    serviceAreaSummary: 'Store POS & online catalog channels across {CITY}',
    trustHighlights: [
      'POS vs Web Price Checks',
      'Low-Stock Safety Buffers',
      'Promo Rule Verification',
      'Multi-Aisle Coverage',
    ],
    quoteFormConfig: {
      heading: 'Audit Scope',
      description: 'Dashboard workflow.',
      detailLabel: 'Audit area',
      detailOptions: ['Catalog Parity'],
      notesLabel: 'Notes',
      notesPlaceholder: '',
    },
    bookingSettings: {
      timeWindows: ['Morning Scan', 'Afternoon Review'],
      locationLabel: 'Store Location',
      requiresLocation: false,
    },
    chatbotInstructions: {
      scopePolicy: 'Explains retail audit findings, severity priorities, POS sync rules, and preventive catalog checks.',
      pricingPolicy: 'Focus strictly on documented findings and remediation steps in the sample audit.',
      handoffPolicy: 'Offer to connect with Mashhood Ali for a custom live audit of the business owner’s store.',
      hoursSummary: 'Audit workflows run continuously; support reviews run Mon to Sat.',
    },
    contactConfig: {
      demoPhone: '555-000-0000',
      demoEmail: 'audit-demo@example.com',
      addressNote: 'Illustrative retail audit workspace for {CITY}',
    },
  },
  'saas-docs-audit': {
    logoInitials: 'CD',
    hours: 'Mon to Fri, 9:00 AM to 6:00 PM (Release QA cycles)',
    serviceAreaSummary: 'Web app onboarding, API docs & webhook journeys',
    trustHighlights: [
      'Reproducible Bug Reports',
      'API Snippet Verification',
      'Edge-Case QA Checks',
      'Prevention Rules Included',
    ],
    quoteFormConfig: {
      heading: 'QA Scope',
      description: 'Dashboard workflow.',
      detailLabel: 'Audit area',
      detailOptions: ['Onboarding QA'],
      notesLabel: 'Notes',
      notesPlaceholder: '',
    },
    bookingSettings: {
      timeWindows: ['Release Check'],
      locationLabel: 'Environment',
      requiresLocation: false,
    },
    chatbotInstructions: {
      scopePolicy: 'Explains SaaS QA and documentation audit findings, reproduction steps, and code fixes.',
      pricingPolicy: 'Focus strictly on documented findings and engineering fixes in the sample audit.',
      handoffPolicy: 'Offer a human QA consultation with Mashhood Ali to audit a real SaaS product or docs site.',
      hoursSummary: 'Automated QA checks run per release; advisory reviews run Mon to Fri.',
    },
    contactConfig: {
      demoPhone: '555-000-0000',
      demoEmail: 'qa-demo@example.com',
      addressNote: 'Illustrative SaaS QA & docs workspace',
    },
  },
  'wholesaler-dashboard': {
    logoInitials: 'PS',
    hours: 'Mon to Sat, 6:00 AM to 5:00 PM (Dock & route dispatch)',
    serviceAreaSummary: 'Warehouse bays & commercial delivery routes in {CITY}',
    trustHighlights: [
      'Safety-Buffer Reorder Alerts',
      'Late-Pallet Escalations',
      'Supplier Lead-Time Tracking',
      'Route POD Verification',
    ],
    quoteFormConfig: {
      heading: 'Operations Scope',
      description: 'Dashboard workflow.',
      detailLabel: 'Operations area',
      detailOptions: ['Warehouse Ops'],
      notesLabel: 'Notes',
      notesPlaceholder: '',
    },
    bookingSettings: {
      timeWindows: ['Morning Dispatch', 'Afternoon Express'],
      locationLabel: 'Warehouse Zone',
      requiresLocation: false,
    },
    chatbotInstructions: {
      scopePolicy: 'Explains wholesale low-stock alerts, route delays, supplier lead times, and dispatch escalation steps.',
      pricingPolicy: 'Focus strictly on documented warehouse exceptions and recommended actions.',
      handoffPolicy: 'Route supplier contract negotiations or carrier overrides to the warehouse operations manager.',
      hoursSummary: 'Dock operations run Mon to Sat, 6:00 AM to 5:00 PM.',
    },
    contactConfig: {
      demoPhone: '555-000-0000',
      demoEmail: 'ops-demo@example.com',
      addressNote: 'Illustrative distribution hub in {CITY}',
    },
  },
};
