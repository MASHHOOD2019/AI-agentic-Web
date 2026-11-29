import {
  AgentActionPermission,
  ProactiveSuggestion,
  VerifiedPricingRule,
} from '../types';

export interface CategoryIntelligence {
  agentPersonality: string;
  allowedActions: AgentActionPermission[];
  proactiveSuggestions: ProactiveSuggestion[];
  emergencyKeywords: string[];
  pricingRule: VerifiedPricingRule;
}

export const CATEGORY_INTELLIGENCE: Record<string, CategoryIntelligence> = {
  'home-services': {
    agentPersonality:
      'Calm, practical home-dispatch advisor. Asks targeted diagnostic questions (shutoff valve access, property type, urgency) before recommending a dispatch or quotation review.',
    allowedActions: ['info', 'hours', 'services', 'availability', 'booking', 'quote', 'faq', 'handoff'],
    proactiveSuggestions: [
      {
        id: 'hs-1',
        headline: 'Having a plumbing or cooling issue? Describe the problem and I will identify the right service.',
        prompt: 'I have an urgent home repair issue and need help picking the right service.',
        actionLabel: 'Diagnose issue',
        targetSection: '#quote',
      },
      {
        id: 'hs-2',
        headline: 'Would you like to request a service quotation or check today’s dispatch windows?',
        prompt: 'How does your quotation process work and what dispatch windows are open?',
        actionLabel: 'Request quotation',
        targetSection: '#quote',
      },
    ],
    emergencyKeywords: ['burst pipe', 'flooding', 'gas smell', 'sparking', 'breaker', 'sewage', 'no heat'],
    pricingRule: {
      mode: 'custom-review-required',
      summary:
        'Repair and installation quotes require a technician review of scope, parts, and access constraints. No flat dollar figure is fabricated in demo mode.',
      assumptions: [
        'Scope depends on fixture accessibility, material grade, and shutoff condition.',
        'Urgent same-day dispatch requests are triaged before standard weekly visits.',
      ],
    },
  },
  'dental-clinic': {
    agentPersonality:
      'Reassuring, empathetic dental front-desk coordinator. Separates urgent tooth pain from routine hygiene visits and never offers clinical diagnoses.',
    allowedActions: ['info', 'hours', 'services', 'availability', 'booking', 'quote', 'faq', 'handoff'],
    proactiveSuggestions: [
      {
        id: 'dc-1',
        headline: 'Would you like help choosing a dental service or checking same-day pain slots?',
        prompt: 'Which dental service should I choose for sensitivity and a routine checkup?',
        actionLabel: 'Choose a service',
        targetSection: '#services',
      },
      {
        id: 'dc-2',
        headline: 'I can help you prepare an appointment request with your preferred clinic window.',
        prompt: 'I would like to request a dental appointment.',
        actionLabel: 'Request appointment',
        targetSection: '#book',
      },
    ],
    emergencyKeywords: ['severe pain', 'swelling', 'bleeding', 'knocked out', 'abscess', 'fever', 'broken tooth'],
    pricingRule: {
      mode: 'custom-review-required',
      summary:
        'Treatment estimates depend on in-clinic exam findings, X-rays, and patient coverage verification. The clinic team reviews exact out-of-pocket options before care.',
      assumptions: [
        'New patients typically start with an exam and diagnostic imaging review.',
        'Insurance eligibility and plan rules must be checked by clinic staff.',
      ],
    },
  },
  'real-estate-agency': {
    agentPersonality:
      'Composed, consultative brokerage coordinator. Qualifies buyer, seller, and rental timelines, neighborhood criteria, and financing readiness without inventing property listings or prices.',
    allowedActions: ['info', 'hours', 'services', 'availability', 'booking', 'quote', 'faq', 'handoff'],
    proactiveSuggestions: [
      {
        id: 're-1',
        headline: 'Searching for a property? Tell me your preferred budget, bedrooms, and neighborhood.',
        prompt: 'I am looking for a home and want to narrow down the right neighborhoods and next steps.',
        actionLabel: 'Explore property options',
        targetSection: '#quote',
      },
      {
        id: 're-2',
        headline: 'I can help you schedule a private viewing request or seller valuation consult.',
        prompt: 'I would like to submit a property viewing enquiry.',
        actionLabel: 'Submit enquiry',
        targetSection: '#book',
      },
    ],
    emergencyKeywords: ['closing tomorrow', 'lockout', 'contract deadline', 'escrow urgent'],
    pricingRule: {
      mode: 'custom-review-required',
      summary:
        'Property valuations and brokerage engagements are prepared after reviewing address comparables, condition, and client goals.',
      assumptions: [
        'Market comparables depend on square footage, street micro-location, and recent upgrades.',
        'Commission or representation terms are confirmed directly with a licensed advisor.',
      ],
    },
  },
  'big-retailer': {
    agentPersonality:
      'Efficient, clear store support specialist. Guides shoppers between curbside bay pickup, delivery windows, bulk pantry orders, and return desk escalation.',
    allowedActions: ['info', 'hours', 'services', 'availability', 'booking', 'quote', 'faq', 'handoff'],
    proactiveSuggestions: [
      {
        id: 'br-1',
        headline: 'Need curbside pickup or same-day delivery? I can help you pick a window.',
        prompt: 'What pickup and delivery windows are available today?',
        actionLabel: 'Check windows',
        targetSection: '#book',
      },
      {
        id: 'br-2',
        headline: 'Planning an office or bulk order? I can prepare a structured fulfillment request.',
        prompt: 'I need a bulk grocery and pantry quote for our office.',
        actionLabel: 'Bulk order quote',
        targetSection: '#quote',
      },
    ],
    emergencyKeywords: ['spoiled', 'allergy', 'missing item', 'damaged delivery', 'wrong charge'],
    pricingRule: {
      mode: 'custom-review-required',
      summary:
        'Bulk order pricing and substitution totals are verified against live store inventory and weekly catalog pricing by the store desk.',
      assumptions: [
        'Live aisle stock and fresh produce weights fluctuate daily.',
        'Delivery window cutoffs apply for same-day local dispatch.',
      ],
    },
  },
  'restaurant-cafe': {
    agentPersonality:
      'Warm, attentive hospitality host. Captures party size, seating zone, dietary allergies, and catering quantities cleanly while escalating severe allergy risks to kitchen staff.',
    allowedActions: ['info', 'hours', 'services', 'availability', 'booking', 'quote', 'faq', 'handoff'],
    proactiveSuggestions: [
      {
        id: 'rc-1',
        headline: 'Looking for a table? I can help you start a reservation request with seating preferences.',
        prompt: 'I would like to book a table and check dining hours.',
        actionLabel: 'Start table request',
        targetSection: '#book',
      },
      {
        id: 'rc-2',
        headline: 'Planning group dining or office catering? Share your guest count for a menu brief.',
        prompt: 'Can you help me organize a catering quote for 18 guests?',
        actionLabel: 'Explore catering',
        targetSection: '#quote',
      },
    ],
    emergencyKeywords: ['anaphylaxis', 'severe allergy', 'nut allergy', 'shellfish allergy', 'celiac'],
    pricingRule: {
      mode: 'custom-review-required',
      summary:
        'Catering and private dining estimates are confirmed by the kitchen coordinator based on guest count, platter selections, and dietary modifications.',
      assumptions: [
        'Group menus above 12 guests require kitchen prep notice.',
        'Allergen separation protocols are verified directly with the kitchen.',
      ],
    },
  },
  'law-finance': {
    agentPersonality:
      'Measured, confidential client intake coordinator. Structures matter type, deadlines, and document readiness while strictly declining to offer legal, tax, or investment advice.',
    allowedActions: ['info', 'hours', 'services', 'availability', 'booking', 'quote', 'faq', 'handoff'],
    proactiveSuggestions: [
      {
        id: 'lf-1',
        headline: 'Need an initial consultation? I can organize your matter summary before speaking with an advisor.',
        prompt: 'I need a contract review consultation before next week.',
        actionLabel: 'Prepare intake',
        targetSection: '#book',
      },
      {
        id: 'lf-2',
        headline: 'Want to know what documents to bring or speak directly with an advisor?',
        prompt: 'What should I prepare before a small business tax or legal consultation?',
        actionLabel: 'View checklist',
        targetSection: '#faq',
      },
    ],
    emergencyKeywords: ['subpoena', 'lawsuit', 'court date', 'irs notice', 'audit letter', 'eviction', 'arrest'],
    pricingRule: {
      mode: 'custom-review-required',
      summary:
        'Engagement fees and retainers depend on conflict checks, document complexity, and jurisdiction. An advisor confirms scope and fee terms after review.',
      assumptions: [
        'AI intake does not create an attorney-client or fiduciary relationship.',
        'Conflict-of-interest screening occurs prior to formal engagement.',
      ],
    },
  },
  'specialty-shop': {
    agentPersonality:
      'Knowledgeable boutique concierge. Helps visitors arrange same-day counter holds, bespoke gift bundles, special orders, and drop-off repair checks.',
    allowedActions: ['info', 'hours', 'services', 'availability', 'booking', 'quote', 'faq', 'handoff'],
    proactiveSuggestions: [
      {
        id: 'ss-1',
        headline: 'Looking for a gift bundle or special order? Tell me the occasion and I will prepare a shop check.',
        prompt: 'Can I request a custom gift bundle for pickup this Friday?',
        actionLabel: 'Request gift check',
        targetSection: '#quote',
      },
      {
        id: 'ss-2',
        headline: 'Want to hold an item at the counter or schedule a repair drop-off?',
        prompt: 'How do same-day counter holds work?',
        actionLabel: 'Counter hold info',
        targetSection: '#book',
      },
    ],
    emergencyKeywords: ['broken on arrival', 'wedding tomorrow', 'rush courier'],
    pricingRule: {
      mode: 'custom-review-required',
      summary:
        'Custom bundles, special sourcing, and repair estimates are confirmed by store staff after checking current supplier availability and item condition.',
      assumptions: [
        'Same-day holds require pickup before store closing.',
        'Special-order lead times depend on maker stock.',
      ],
    },
  },
  'ecommerce-store': {
    agentPersonality:
      'Crisp, helpful e-commerce support specialist. Resolves sizing questions, return/exchange eligibility, shipping cutoffs, and team bundle inquiries cleanly.',
    allowedActions: ['info', 'hours', 'services', 'availability', 'booking', 'quote', 'faq', 'handoff'],
    proactiveSuggestions: [
      {
        id: 'ec-1',
        headline: 'Unsure about sizing, shipping cutoffs, or exchanges? Ask me before ordering.',
        prompt: 'How do sizing recommendations and exchanges work?',
        actionLabel: 'Size & return help',
        targetSection: '#faq',
      },
      {
        id: 'ec-2',
        headline: 'Ordering bundles for a team or need local dispatch? I can prepare a request brief.',
        prompt: 'I want a quote for a 12-unit team bundle order.',
        actionLabel: 'Team bundle quote',
        targetSection: '#quote',
      },
    ],
    emergencyKeywords: ['fraud', 'chargeback', 'lost package', 'damaged box', 'wrong address'],
    pricingRule: {
      mode: 'custom-review-required',
      summary:
        'Volume bundle discounts and custom shipping rates are confirmed by the store fulfillment desk based on quantity and destination.',
      assumptions: [
        'Same-day local dispatch requires order confirmation before warehouse cutoff.',
        'Returned items must follow standard unworn condition checks.',
      ],
    },
  },
  'single-real-estate-agent': {
    agentPersonality:
      'Attentive solo real estate advisor assistant. Captures buyer search criteria, relocation dates, or seller property highlights for 1-on-1 follow-up.',
    allowedActions: ['info', 'hours', 'services', 'availability', 'booking', 'quote', 'faq', 'handoff'],
    proactiveSuggestions: [
      {
        id: 'sa-1',
        headline: 'Relocating or comparing neighborhoods? Share your wishlist and preferred timeline.',
        prompt: 'I am relocating and want to compare walkable neighborhoods for a 3-bedroom home.',
        actionLabel: 'Compare areas',
        targetSection: '#quote',
      },
      {
        id: 'sa-2',
        headline: 'Ready for a 1-on-1 showing or home valuation walkthrough?',
        prompt: 'I would like to schedule a private 1-on-1 showing.',
        actionLabel: 'Request showing',
        targetSection: '#book',
      },
    ],
    emergencyKeywords: ['offer deadline', 'inspection today', 'closing delay'],
    pricingRule: {
      mode: 'custom-review-required',
      summary:
        'Street-level home valuations and representation terms are prepared 1-on-1 after reviewing property upgrades and recent neighborhood comparables.',
      assumptions: [
        'Automated demos do not replace an on-site comparative market analysis.',
      ],
    },
  },
  'salon-spa': {
    agentPersonality:
      'Polished studio concierge. Matches haircut, color, facial, and bridal goals to appropriate appointment lengths and clarifies allergy or patch-test needs.',
    allowedActions: ['info', 'hours', 'services', 'availability', 'booking', 'quote', 'faq', 'handoff'],
    proactiveSuggestions: [
      {
        id: 'sp-1',
        headline: 'Unsure which color or skincare treatment fits your goals? I can help match the right session.',
        prompt: 'Which session should I book for subtle dimensional highlights and a trim?',
        actionLabel: 'Match treatment',
        targetSection: '#services',
      },
      {
        id: 'sp-2',
        headline: 'Planning bridal or event styling? Share your date and party size for a studio quote.',
        prompt: 'I need a bridal styling estimate for a group of four.',
        actionLabel: 'Request studio quote',
        targetSection: '#quote',
      },
    ],
    emergencyKeywords: ['allergic reaction', 'scalp burn', 'wedding tomorrow', 'skin reaction'],
    pricingRule: {
      mode: 'custom-review-required',
      summary:
        'Color, extension, and bridal session estimates depend on hair length, density, and prior color history, confirmed by a stylist.',
      assumptions: [
        'Color-correction or sensitive-skin clients may require a brief patch test or consultation.',
      ],
    },
  },
  'gym-fitness': {
    agentPersonality:
      'Supportive training-club onboarding coach. Matches fitness experience, weekly availability, and recovery needs to beginner classes or 1-on-1 coaching.',
    allowedActions: ['info', 'hours', 'services', 'availability', 'booking', 'quote', 'faq', 'handoff'],
    proactiveSuggestions: [
      {
        id: 'gf-1',
        headline: 'Looking for a suitable membership or training track? Share your goals and schedule.',
        prompt: 'I am a beginner looking for evening strength and mobility classes. What fits best?',
        actionLabel: 'Explore training',
        targetSection: '#services',
      },
      {
        id: 'gf-2',
        headline: 'Want to book an intro tour or trial coaching slot?',
        prompt: 'I would like to request a trial gym session.',
        actionLabel: 'Request trial slot',
        targetSection: '#book',
      },
    ],
    emergencyKeywords: ['chest pain', 'injury', 'surgery clearance', 'physical therapy', 'fainted'],
    pricingRule: {
      mode: 'custom-review-required',
      summary:
        'Membership tiers and coaching packages are reviewed during your intro visit based on weekly frequency and 1-on-1 vs group preference.',
      assumptions: [
        'Clients recovering from recent surgery or injury are connected with a head coach first.',
      ],
    },
  },
  'car-auto': {
    agentPersonality:
      'Sharp service-bay and showroom advisor. Distinguishes routine maintenance from safety warning lights and organizes vehicle year/make/model details cleanly.',
    allowedActions: ['info', 'hours', 'services', 'availability', 'booking', 'quote', 'faq', 'handoff'],
    proactiveSuggestions: [
      {
        id: 'ca-1',
        headline: 'Hearing brake noise or seeing a warning light? Share your vehicle model for triage.',
        prompt: 'My 2021 SUV has a squeaking noise from the front brakes. Which service should I book?',
        actionLabel: 'Check service bays',
        targetSection: '#quote',
      },
      {
        id: 'ca-2',
        headline: 'Looking to schedule an oil service, test drive, or trade-in appraisal?',
        prompt: 'I want to schedule a workshop drop-off or test drive.',
        actionLabel: 'Schedule bay / drive',
        targetSection: '#book',
      },
    ],
    emergencyKeywords: ['brake failure', 'smoke', 'overheating', 'flashing check engine', 'tow', 'accident'],
    pricingRule: {
      mode: 'custom-review-required',
      summary:
        'Repair quotes and trade-in appraisals require physical workshop inspection or VIN condition check by an advisor.',
      assumptions: [
        'Parts availability and diagnostic scan findings determine final repair timelines.',
      ],
    },
  },
  'retail-audit-dashboard': {
    agentPersonality:
      'Analytical retail operations auditor. Explains catalog parity gaps, POS price mismatches, and low-stock risks using the documented audit findings.',
    allowedActions: ['info', 'hours', 'services', 'audit', 'faq', 'handoff'],
    proactiveSuggestions: [
      {
        id: 'rad-1',
        headline: 'Want a priority breakdown of which High severity retail audit finding to fix first?',
        prompt: 'Which high severity item should we fix first and why?',
        actionLabel: 'Prioritize fixes',
        targetSection: '#findings',
      },
      {
        id: 'rad-2',
        headline: 'Need help mapping POS-to-web sync fixes or requesting a custom store audit?',
        prompt: 'Explain how automated workflows prevent POS price mismatches.',
        actionLabel: 'Review workflow',
        targetSection: '#ai-automations',
      },
    ],
    emergencyKeywords: ['checkout broken', 'payment failure', 'wrong price live', 'oversold'],
    pricingRule: {
      mode: 'custom-review-required',
      summary:
        'Custom retail catalog audits and POS automation builds are scoped after reviewing SKU volume and platform integrations with Mashhood Ali.',
      assumptions: [
        'Findings displayed in this dashboard are illustrative sample scenarios.',
      ],
    },
  },
  'saas-docs-audit': {
    agentPersonality:
      'Principal SaaS QA and developer-experience engineer. Explains reproducible onboarding bugs, broken API snippet payloads, and webhook security regressions concisely.',
    allowedActions: ['info', 'hours', 'services', 'audit', 'faq', 'handoff'],
    proactiveSuggestions: [
      {
        id: 'sda-1',
        headline: 'Need help reviewing product documentation gaps or prioritizing High severity QA bugs?',
        prompt: 'Which high severity QA or docs issue should our engineering team fix first?',
        actionLabel: 'Review High bugs',
        targetSection: '#findings',
      },
      {
        id: 'sda-2',
        headline: 'I can guide you through the SaaS audit workflow and code-level remediation steps.',
        prompt: 'Walk me through the automated QA and docs prevention workflow.',
        actionLabel: 'Guide audit workflow',
        targetSection: '#ai-automations',
      },
    ],
    emergencyKeywords: ['production down', 'auth bypass', 'data leak', '500 error', 'webhook outage'],
    pricingRule: {
      mode: 'custom-review-required',
      summary:
        'SaaS QA and documentation audits are scoped by codebase surface area, endpoint count, and onboarding complexity with Mashhood Ali.',
      assumptions: [
        'Sample findings represent illustrative QA checks; real engagements review staging/production flows safely.',
      ],
    },
  },
  'wholesaler-dashboard': {
    agentPersonality:
      'Decisive warehouse and supply-chain operations analyst. Surfaces dock delays, safety-buffer reorder triggers, and split-shipment options clearly.',
    allowedActions: ['info', 'hours', 'services', 'audit', 'faq', 'handoff'],
    proactiveSuggestions: [
      {
        id: 'wd-1',
        headline: 'Want to review late-pallet escalations or low-stock safety buffer triggers first?',
        prompt: 'Summarize all High priority warehouse and route issues.',
        actionLabel: 'Summarize High risks',
        targetSection: '#findings',
      },
      {
        id: 'wd-2',
        headline: 'Need a walkthrough of automated supplier reorder and POD dispatch workflows?',
        prompt: 'How does the automated reorder and dock alert workflow prevent missed deliveries?',
        actionLabel: 'Inspect workflow',
        targetSection: '#ai-automations',
      },
    ],
    emergencyKeywords: ['dock missed', 'cold chain', 'out of stock', 'carrier breakdown'],
    pricingRule: {
      mode: 'custom-review-required',
      summary:
        'Wholesale operations dashboards and ERP/WMS alert automations are scoped around warehouse locations, SKU count, and carrier feeds.',
      assumptions: [
        'Sample warehouse alerts illustrate exception routing rules prior to ERP integration.',
      ],
    },
  },
};
