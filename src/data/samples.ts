import {SampleConfig} from '../types';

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

export const SAMPLES: SampleConfig[] = [
  {
    id: 'home-services',
    number: 8,
    mode: 'website',
    category: 'Home Services',
    businessType: 'Plumbing, HVAC, Electrical, and Cleaning',
    brandName: 'Prime Home Services',
    tagline: 'Plumbing, HVAC, and Home Repair in {CITY}',
    primaryColor: '#1D4ED8',
    secondaryColor: '#F97316',
    accentLightBg: '#EFF6FF',
    heroHeadline: 'Booked in 60 seconds, even after hours.',
    heroSubheadline:
      'Reliable plumbing, cooling, heating, and electrical repairs across {CITY}. Pick your time online and get an instant confirmation without waiting on hold.',
    heroImage: '/src/assets/images/hero_home_services_1795797273795.jpg',
    heroVisualKind: 'photo',
    todaySlots: ['Today, 1:30 PM', 'Today, 4:00 PM', 'Tomorrow, 9:00 AM'],
    services: [
      {
        id: 'plumbing',
        title: 'Plumbing Repair',
        benefit: 'Fast leak, pipe, and fixture repairs done neatly on the first visit.',
        icon: 'wrench',
        jobHint: 'Leaking pipe under kitchen sink or running toilet.',
      },
      {
        id: 'ac-repair',
        title: 'AC Repair and Install',
        benefit: 'Keep your home cool with same-day diagnostics and system tune-ups.',
        icon: 'thermometer',
        jobHint: 'AC blowing warm air or thermostat not responding.',
      },
      {
        id: 'heating-repair',
        title: 'Heating Repair',
        benefit: 'Safe furnace and heat pump inspections before cold nights arrive.',
        icon: 'shield',
        jobHint: 'Heater making noise or not turning on.',
      },
      {
        id: 'electrical',
        title: 'Electrical Repair',
        benefit: 'Panel checks, outlet replacements, and safe lighting installations.',
        icon: 'zap',
        jobHint: 'Tripping breaker or flickering hallway lights.',
      },
      {
        id: 'drain-cleaning',
        title: 'Drain Cleaning',
        benefit: 'Clear slow kitchen, bath, and main line clogs without harsh chemicals.',
        icon: 'droplet',
        jobHint: 'Slow shower drain or backed-up kitchen sink.',
      },
      {
        id: 'home-cleaning',
        title: 'Home Cleaning',
        benefit: 'Deep kitchen, bath, and move-out cleaning scheduled on your terms.',
        icon: 'sparkles',
        jobHint: 'Full home deep clean or move-out refresh.',
      },
    ],
    reviews: [
      'Booked a leak repair at 9pm on a Sunday and got a confirmed morning slot in minutes. The technician arrived on time and fixed it cleanly.',
      'No phone tag or waiting around all day. I picked a two-hour window online, got a text reminder, and the AC was cooling again the same afternoon.',
      'Clear communication from start to finish. I knew when the crew was on the way and received a clear quote range before any work started.',
    ],
    faqQuickAnswers: {
      price:
        'We provide an upfront quote range based on your issue before work begins. Share what you need and we can lock a visit time.',
      timing:
        'Same-day slots are often open Monday to Saturday from 8am to 6pm, and you can book online 24/7 including after hours.',
      area: 'We serve homes and small offices across {CITY} and nearby neighborhoods. Tell me your neighborhood and I will confirm coverage.',
    },
    faqs: [
      {
        question: 'How fast can you come?',
        answer:
          'Same-day and next-day appointments are available across {CITY}. Urgent leaks and cooling issues receive priority dispatch windows.',
      },
      {
        question: 'How does the quote work?',
        answer:
          'You answer three quick questions online to request an estimate range. Your technician confirms exact scope in person before starting any work.',
      },
      {
        question: 'Do you work after hours?',
        answer:
          'Our live booking calendar and AI assistant take requests 24/7, including evenings and weekends. Regular service runs Monday to Saturday, 8am to 6pm.',
      },
      {
        question: 'What if I need to reschedule?',
        answer:
          'You can change your appointment window anytime from your confirmation text or right inside our chat assistant without penalty.',
      },
      {
        question: 'Are you licensed and insured?',
        answer:
          'Yes. Every technician is background-checked, licensed for their trade, and covered by full liability insurance for residential work.',
      },
      {
        question: 'How do I pay?',
        answer:
          'Payment is discussed after you confirm the job. No payment is taken in this demo.',
      },
    ],
    contactSummary:
      'Dependable home repair and maintenance across {CITY} with instant online scheduling.',
    ownerOneLiner:
      'Captures missed after-hours calls and turns website visitors into confirmed home service visits automatically.',
  },
  {
    id: 'dental-clinic',
    number: 1,
    mode: 'website',
    category: 'Dental / Medical Clinic',
    businessType: 'Dental and Medical Clinic',
    brandName: 'BrightCare Clinic',
    tagline: 'Gentle Dental and Family Care in {CITY}',
    primaryColor: '#0F766E',
    secondaryColor: '#0284C7',
    accentLightBg: '#F0FDFA',
    heroHeadline: 'Book your visit in 60 seconds.',
    heroSubheadline:
      'Modern dental checkups, emergency relief, and family care in {CITY}. Choose your preferred time online with zero phone hold times.',
    heroImage: '/src/assets/images/hero_dental_clinic_1795797274286.jpg',
    heroVisualKind: 'photo',
    todaySlots: ['Today, 11:00 AM', 'Today, 3:15 PM', 'Tomorrow, 8:30 AM'],
    services: [
      {
        id: 'checkup-cleaning',
        title: 'Checkup and Cleaning',
        benefit: 'Thorough exam, gentle polishing, and preventive care in one visit.',
        icon: 'heart',
        jobHint: 'Routine six-month dental exam and cleaning.',
      },
      {
        id: 'tooth-pain',
        title: 'Tooth Pain and Emergency',
        benefit: 'Same-day relief slots reserved for sudden toothaches or chipped teeth.',
        icon: 'clock',
        jobHint: 'Sharp tooth pain or broken filling needing urgent care.',
      },
      {
        id: 'whitening',
        title: 'Whitening',
        benefit: 'Safe in-clinic brightening tailored to minimize tooth sensitivity.',
        icon: 'sparkles',
        jobHint: 'In-office whitening consultation.',
      },
      {
        id: 'fillings',
        title: 'Fillings',
        benefit: 'Natural tooth-colored restorations completed comfortably and quickly.',
        icon: 'shield',
        jobHint: 'Cavity check or replacement of an old filling.',
      },
      {
        id: 'kids-checkup',
        title: 'Kids Checkup',
        benefit: 'Calm, friendly visits built around keeping children comfortable.',
        icon: 'calendar',
        jobHint: 'First visit or school dental checkup for a child.',
      },
      {
        id: 'implants-consult',
        title: 'Implants Consult',
        benefit: 'Clear treatment options and imaging review with zero pressure.',
        icon: 'search',
        jobHint: 'Consultation to discuss replacing a missing tooth.',
      },
    ],
    reviews: [
      'I booked an emergency toothache visit late at night and walked in at 8:30 the next morning. The whole visit felt calm and organized.',
      'Scheduling for my kids used to mean three phone calls. Here I picked two back-to-back afternoon slots in less than a minute.',
      'Everything was explained clearly before my cleaning started, and the reminder text the day before kept me right on schedule.',
    ],
    faqQuickAnswers: {
      price:
        'We share a clear quote range once we know the type of visit and your coverage details. Tell me which service you need to check options.',
      timing:
        'Same-day emergency slots and routine visits are open Monday to Saturday, 8am to 6pm. Online booking stays open 24/7.',
      area: 'Our clinic welcomes patients from across {CITY} and surrounding neighborhoods. Share your area to check travel convenience.',
    },
    faqs: [
      {
        question: 'How fast can you come?',
        answer:
          'We hold daily openings for urgent tooth pain and offer routine checkups within days across {CITY}.',
      },
      {
        question: 'How does the quote work?',
        answer:
          'Select your visit type in our quick tool to request a range. Your dentist reviews exact treatment options with you before anything starts.',
      },
      {
        question: 'Do you work after hours?',
        answer:
          'Patients can request urgent or routine appointments online 24/7. Clinic hours run Monday to Saturday from 8am to 6pm.',
      },
      {
        question: 'What if I need to reschedule?',
        answer:
          'Reply to your reminder text or message our assistant anytime to move your appointment to a better slot.',
      },
      {
        question: 'Are you licensed and insured?',
        answer:
          'Yes. All clinicians hold active state dental licenses, full malpractice coverage, and follow strict clinical hygiene protocols.',
      },
      {
        question: 'How do I pay?',
        answer:
          'Payment is discussed after you confirm the job. No payment is taken in this demo.',
      },
    ],
    contactSummary:
      'Patient-first dental and family clinic in {CITY} with instant online scheduling.',
    ownerOneLiner:
      'Fills open chair time and converts late-night patient searches into confirmed clinic visits.',
  },
  {
    id: 'real-estate-agency',
    number: 2,
    mode: 'website',
    category: 'Real Estate Agency',
    businessType: 'Residential and Commercial Real Estate Agency',
    brandName: 'Prime Homes Agency',
    tagline: 'Buy, Sell, and View Homes Across {CITY}',
    primaryColor: '#1E3A8A',
    secondaryColor: '#D97706',
    accentLightBg: '#EFF6FF',
    heroHeadline: 'Find your home. Book a viewing today.',
    heroSubheadline:
      'Guided home buying, selling, and private property tours in {CITY}. Schedule a viewing or valuation online in seconds with a local advisor.',
    heroImage: '/src/assets/images/hero_real_estate_home_1795797274827.jpg',
    heroVisualKind: 'photo',
    todaySlots: ['Today, 2:00 PM', 'Today, 5:00 PM', 'Tomorrow, 10:30 AM'],
    services: [
      {
        id: 'buy-home',
        title: 'Buy a Home',
        benefit: 'Matched property tours tailored to your neighborhood and budget goals.',
        icon: 'home',
        jobHint: 'Looking for a 3-bedroom home near good schools.',
      },
      {
        id: 'sell-home',
        title: 'Sell a Home',
        benefit: 'Clear pricing strategy, staging guidance, and qualified buyer tours.',
        icon: 'key',
        jobHint: 'Planning to list a single-family home this season.',
      },
      {
        id: 'rent-home',
        title: 'Rent a Home',
        benefit: 'Fast viewing coordination for move-in ready houses and apartments.',
        icon: 'calendar',
        jobHint: 'Need a pet-friendly rental starting next month.',
      },
      {
        id: 'home-valuation',
        title: 'Home Valuation',
        benefit: 'Local comparable analysis based on recent sales on your street.',
        icon: 'search',
        jobHint: 'Want an updated valuation for my current property.',
      },
      {
        id: 'viewing-booking',
        title: 'Viewing Booking',
        benefit: 'Lock private in-person or live video walkthrough slots immediately.',
        icon: 'clock',
        jobHint: 'Schedule a private walkthrough for this weekend.',
      },
      {
        id: 'mortgage-guidance',
        title: 'Mortgage Guidance',
        benefit: 'Clear pre-approval checklist and introductions to local lenders.',
        icon: 'briefcase',
        jobHint: 'First-time buyer seeking mortgage step guidance.',
      },
    ],
    reviews: [
      'We booked three neighborhood viewings on a Friday night and had a full Saturday tour schedule confirmed before breakfast.',
      'Getting a local valuation was simple and pressure-free. Our advisor answered every question clearly without endless follow-up spam.',
      'Scheduling a private walkthrough took three taps on my phone. The reminders kept everyone coordinated right up to closing.',
    ],
    faqQuickAnswers: {
      price:
        'Buyer consultations and home valuations come with clear terms explained upfront before any agreement. Ask about your goal to book a slot.',
      timing:
        'Private property viewings run Monday to Saturday from 8am to 6pm, and you can reserve tour times online 24/7.',
      area: 'Our agents cover neighborhoods throughout {CITY}. Let me know which area you are exploring.',
    },
    faqs: [
      {
        question: 'How fast can you come?',
        answer:
          'We arrange same-day or next-day private viewings and seller walkthroughs across {CITY}.',
      },
      {
        question: 'How does the quote work?',
        answer:
          'Tell us whether you are buying, selling, or requesting a valuation and we prepare a clear service scope during your consult.',
      },
      {
        question: 'Do you work after hours?',
        answer:
          'Our online booking calendar and AI assistant answer listing questions and reserve viewing times 24/7.',
      },
      {
        question: 'What if I need to reschedule?',
        answer:
          'Tap the link in your text reminder or message the assistant anytime to shift your viewing window.',
      },
      {
        question: 'Are you licensed and insured?',
        answer:
          'Yes. Every advisor is a licensed real estate professional operating under full brokerage compliance and insurance.',
      },
      {
        question: 'How do I pay?',
        answer:
          'Payment is discussed after you confirm the job. No payment is taken in this demo.',
      },
    ],
    contactSummary:
      'Local property advisors serving buyers, sellers, and renters across {CITY}.',
    ownerOneLiner:
      'Captures high-intent property inquiries after hours and schedules qualified viewings automatically.',
  },
  {
    id: 'big-retailer',
    number: 3,
    mode: 'website',
    category: 'Big Retailer',
    businessType: 'Neighborhood Supermarket and General Retailer',
    brandName: 'Prime Mart',
    tagline: 'Fresh Groceries and Everyday Essentials in {CITY}',
    primaryColor: '#166534',
    secondaryColor: '#EA580C',
    accentLightBg: '#F0FDF4',
    heroHeadline: 'Shop, order, and get it today.',
    heroSubheadline:
      'Fresh produce, pantry staples, and household goods ready for fast pickup or same-day delivery across {CITY}. Reserve your slot in seconds.',
    heroVisualKind: 'retail',
    todaySlots: ['Pickup Today, 1:00 PM', 'Delivery Today, 4:00 PM', 'Pickup Tomorrow, 9:00 AM'],
    services: [
      {
        id: 'same-day-delivery',
        title: 'Same-Day Delivery',
        benefit: 'Doorstep delivery windows scheduled around your workday.',
        icon: 'truck',
        jobHint: 'Weekly grocery delivery for a family household.',
      },
      {
        id: 'in-store-pickup',
        title: 'In-Store Pickup',
        benefit: 'Order ahead and pull up to dedicated curbside pickup bays.',
        icon: 'shopping-bag',
        jobHint: 'Curbside pickup order ready before dinner.',
      },
      {
        id: 'weekly-deals',
        title: 'Weekly Deals',
        benefit: 'Seasonal bundles on pantry essentials, snacks, and household goods.',
        icon: 'tag',
        jobHint: 'Looking for current bundle specials and family packs.',
      },
      {
        id: 'fresh-produce',
        title: 'Fresh Produce',
        benefit: 'Hand-picked fruit, vegetables, and bakery items packed to order.',
        icon: 'sparkles',
        jobHint: 'Fresh produce box and bakery items.',
      },
      {
        id: 'home-essentials',
        title: 'Home Essentials',
        benefit: 'Cleaning supplies, paper goods, and daily care stocked year-round.',
        icon: 'home',
        jobHint: 'Household paper and cleaning supply restock.',
      },
      {
        id: 'customer-help',
        title: 'Customer Help',
        benefit: 'Fast item checks, return support, and bulk order coordination.',
        icon: 'search',
        jobHint: 'Check aisle stock or arrange a bulk order.',
      },
    ],
    reviews: [
      'Reserved a curbside pickup window on my lunch break and my groceries were loaded into the trunk in under three minutes.',
      'I asked the chat assistant if a specific item was in stock before driving over, got an immediate answer, and saved a wasted trip.',
      'Same-day delivery arrived right inside the afternoon window with fresh produce packed neatly.',
    ],
    faqQuickAnswers: {
      price:
        'Order totals and delivery options are confirmed when your basket or request is reviewed. Ask what you need and we can reserve a slot.',
      timing:
        'Pickup and delivery windows run Monday to Saturday from 8am to 6pm, with 24/7 online slot booking.',
      area: 'We deliver across {CITY} neighborhoods and offer curbside pickup at our central store.',
    },
    faqs: [
      {
        question: 'How fast can you come?',
        answer:
          'Same-day delivery and two-hour curbside pickup windows are open daily across {CITY}.',
      },
      {
        question: 'How does the quote work?',
        answer:
          'Tell us which items or order type you need and our team confirms availability and order total before dispatch.',
      },
      {
        question: 'Do you work after hours?',
        answer:
          'You can submit orders, check stock, and book next-morning delivery slots online 24/7.',
      },
      {
        question: 'What if I need to reschedule?',
        answer:
          'Use the chat assistant or your confirmation message to switch your pickup or delivery time slot anytime.',
      },
      {
        question: 'Are you licensed and insured?',
        answer:
          'Yes. All food handling, cold-chain storage, and delivery drivers follow full local health and safety compliance.',
      },
      {
        question: 'How do I pay?',
        answer:
          'Payment is discussed after you confirm the job. No payment is taken in this demo.',
      },
    ],
    contactSummary:
      'Everyday groceries, fresh food, and fast neighborhood delivery across {CITY}.',
    ownerOneLiner:
      'Turns stock questions into reserved pickup slots and same-day delivery orders around the clock.',
  },
  {
    id: 'restaurant-cafe',
    number: 4,
    mode: 'website',
    category: 'Restaurant / Cafe',
    businessType: 'Neighborhood Restaurant and Cafe',
    brandName: 'The Daily Table',
    tagline: 'Fresh Kitchen, Tables, and Catering in {CITY}',
    primaryColor: '#92400E',
    secondaryColor: '#B45309',
    accentLightBg: '#FFFBEB',
    heroHeadline: 'Order in 60 seconds. Table ready when you arrive.',
    heroSubheadline:
      'Warm neighborhood dining, quick takeaway, and group catering in {CITY}. Reserve your table or place a pickup request without calling during dinner rush.',
    heroImage: '/src/assets/images/hero_restaurant_table_1795797274492.jpg',
    heroVisualKind: 'photo',
    todaySlots: ['Table Today, 12:30 PM', 'Table Today, 6:30 PM', 'Brunch Tomorrow, 10:00 AM'],
    services: [
      {
        id: 'dine-in',
        title: 'Dine-In Booking',
        benefit: 'Reserve your booth or patio table instantly with zero wait at the host stand.',
        icon: 'utensils',
        jobHint: 'Dinner table for 4 guests near the patio.',
      },
      {
        id: 'takeaway',
        title: 'Takeaway Order',
        benefit: 'Freshly packed meals timed so they are hot when you walk in.',
        icon: 'shopping-bag',
        jobHint: 'Lunch pickup for two, ready at 12:30 PM.',
      },
      {
        id: 'delivery',
        title: 'Delivery',
        benefit: 'Carefully packed local delivery directly from our kitchen.',
        icon: 'truck',
        jobHint: 'Family dinner delivered to our home.',
      },
      {
        id: 'catering',
        title: 'Catering',
        benefit: 'Office lunches and event platters delivered on schedule.',
        icon: 'briefcase',
        jobHint: 'Team lunch platters for 15 people.',
      },
      {
        id: 'weekend-brunch',
        title: 'Weekend Brunch',
        benefit: 'Lock in popular morning coffee and brunch seating ahead of the crowd.',
        icon: 'clock',
        jobHint: 'Saturday morning brunch table for 6.',
      },
      {
        id: 'private-events',
        title: 'Private Events',
        benefit: 'Dedicated dining room bookings for birthdays and team dinners.',
        icon: 'calendar',
        jobHint: 'Evening private dining space for a group celebration.',
      },
    ],
    reviews: [
      'Booked a table for six on a busy Friday evening in under a minute. Our seats were ready the moment we walked in.',
      'Used the chat assistant to ask about nut-free brunch options and reserve a morning table. Fast, clear, and helpful.',
      'Ordered office catering online without playing phone tag during lunch prep. Everything arrived hot and right on time.',
    ],
    faqQuickAnswers: {
      price:
        'Menu and catering quotes depend on party size and dishes selected. Share your group size and timing to get a clear estimate.',
      timing:
        'Kitchen and dining bookings are open Monday to Saturday, 8am to 6pm in this demo, with 24/7 online table requests.',
      area: 'Our dining room is central to {CITY} and our delivery and catering vans serve surrounding neighborhoods.',
    },
    faqs: [
      {
        question: 'How fast can you come?',
        answer:
          'Tables and takeaway orders are confirmed within minutes, and local delivery runs throughout open kitchen hours in {CITY}.',
      },
      {
        question: 'How does the quote work?',
        answer:
          'For catering and private events, tell us your headcount and date to receive a custom menu range right away.',
      },
      {
        question: 'Do you work after hours?',
        answer:
          'Guests can book tables, request catering, and ask allergy questions online 24/7 even when the kitchen is closed.',
      },
      {
        question: 'What if I need to reschedule?',
        answer:
          'Update your table time or party size anytime via your confirmation reminder or inside the chat assistant.',
      },
      {
        question: 'Are you licensed and insured?',
        answer:
          'Yes. Our kitchen holds full municipal food safety certification and commercial liability coverage.',
      },
      {
        question: 'How do I pay?',
        answer:
          'Payment is discussed after you confirm the job. No payment is taken in this demo.',
      },
    ],
    contactSummary:
      'Neighborhood kitchen in {CITY} for dine-in reservations, takeaway, and team catering.',
    ownerOneLiner:
      'Stops missed dinner-rush calls by letting guests book tables and ask menu questions instantly.',
  },
  {
    id: 'law-finance',
    number: 5,
    mode: 'website',
    category: 'Law / Accountant / Financial Advisor',
    businessType: 'Legal, Tax, and Financial Advisory Practice',
    brandName: 'ClearPath Legal and Finance',
    tagline: 'Practical Legal, Tax, and Advisory Counsel in {CITY}',
    primaryColor: '#1E293B',
    secondaryColor: '#475569',
    accentLightBg: '#F8FAFC',
    heroHeadline: 'Clear answers. Book a consult today.',
    heroSubheadline:
      'Straightforward guidance on contracts, taxes, business setup, and personal planning in {CITY}. Book a confidential consult online in under a minute.',
    heroVisualKind: 'legal',
    todaySlots: ['Today, 2:00 PM', 'Tomorrow, 10:00 AM', 'Tomorrow, 3:30 PM'],
    services: [
      {
        id: 'free-consult',
        title: 'Free Consult',
        benefit: 'A focused 20-minute intake call to map your options clearly.',
        icon: 'calendar',
        jobHint: 'Initial consult to review my situation and next steps.',
      },
      {
        id: 'contracts',
        title: 'Contracts',
        benefit: 'Drafting and plain-language reviews for vendor, lease, and client agreements.',
        icon: 'file-text',
        jobHint: 'Need a service contract or commercial lease reviewed.',
      },
      {
        id: 'tax-help',
        title: 'Tax Help',
        benefit: 'Year-round tax planning, filings, and clean bookkeeping reviews.',
        icon: 'briefcase',
        jobHint: 'Quarterly tax planning and small business filing.',
      },
      {
        id: 'business-setup',
        title: 'Business Setup',
        benefit: 'Entity formation, operating agreements, and compliance checklists.',
        icon: 'shield',
        jobHint: 'Setting up an LLC and clean accounting structure.',
      },
      {
        id: 'wills-family',
        title: 'Wills and Family',
        benefit: 'Structured estate plans, wills, and practical family documentation.',
        icon: 'heart',
        jobHint: 'Updating a family will and beneficiary documents.',
      },
      {
        id: 'financial-planning',
        title: 'Financial Planning',
        benefit: 'Long-term cash flow, retirement, and risk planning built around your goals.',
        icon: 'search',
        jobHint: 'Personal retirement and cash flow planning session.',
      },
    ],
    reviews: [
      'Booked an initial consult online late Tuesday evening and had a clear plan in hand by Wednesday afternoon.',
      'No confusing jargon or weeks waiting for a callback. The assistant collected our background details before we even met.',
      'Having an automatic reminder and checklist ahead of our tax review saved us hours of back-and-forth emails.',
    ],
    faqQuickAnswers: {
      price:
        'We share a transparent fee range after a quick intake review of your matter. Tell me what you need help with to schedule a consult.',
      timing:
        'Consultations run Monday to Saturday from 8am to 6pm, and online booking is open 24/7.',
      area: 'We meet clients in {CITY} in person or over secure video across the state.',
    },
    faqs: [
      {
        question: 'How fast can you come?',
        answer:
          'Initial consultations are usually available within 24 hours across {CITY} or via secure video call.',
      },
      {
        question: 'How does the quote work?',
        answer:
          'Share your topic in the quick quote tool and we provide a scope range during your intake call before engagement.',
      },
      {
        question: 'Do you work after hours?',
        answer:
          'Clients can submit intake notes and lock consultation slots online 24/7, including evenings and weekends.',
      },
      {
        question: 'What if I need to reschedule?',
        answer:
          'Use your confirmation link or the chat assistant anytime to move your meeting to another slot.',
      },
      {
        question: 'Are you licensed and insured?',
        answer:
          'Yes. Our advisors hold active state credentials and carry full professional liability coverage.',
      },
      {
        question: 'How do I pay?',
        answer:
          'Payment is discussed after you confirm the job. No payment is taken in this demo.',
      },
    ],
    contactSummary:
      'Trusted legal, tax, and financial advisory in {CITY} with simple online scheduling.',
    ownerOneLiner:
      'Turns late-night prospect searches into pre-qualified consultation bookings with full intake notes.',
  },
  {
    id: 'specialty-shop',
    number: 6,
    mode: 'website',
    category: 'Specialty Shop',
    businessType: 'Neighborhood Boutique and Specialty Store',
    brandName: 'The Corner Shop',
    tagline: 'Curated Goods, Repairs, and Local Pickup in {CITY}',
    primaryColor: '#7F1D1D',
    secondaryColor: '#B45309',
    accentLightBg: '#FEF2F2',
    heroHeadline: 'Find it today. Pick it up today.',
    heroSubheadline:
      'Thoughtful everyday goods, custom orders, and in-store assistance in {CITY}. Check stock, reserve an item, or book a pickup in seconds.',
    heroImage: '/src/assets/images/hero_restaurant_table_1795797274492.jpg',
    heroVisualKind: 'retail',
    todaySlots: ['Pickup Today, 1:00 PM', 'Pickup Today, 4:30 PM', 'Tomorrow, 10:00 AM'],
    services: [
      {
        id: 'in-store-pickup',
        title: 'In-Store Pickup',
        benefit: 'Reserve items online and pick them up wrapped and ready at the counter.',
        icon: 'shopping-bag',
        jobHint: 'Hold an item for same-day counter pickup.',
      },
      {
        id: 'special-orders',
        title: 'Special Orders',
        benefit: 'Request hard-to-find sizes, colors, or custom seasonal items.',
        icon: 'tag',
        jobHint: 'Request a specific color or size not on the shelf.',
      },
      {
        id: 'gift-wrapping',
        title: 'Gift Wrapping',
        benefit: 'Hand-wrapped gifts with handwritten cards ready for your event.',
        icon: 'sparkles',
        jobHint: 'Gift wrapping and card note for an upcoming birthday.',
      },
      {
        id: 'product-advice',
        title: 'Product Advice',
        benefit: 'Quick 1-on-1 guidance to match the right item to your needs.',
        icon: 'search',
        jobHint: 'Need help choosing the right gift or tool.',
      },
      {
        id: 'repairs',
        title: 'Repairs',
        benefit: 'Careful local tune-ups and small repairs that keep favorites lasting.',
        icon: 'wrench',
        jobHint: 'Drop off an item for a quick repair check.',
      },
      {
        id: 'delivery',
        title: 'Delivery',
        benefit: 'Same-day courier drop-off within {CITY} neighborhoods.',
        icon: 'truck',
        jobHint: 'Local gift delivery within the city today.',
      },
    ],
    reviews: [
      'Asked in chat if a gift set was on the shelf, reserved it in two messages, and picked it up wrapped on my way home.',
      'Love supporting a local shop that feels this effortless to coordinate with. Zero unanswered voicemails.',
      'Booked a quick drop-off for a repair and got a clear pickup reminder the moment it was ready.',
    ],
    faqQuickAnswers: {
      price:
        'Item prices and repair estimates are confirmed as soon as we verify stock or inspect the item. Tell me what you are looking for.',
      timing:
        'In-store pickup and consultations run Monday to Saturday, 8am to 6pm, with 24/7 online reservations.',
      area: 'Our shop serves all of {CITY} with same-day local courier delivery.',
    },
    faqs: [
      {
        question: 'How fast can you come?',
        answer:
          'Items in stock can be held within minutes for pickup or dispatched same day across {CITY}.',
      },
      {
        question: 'How does the quote work?',
        answer:
          'For custom orders and repairs, send a short note in the quote tool and our staff confirms an estimate right away.',
      },
      {
        question: 'Do you work after hours?',
        answer:
          'Our online reserve tool and AI assistant answer stock questions and hold items 24/7.',
      },
      {
        question: 'What if I need to reschedule?',
        answer:
          'Message the assistant or tap your reminder link anytime to extend your pickup hold.',
      },
      {
        question: 'Are you licensed and insured?',
        answer:
          'Yes. Our shop is fully registered, insured, and stands behind every item and repair.',
      },
      {
        question: 'How do I pay?',
        answer:
          'Payment is discussed after you confirm the job. No payment is taken in this demo.',
      },
    ],
    contactSummary:
      'Independent neighborhood shop in {CITY} offering instant holds, gift prep, and local delivery.',
    ownerOneLiner:
      'Answers stock questions after hours and holds in-store items before shoppers buy elsewhere.',
  },
  {
    id: 'ecommerce-store',
    number: 7,
    mode: 'website',
    category: 'E-commerce / Shopify Store',
    businessType: 'Direct-to-Consumer Online Store',
    brandName: 'Prime Store',
    tagline: 'Everyday Essentials Shipped Fast from {CITY}',
    primaryColor: '#111827',
    secondaryColor: '#2563EB',
    accentLightBg: '#F1F5F9',
    heroHeadline: 'Shop smart. Delivered fast.',
    heroSubheadline:
      'Curated daily gear, clean sizing support, and instant order help in {CITY} and nationwide. Get product recommendations or schedule local pickup in seconds.',
    heroVisualKind: 'ecommerce',
    todaySlots: ['Dispatch Today, 2:00 PM', 'Local Pickup, 4:30 PM', 'Priority Next-Day'],
    services: [
      {
        id: 'best-sellers',
        title: 'Best Sellers',
        benefit: 'Our most-requested everyday essentials stocked and ready to ship.',
        icon: 'sparkles',
        jobHint: 'Looking for top-rated everyday items in stock.',
      },
      {
        id: 'new-arrivals',
        title: 'New Arrivals',
        benefit: 'Fresh seasonal releases added with detailed fit and care notes.',
        icon: 'tag',
        jobHint: 'Want early access or details on new seasonal drops.',
      },
      {
        id: 'track-order',
        title: 'Track Order',
        benefit: 'Instant dispatch updates and local delivery window checks.',
        icon: 'truck',
        jobHint: 'Check dispatch timing on a recent order.',
      },
      {
        id: 'returns',
        title: 'Returns',
        benefit: 'Simple 30-day exchanges and return label scheduling.',
        icon: 'clock',
        jobHint: 'Exchange an item for a different size.',
      },
      {
        id: 'size-guide',
        title: 'Size Guide',
        benefit: 'Quick fit guidance so you order the right option the first time.',
        icon: 'search',
        jobHint: 'Need sizing advice before placing an order.',
      },
      {
        id: 'customer-help',
        title: 'Customer Help',
        benefit: 'Real answers on materials, care, and bulk gift orders.',
        icon: 'shopping-bag',
        jobHint: 'Question about bundle options or care instructions.',
      },
    ],
    reviews: [
      'Asked the assistant for sizing help at midnight, got a clear answer in seconds, and my order fit right out of the box.',
      'Needed to swap a delivery window while traveling and handled the whole update inside the chat without waiting for email support.',
      'Fast dispatch and clear updates from checkout to doorstep delivery.',
    ],
    faqQuickAnswers: {
      price:
        'Item pricing, bundle options, and shipping quotes are confirmed before checkout. Tell me which product or service you want help with.',
      timing:
        'Orders placed before cutoff ship same day Monday to Saturday, and our support assistant replies 24/7.',
      area: 'We offer same-day local dispatch across {CITY} plus tracked nationwide shipping.',
    },
    faqs: [
      {
        question: 'How fast can you come?',
        answer:
          'Local {CITY} couriers deliver same day on in-stock essentials, and tracked parcels leave our warehouse daily.',
      },
      {
        question: 'How does the quote work?',
        answer:
          'For bundle or custom orders, share what you need in the quick quote tool and receive an instant range confirmation.',
      },
      {
        question: 'Do you work after hours?',
        answer:
          'Our storefront and AI shopping assistant help with sizing, order tracking, and reservations 24/7.',
      },
      {
        question: 'What if I need to reschedule?',
        answer:
          'Update your delivery slot or exchange preference anytime through your confirmation text or chat.',
      },
      {
        question: 'Are you licensed and insured?',
        answer:
          'Yes. Every shipment is insured in transit and backed by our straightforward 30-day return policy.',
      },
      {
        question: 'How do I pay?',
        answer:
          'Payment is discussed after you confirm the job. No payment is taken in this demo.',
      },
    ],
    contactSummary:
      'Direct-to-consumer store delivering reliable everyday goods from {CITY}.',
    ownerOneLiner:
      'Stops cart abandonment by answering sizing, stock, and delivery questions in seconds.',
  },
  {
    id: 'single-real-estate-agent',
    number: 9,
    mode: 'website',
    category: 'Single Real Estate Agent',
    businessType: 'Dedicated Local Real Estate Advisor',
    brandName: 'Your Local Agent - Prime Homes',
    tagline: 'Personal Buying and Selling Guidance in {CITY}',
    primaryColor: '#0F766E',
    secondaryColor: '#1E293B',
    accentLightBg: '#F0FDFA',
    heroHeadline: 'Your home search, handled for you.',
    heroSubheadline:
      'One dedicated local advisor guiding your purchase or sale in {CITY}. Schedule a private tour, area briefing, or home valuation in 60 seconds.',
    heroImage: '/src/assets/images/hero_real_estate_home_1795797274827.jpg',
    heroVisualKind: 'photo',
    todaySlots: ['Today, 1:00 PM', 'Today, 4:30 PM', 'Tomorrow, 10:00 AM'],
    services: [
      {
        id: 'buyers-guide',
        title: 'Buyers Guide',
        benefit: 'Step-by-step tour planning, offer prep, and inspection checklists.',
        icon: 'home',
        jobHint: 'Planning to buy in the next 60 to 90 days.',
      },
      {
        id: 'sellers-guide',
        title: 'Sellers Guide',
        benefit: 'Pre-listing prep plan designed to attract serious local buyers.',
        icon: 'key',
        jobHint: 'Preparing my home for market this season.',
      },
      {
        id: 'home-valuation',
        title: 'Home Valuation',
        benefit: 'Street-level market review using current neighborhood comparables.',
        icon: 'search',
        jobHint: 'Request a walkthrough and current market valuation.',
      },
      {
        id: 'private-viewings',
        title: 'Private Viewings',
        benefit: 'One-on-one property tours scheduled around your calendar.',
        icon: 'calendar',
        jobHint: 'Tour two homes in my target neighborhood.',
      },
      {
        id: 'area-guide',
        title: 'Area Guide',
        benefit: 'Honest insights on commute times, parks, and neighborhood blocks.',
        icon: 'briefcase',
        jobHint: 'Comparing three neighborhoods in {CITY}.',
      },
      {
        id: 'mortgage-intro',
        title: 'Mortgage Intro',
        benefit: 'Warm introductions to responsive local loan officers.',
        icon: 'file-text',
        jobHint: 'Need a pre-approval intro before touring.',
      },
    ],
    reviews: [
      'Working with a single dedicated agent who actually responded in minutes made relocating to {CITY} completely stress-free.',
      'I booked a neighborhood tour from my phone while at work and walked through three matched homes the very next morning.',
      'Clear updates at every step, automatic viewing reminders, and honest advice on every property we toured.',
    ],
    faqQuickAnswers: {
      price:
        'Initial buyer tours, area guides, and home valuations have clear terms explained upfront before you commit to anything.',
      timing:
        'Private tours and calls are available Monday to Saturday, 8am to 6pm, and online booking works 24/7.',
      area: 'I specialize in neighborhoods throughout {CITY}. Tell me which pockets you are considering.',
    },
    faqs: [
      {
        question: 'How fast can you come?',
        answer:
          'Private tours and home valuation walkthroughs are typically scheduled within 24 hours across {CITY}.',
      },
      {
        question: 'How does the quote work?',
        answer:
          'Request your valuation or buyer consult in 30 seconds and receive a straightforward breakdown during your call.',
      },
      {
        question: 'Do you work after hours?',
        answer:
          'Yes. My online calendar and assistant capture tour requests and answer neighborhood questions 24/7.',
      },
      {
        question: 'What if I need to reschedule?',
        answer:
          'Reply to your reminder text or message the chat assistant anytime to adjust your tour slot.',
      },
      {
        question: 'Are you licensed and insured?',
        answer:
          'Yes. Fully licensed local real estate agent backed by state brokerage compliance and insurance.',
      },
      {
        question: 'How do I pay?',
        answer:
          'Payment is discussed after you confirm the job. No payment is taken in this demo.',
      },
    ],
    contactSummary:
      'Dedicated personal representation for home buyers and sellers across {CITY}.',
    ownerOneLiner:
      'Lets solo agents capture and book leads instantly even while showing properties.',
  },
  {
    id: 'salon-spa',
    number: 11,
    mode: 'website',
    category: 'Boutique / Salon / Spa',
    businessType: 'Hair Salon and Wellness Spa',
    brandName: 'Glow Studio',
    tagline: 'Hair, Skin, and Self-Care Appointments in {CITY}',
    primaryColor: '#BE185D',
    secondaryColor: '#DB2777',
    accentLightBg: '#FDF2F8',
    heroHeadline: 'Book your glow in 60 seconds.',
    heroSubheadline:
      'Precision haircuts, color, facials, and relaxing spa care in {CITY}. Pick your treatment and stylist time online without waiting for a front-desk callback.',
    heroImage: '/src/assets/images/hero_salon_studio_1795797275028.jpg',
    heroVisualKind: 'photo',
    todaySlots: ['Today, 12:30 PM', 'Today, 3:45 PM', 'Tomorrow, 10:15 AM'],
    services: [
      {
        id: 'haircut-colour',
        title: 'Haircut and Colour',
        benefit: 'Tailored cuts, dimensional color, and healthy gloss treatments.',
        icon: 'sparkles',
        jobHint: 'Women or men haircut with root touch-up or gloss.',
      },
      {
        id: 'facial',
        title: 'Facial',
        benefit: 'Custom hydrating and calming facials tailored to your skin goals.',
        icon: 'heart',
        jobHint: 'Deep hydration facial for sensitive skin.',
      },
      {
        id: 'mani-pedi',
        title: 'Manicure and Pedicure',
        benefit: 'Clean nail shaping, cuticle care, and long-wear polish finishes.',
        icon: 'clock',
        jobHint: 'Classic manicure and spa pedicure combo.',
      },
      {
        id: 'massage',
        title: 'Massage',
        benefit: 'Targeted deep-tissue or relaxation massage to ease tight shoulders.',
        icon: 'shield',
        jobHint: '60-minute relaxation massage session.',
      },
      {
        id: 'bridal',
        title: 'Bridal',
        benefit: 'Trial sessions and calm event-day hair and skin preparation.',
        icon: 'calendar',
        jobHint: 'Bridal hair and skincare trial consultation.',
      },
      {
        id: 'membership',
        title: 'Membership',
        benefit: 'Monthly self-care visits with priority booking windows.',
        icon: 'key',
        jobHint: 'Interested in monthly blowouts or facial visits.',
      },
    ],
    reviews: [
      'Booked a Friday afternoon facial while waiting for coffee. Three taps, instant confirmation, and zero front-desk phone tag.',
      'The assistant helped me match the right color service and locked my Saturday slot in under a minute.',
      'Clean studio, friendly stylists, and the day-before text reminder made rescheduling effortless once when work ran late.',
    ],
    faqQuickAnswers: {
      price:
        'Treatment quotes depend on hair length, color steps, or session time. Share what you want done and we will provide a clear range.',
      timing:
        'Studio appointments run Monday to Saturday, 8am to 6pm, and online booking is open 24/7.',
      area: 'Our studio welcomes guests from across {CITY} with easy neighborhood parking.',
    },
    faqs: [
      {
        question: 'How fast can you come?',
        answer:
          'Same-day openings are often available for cuts, nails, and facials across {CITY}.',
      },
      {
        question: 'How does the quote work?',
        answer:
          'Choose your treatment in the quick quote tool to see next steps. Your stylist confirms exact timing and quote before starting.',
      },
      {
        question: 'Do you work after hours?',
        answer:
          'Guests can book appointments, ask service questions, and adjust slots online 24/7 even when stylists are with clients.',
      },
      {
        question: 'What if I need to reschedule?',
        answer:
          'Tap your reminder text or message our chat assistant anytime to move your appointment smoothly.',
      },
      {
        question: 'Are you licensed and insured?',
        answer:
          'Yes. All stylists, estheticians, and therapists are state-licensed and follow strict studio sanitation standards.',
      },
      {
        question: 'How do I pay?',
        answer:
          'Payment is discussed after you confirm the job. No payment is taken in this demo.',
      },
    ],
    contactSummary:
      'Boutique salon and wellness studio in {CITY} with instant online booking.',
    ownerOneLiner:
      'Keeps stylists focused on guests while the AI assistant fills empty chairs and stops no-shows.',
  },
  {
    id: 'gym-fitness',
    number: 13,
    mode: 'website',
    category: 'Gym / Fitness',
    businessType: 'Strength, Conditioning, and Personal Training Club',
    brandName: 'Prime Fitness Club',
    tagline: 'Coaching, Group Classes, and Strength in {CITY}',
    primaryColor: '#111827',
    secondaryColor: '#65A30D',
    accentLightBg: '#F7FEE7',
    heroHeadline: 'Your first class is free. Book it now.',
    heroSubheadline:
      'Coach-led group classes, personal training, and clean recovery spaces in {CITY}. Claim your trial class or coaching consult online in seconds.',
    heroVisualKind: 'fitness',
    todaySlots: ['Class Today, 5:30 PM', 'Intro Today, 6:30 PM', 'Morning Tomorrow, 7:30 AM'],
    services: [
      {
        id: 'personal-training',
        title: 'Personal Training',
        benefit: 'Structured 1-on-1 coaching built around your strength and mobility.',
        icon: 'dumbbell',
        jobHint: 'Want a 1-on-1 coaching intro and movement check.',
      },
      {
        id: 'group-classes',
        title: 'Group Classes',
        benefit: 'Small-group conditioning sessions with coach feedback every rep.',
        icon: 'clock',
        jobHint: 'Reserve a spot in an evening conditioning class.',
      },
      {
        id: 'yoga',
        title: 'Yoga',
        benefit: 'Guided mobility and breath sessions to balance heavy training days.',
        icon: 'heart',
        jobHint: 'Looking for an evening flexibility and recovery class.',
      },
      {
        id: 'strength',
        title: 'Strength',
        benefit: 'Progressive barbell and kettlebell programs for every fitness level.',
        icon: 'shield',
        jobHint: 'Beginner-friendly strength fundamentals session.',
      },
      {
        id: 'nutrition-plan',
        title: 'Nutrition Plan',
        benefit: 'Practical daily meal habits tailored to your schedule.',
        icon: 'sparkles',
        jobHint: 'Nutrition check-in alongside weekly workouts.',
      },
      {
        id: 'membership',
        title: 'Membership',
        benefit: 'Flexible access options starting with a no-pressure trial visit.',
        icon: 'key',
        jobHint: 'Tour the gym and try a first free class.',
      },
    ],
    reviews: [
      'Claimed my free trial class at 10pm after work and walked into a welcoming, well-organized session the next afternoon.',
      'The chat answered my beginner questions right away without pushy sales calls, so I actually showed up.',
      'Clean equipment, supportive coaches, and text reminders that keep my training week consistent.',
    ],
    faqQuickAnswers: {
      price:
        'Your first trial class is free, and membership or coaching options are shared clearly during your visit with zero pressure.',
      timing:
        'Classes and coaching intros run Monday to Saturday, 8am to 6pm in this demo, with 24/7 online class booking.',
      area: 'Our club serves members across {CITY} with dedicated parking and shower suites.',
    },
    faqs: [
      {
        question: 'How fast can you come?',
        answer:
          'You can join a trial class or book a coach intro today or tomorrow across open {CITY} club slots.',
      },
      {
        question: 'How does the quote work?',
        answer:
          'Pick your training interest in the quick tool and we match you with the right trial or coaching option.',
      },
      {
        question: 'Do you work after hours?',
        answer:
          'Our class calendar and AI assistant are live 24/7 so you can lock your spot whenever motivation strikes.',
      },
      {
        question: 'What if I need to reschedule?',
        answer:
          'Switch your class or intro session anytime via your confirmation text or chat assistant.',
      },
      {
        question: 'Are you licensed and insured?',
        answer:
          'Yes. Every coach holds accredited training certifications and the facility carries full liability insurance.',
      },
      {
        question: 'How do I pay?',
        answer:
          'Payment is discussed after you confirm the job. No payment is taken in this demo.',
      },
    ],
    contactSummary:
      'Supportive strength, conditioning, and personal coaching club in {CITY}.',
    ownerOneLiner:
      'Turns late-night fitness signups into booked trial classes with automatic day-before reminders.',
  },
  {
    id: 'car-auto',
    number: 14,
    mode: 'website',
    category: 'Car Dealership / Auto Service',
    businessType: 'Auto Service Center and Vehicle Sales',
    brandName: 'Prime Auto',
    tagline: 'Trusted Auto Service and Vehicle Inspections in {CITY}',
    primaryColor: '#991B1B',
    secondaryColor: '#374151',
    accentLightBg: '#FEF2F2',
    heroHeadline: 'Book your service. Drive away same day.',
    heroSubheadline:
      'Honest maintenance, brake checks, tire service, and vetted vehicles in {CITY}. Lock a service bay or test drive online in 60 seconds.',
    heroVisualKind: 'auto',
    todaySlots: ['Bay Today, 1:00 PM', 'Bay Today, 3:30 PM', 'Bay Tomorrow, 8:30 AM'],
    services: [
      {
        id: 'car-service',
        title: 'Car Service',
        benefit: 'Multi-point factory maintenance to keep your vehicle reliable.',
        icon: 'car',
        jobHint: 'Scheduled mileage check and fluid inspection.',
      },
      {
        id: 'oil-change',
        title: 'Oil Change',
        benefit: 'Fast synthetic oil and filter service while you wait.',
        icon: 'droplet',
        jobHint: 'Full synthetic oil and filter change.',
      },
      {
        id: 'brake-check',
        title: 'Brake Check',
        benefit: 'Pad, rotor, and fluid safety inspections with clear findings.',
        icon: 'shield',
        jobHint: 'Squeaking brakes or vibration when stopping.',
      },
      {
        id: 'tyre-service',
        title: 'Tyre Service',
        benefit: 'Rotations, balancing, alignment checks, and fresh tire fitting.',
        icon: 'wrench',
        jobHint: 'Tire rotation and pressure warning light check.',
      },
      {
        id: 'buy-car',
        title: 'Buy a Car',
        benefit: 'Inspected pre-owned vehicles with no-pressure test drives.',
        icon: 'key',
        jobHint: 'Schedule a test drive for a family SUV.',
      },
      {
        id: 'trade-in',
        title: 'Trade-In Valuation',
        benefit: 'Same-day in-person vehicle appraisal with clear terms.',
        icon: 'search',
        jobHint: 'Appraise my current sedan for a trade-in.',
      },
    ],
    reviews: [
      'Booked a brake check on my phone when a warning light came on, dropped the car off at 1pm, and drove home before dinner.',
      'No endless hold music just to schedule an oil change. Got a clear quote range and an exact pickup text.',
      'Booked a test drive and trade-in check together in one slot. Straightforward team from arrival to handoff.',
    ],
    faqQuickAnswers: {
      price:
        'We provide an upfront service quote range once we know your vehicle and issue, and confirm before any work starts.',
      timing:
        'Service bays and test drives run Monday to Saturday, 8am to 6pm, with 24/7 online booking.',
      area: 'Our workshop and showroom serve drivers across {CITY} and surrounding suburbs.',
    },
    faqs: [
      {
        question: 'How fast can you come?',
        answer:
          'Same-day service bays are often open for oil changes, brake checks, and tire work in {CITY}.',
      },
      {
        question: 'How does the quote work?',
        answer:
          'Answer three quick questions to request an estimate range. Your advisor confirms exact parts and labor before touching the car.',
      },
      {
        question: 'Do you work after hours?',
        answer:
          'You can book a service bay, request a quote, or schedule a test drive online 24/7.',
      },
      {
        question: 'What if I need to reschedule?',
        answer:
          'Use your confirmation message or chat assistant anytime to move your drop-off window.',
      },
      {
        question: 'Are you licensed and insured?',
        answer:
          'Yes. All mechanics are certified technicians and our facility carries full garage-keeper insurance.',
      },
      {
        question: 'How do I pay?',
        answer:
          'Payment is discussed after you confirm the job. No payment is taken in this demo.',
      },
    ],
    contactSummary:
      'Full-service auto workshop and inspected vehicle showroom in {CITY}.',
    ownerOneLiner:
      'Keeps service bays full by letting drivers book repairs and test drives in seconds.',
  },
  // AUDIT / DASHBOARD SAMPLES (Categories 10, 12, 15)
  {
    id: 'retail-audit-dashboard',
    number: 10,
    mode: 'dashboard',
    category: 'Big Retailer / Supermarket Audit',
    businessType: 'Retail Operations and Catalog Audit',
    brandName: 'Prime Mart Audit Dashboard',
    tagline: 'Catalog, Pricing, and Stock Audit for {CITY} Stores',
    primaryColor: '#14532D',
    secondaryColor: '#65A30D',
    accentLightBg: '#F7FEE7',
    heroHeadline: 'Every product, price, and stock issue in one place.',
    heroSubheadline:
      'Live retail audit workspace highlighting pricing mismatches, out-of-stock shelf gaps, and incomplete product listings across {CITY} store channels.',
    heroVisualKind: 'retail',
    todaySlots: [],
    services: [],
    reviews: [],
    faqQuickAnswers: {
      price:
        'Select any finding row and ask the assistant to break down what caused the mismatch and how to fix it.',
      timing:
        'Audit checks run ahead of daily store restocks and online catalog syncs.',
      area: 'Covers online storefront listings and regional store inventory across {CITY}.',
    },
    faqs: [],
    contactSummary:
      'Actionable store catalog and pricing audit built for supermarket and multi-aisle retail teams.',
    ownerOneLiner:
      'Shows retail owners every pricing error, stock gap, and missing listing with instant AI fix guidance.',
    auditSections: [
      'Price errors list',
      'Stock gaps list',
      'Missing product info list',
      'Top fixes this week',
    ],
    auditSummaryText:
      'Review active catalog issues prioritized by severity. Filter by High, Medium, or Low, search any SKU or aisle, and click Ask AI to inspect the exact fix.',
    findings: [
      {
        id: 'RM-101',
        severity: 'High',
        category: 'Price Error',
        whatIsWrong: 'Online unit price differs from shelf tag at checkout.',
        whereItIs: 'Produce Aisle, Organic Avocado 4-Pack (SKU-4410)',
        whyItMatters:
          'Customers abandon pickup baskets or dispute charges at the register when online and shelf prices conflict.',
        howToFix:
          'Sync POS master price table to the web storefront feed and lock automatic nightly reconciliation.',
        aiSummary:
          'This price error happens when store POS promotions update locally without pushing to the online pickup feed. Re-sync the POS price rule and enable a pre-checkout price check.',
      },
      {
        id: 'RM-102',
        severity: 'High',
        category: 'Stock Gap',
        whatIsWrong: 'Top-selling milk SKU shows Available online while backroom count is zero.',
        whereItIs: 'Dairy Cooler, Whole Milk Gallon (SKU-1082)',
        whyItMatters:
          'Pickers must substitute or cancel items after the customer already booked a delivery slot.',
        howToFix:
          'Set a safety buffer threshold on fast-moving dairy items and auto-hide online once shelf count drops below buffer.',
        aiSummary:
          'Fast-moving perishables need a safety stock buffer. Setting an automatic reserve threshold prevents customers from ordering out-of-stock gallons during peak hours.',
      },
      {
        id: 'RM-103',
        severity: 'High',
        category: 'Price Error',
        whatIsWrong: 'Multi-buy bundle discount fails to apply on mobile pickup checkout.',
        whereItIs: 'Beverages, Sparkling Water 12-Pack Bundle (SKU-2914)',
        whyItMatters:
          'Shoppers remove items from their cart when advertised weekly deal savings fail to appear.',
        howToFix:
          'Map the weekly circular promo ID directly to the mobile cart discount engine and test a 2-pack checkout.',
        aiSummary:
          'The weekly deal tag is displaying on the product card, but the promo ID was never linked to the mobile cart rule. Linking the promo rule fixes checkout instantly.',
      },
      {
        id: 'RM-104',
        severity: 'Medium',
        category: 'Missing Info',
        whatIsWrong: 'Allergen and ingredient table missing on bakery product pages.',
        whereItIs: 'In-Store Bakery, Sourdough Country Loaf (SKU-3120)',
        whyItMatters:
          'Customers with dietary restrictions skip purchasing when gluten or nut details are missing.',
        howToFix:
          'Import standardized bakery nutrition labels into the catalog CMS and require allergen fields before publishing.',
        aiSummary:
          'Shoppers rely on allergen tags before adding fresh bakery items to pickup orders. Adding the nutrition block from your bakery supplier sheet resolves compliance and buyer hesitation.',
      },
      {
        id: 'RM-105',
        severity: 'Medium',
        category: 'Stock Gap',
        whatIsWrong: 'Weekend grill charcoal stocked in aisle display but unmapped in pickup system.',
        whereItIs: 'Seasonal Endcap, Hardwood Briquettes (SKU-7741)',
        whyItMatters:
          'Online shoppers search for seasonal items and assume the store does not carry them.',
        howToFix:
          'Assign seasonal endcap bin locations to the picker app so online inventory reflects floor stock.',
        aiSummary:
          'Seasonal endcaps often bypass main aisle mapping. Adding the endcap bin code makes the item searchable online and gives pickers the exact shelf location.',
      },
      {
        id: 'RM-106',
        severity: 'Low',
        category: 'Missing Info',
        whatIsWrong: 'Unit weight missing from fresh herb product titles.',
        whereItIs: 'Produce Aisle, Fresh Cilantro & Basil Bunches (SKU-4590)',
        whyItMatters:
          'Shoppers cannot tell whether they are ordering a single bunch or a bulk pack.',
        howToFix:
          'Standardize product titles to include pack weight or bunch count across all fresh produce items.',
        aiSummary:
          'Adding clear unit labels like "1 bunch" eliminates guesswork for pickup shoppers and reduces support messages.',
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
    tagline: 'End-to-End User Flow and Documentation Audit',
    primaryColor: '#4338CA',
    secondaryColor: '#4F46E5',
    accentLightBg: '#EEF2FF',
    heroHeadline: 'Your docs, tested like a real user.',
    heroSubheadline:
      'Every broken onboarding flow, stale code example, and documentation gap surfaced in one structured audit with exact reproduction steps and fixes.',
    heroVisualKind: 'legal',
    todaySlots: [],
    services: [],
    reviews: [],
    faqQuickAnswers: {
      price:
        'Click Ask AI on any finding row to walk through reproduction steps, user impact, and the recommended fix.',
      timing:
        'Each audit runs against live onboarding, API quickstarts, and billing docs.',
      area: 'Covers web app onboarding, developer docs, webhook guides, and account settings.',
    },
    faqs: [],
    contactSummary:
      'Hands-on QA and developer documentation audit built for SaaS product and engineering teams.',
    ownerOneLiner:
      'Shows SaaS founders exact broken user flows and stale docs costing them trial activations.',
    auditSections: [
      'Top 3 broken flows',
      'Docs gaps list',
      'Fix list with code snippets',
      'Priority table',
    ],
    auditSummaryText:
      'Inspect findings tested from a first-time user perspective. Filter by High, Medium, or Low severity, search by endpoint or screen, and click Ask AI for exact reproduction steps.',
    findings: [
      {
        id: 'QA-201',
        severity: 'High',
        category: 'Broken Flow',
        whatIsWrong: 'Quickstart cURL example uses deprecated auth header and returns Unauthorized.',
        whereItIs: 'Docs / Getting Started / First API Request',
        whyItMatters:
          'New developers fail on step two of onboarding and leave before testing the product.',
        howToFix:
          'Update the snippet to pass Bearer authentication and add an inline verification response example.',
        codeSnippet:
          'curl -X POST https://api.example.com/v2/projects \\\n  -H "Authorization: Bearer $API_TOKEN" \\\n  -H "Content-Type: application/json"',
        aiSummary:
          'Reproduction: Copy the quickstart snippet from step 2 and run it with a fresh token. Result: Server rejects the legacy X-Auth-Key header. Fix: Replace with standard Authorization Bearer header.',
      },
      {
        id: 'QA-202',
        severity: 'High',
        category: 'Broken Flow',
        whatIsWrong: 'Team invite button stays disabled after typing a valid email with uppercase letters.',
        whereItIs: 'App / Workspace Settings / Invite Teammates',
        whyItMatters:
          'Admins trying to onboard teammates hit a silent dead end with no error message.',
        howToFix:
          'Normalize email input to lowercase before validation and display a clear inline hint if format is invalid.',
        codeSnippet:
          'const normalizedEmail = emailInput.trim().toLowerCase();\nconst isValid = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(normalizedEmail);',
        aiSummary:
          'Reproduction: Type "Alex@Company.com" into the invite modal. The regex fails on uppercase characters without showing an error. Fix: Lowercase and trim input prior to validation.',
      },
      {
        id: 'QA-203',
        severity: 'High',
        category: 'Broken Flow',
        whatIsWrong: 'Webhook signature guide omits raw request body requirement.',
        whereItIs: 'Docs / Webhooks / Verifying Signatures',
        whyItMatters:
          'Developers parse JSON first, causing every webhook signature check to fail in production.',
        howToFix:
          'Document raw body middleware explicitly with a working Node.js Express example.',
        codeSnippet:
          'app.post("/webhooks", express.raw({ type: "application/json" }), (req, res) => {\n  const valid = verifySignature(req.body, req.headers["x-signature"]);\n  res.sendStatus(valid ? 200 : 400);\n});',
        aiSummary:
          'Reproduction: Follow the current Express webhook guide using express.json(). Signature verification fails because whitespace changes. Fix: Use express.raw() on the webhook route.',
      },
      {
        id: 'QA-204',
        severity: 'Medium',
        category: 'Docs Gap',
        whatIsWrong: 'Pagination cursor parameter documented as "page_token" instead of "cursor".',
        whereItIs: 'Docs / API Reference / List Events',
        whyItMatters:
          'Integrations silently receive page one repeatedly when passing the wrong query parameter.',
        howToFix:
          'Update parameter table and TypeScript SDK example to use "cursor".',
        aiSummary:
          'When testing List Events beyond the first batch, passing page_token is ignored by the API. Renaming the documented parameter to cursor matches live server behavior.',
      },
      {
        id: 'QA-205',
        severity: 'Medium',
        category: 'Docs Gap',
        whatIsWrong: 'Missing screenshot and role permissions table for SSO configuration.',
        whereItIs: 'Docs / Security / SAML Single Sign-On',
        whyItMatters:
          'Enterprise IT admins open support tickets because field names do not match the current UI.',
        howToFix:
          'Replace outdated setup steps with current Identity Provider field mapping and annotated screen callouts.',
        aiSummary:
          'The SSO screen was redesigned recently, leaving three field labels out of sync with the docs. Updating the field table removes common IT setup friction.',
      },
      {
        id: 'QA-206',
        severity: 'Low',
        category: 'Docs Gap',
        whatIsWrong: 'Rate limit retry guide lacks recommended backoff interval explanation.',
        whereItIs: 'Docs / Guides / Rate Limits and Retries',
        whyItMatters:
          'Clients retry immediately in tight loops instead of reading the Retry-After header.',
        howToFix:
          'Add a short Retry-After header snippet and recommended exponential delay pattern.',
        aiSummary:
          'Adding a five-line retry helper prevents client scripts from hammering the endpoint during bursts.',
      },
    ],
    secondaryRows: {
      title: 'Audited User Journeys',
      rows: [
        {label: 'New User Quickstart', detail: 'Auth header snippet update needed', status: 'Attention'},
        {label: 'Team Member Invites', detail: 'Uppercase email validation blocker', status: 'Delayed'},
        {label: 'Webhook Verification', detail: 'Raw body middleware note missing', status: 'Attention'},
        {label: 'Billing & Plan Upgrade', detail: 'Flows tested cleanly end to end', status: 'On Track'},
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
    tagline: 'Inventory, Orders, and Supplier Tracking for {CITY} Distribution',
    primaryColor: '#1E3A8A',
    secondaryColor: '#0EA5E9',
    accentLightBg: '#F0F9FF',
    heroHeadline: 'Stock, orders, and deliveries in one view.',
    heroSubheadline:
      'Monitor low-stock warehouse alerts, delayed wholesale shipments, and supplier lead times across {CITY} routes in a single operational view.',
    heroVisualKind: 'retail',
    todaySlots: [],
    services: [],
    reviews: [],
    faqQuickAnswers: {
      price:
        'Click Ask AI on any low-stock or late-order row to review reorder suggestions and delivery follow-up steps.',
      timing:
        'Warehouse stock counts and route dispatch alerts update ahead of daily truck loading.',
      area: 'Covers central warehouse bays and regional wholesale delivery routes around {CITY}.',
    },
    faqs: [],
    contactSummary:
      'Wholesale distribution control view built for warehouse managers and supply teams.',
    ownerOneLiner:
      'Gives distributors instant visibility into low stock, late deliveries, and automated reorder actions.',
    auditSections: [
      'Low stock alerts',
      'Late orders list',
      'Order tracking',
      'Supplier list',
    ],
    auditSummaryText:
      'Track active fulfillment exceptions across warehouse bins and delivery routes. Filter by High, Medium, or Low priority, search by SKU or route, and click Ask AI for reorder or dispatch actions.',
    findings: [
      {
        id: 'WS-301',
        severity: 'High',
        category: 'Low Stock',
        whatIsWrong: 'Heavy-duty shipping cartons below minimum warehouse reorder threshold.',
        whereItIs: 'Bay A-14, Corrugated Carton 18x14x12 (SKU-BOX-18)',
        whyItMatters:
          'Packing lines stall when standard box sizes run out mid-shift.',
        howToFix:
          'Trigger purchase order with primary packaging supplier for next-morning dock delivery.',
        aiSummary:
          'Recommended action: Issue a priority replenishment order with Midwest Packaging Supply today so morning packing shifts are not interrupted.',
      },
      {
        id: 'WS-302',
        severity: 'High',
        category: 'Late Order',
        whatIsWrong: 'Route 4 wholesale pallet shipment missed scheduled morning dock departure.',
        whereItIs: 'Order #ORD-8824, North {CITY} Commercial Route',
        whyItMatters:
          'Receiving docks at retail accounts close early afternoon, risking a full-day delivery delay.',
        howToFix:
          'Reassign pallet to afternoon express van and send updated ETA notice to the receiving manager.',
        aiSummary:
          'Order #ORD-8824 is staged at Loading Door 3 waiting on carrier pickup. Moving it to the afternoon van preserves same-day delivery before the buyer dock closes.',
      },
      {
        id: 'WS-303',
        severity: 'High',
        category: 'Low Stock',
        whatIsWrong: 'Food-grade nitrile gloves down to emergency reserve pallet.',
        whereItIs: 'Bay C-04, Disposable Gloves Case Pack (SKU-GLV-09)',
        whyItMatters:
          'Repeat restaurant and clinic accounts order this case pack weekly.',
        howToFix:
          'Split reorder between backup regional distributor and standing weekly supplier.',
        aiSummary:
          'Lead time from the primary supplier is four days. Placing a bridge order with your secondary regional supplier covers standing weekly customer accounts.',
      },
      {
        id: 'WS-304',
        severity: 'Medium',
        category: 'Late Order',
        whatIsWrong: 'Supplier inbound shipment delayed at regional freight hub.',
        whereItIs: 'Inbound PO-419, Harbor Paper Products',
        whyItMatters:
          'Two pending customer backorders depend on this inbound pallet.',
        howToFix:
          'Hold partial fulfillment notice for affected accounts and offer split shipment on in-stock items.',
        aiSummary:
          'PO-419 is held at the regional hub. Notifying the two affected customers with an automatic split-ship option prevents order cancellations.',
      },
      {
        id: 'WS-305',
        severity: 'Medium',
        category: 'Order Tracking',
        whatIsWrong: 'Delivery signature scan missing from completed drop-off.',
        whereItIs: 'Order #ORD-8791, Central {CITY} Kitchen Supply',
        whyItMatters:
          'Invoice reconciliation waits until proof of delivery is attached.',
        howToFix:
          'Request driver photo confirmation upload before end-of-shift route closeout.',
        aiSummary:
          'The route driver completed the stop, but the tablet did not sync the signature image. Prompting a quick photo sync closes out the order record.',
      },
      {
        id: 'WS-306',
        severity: 'Low',
        category: 'Supplier Review',
        whatIsWrong: 'Backup cold-pack supplier contact sheet needs quarterly lead-time check.',
        whereItIs: 'Supplier Directory, Insulated Cold Packs',
        whyItMatters:
          'Verified lead times prevent last-minute scrambling during warm weather spikes.',
        howToFix:
          'Confirm updated lead times and minimum order rules with supplier rep this week.',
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

export function getSampleById(id: string | null): SampleConfig {
  if (!id) return SAMPLES[0];
  return SAMPLES.find((s) => s.id === id) || SAMPLES[0];
}
