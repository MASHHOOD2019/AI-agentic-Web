export type SampleMode = 'website' | 'dashboard';

export type ServiceIconKey =
  | 'wrench'
  | 'thermometer'
  | 'zap'
  | 'droplet'
  | 'sparkles'
  | 'shield'
  | 'calendar'
  | 'home'
  | 'key'
  | 'utensils'
  | 'shopping-bag'
  | 'truck'
  | 'briefcase'
  | 'file-text'
  | 'heart'
  | 'dumbbell'
  | 'car'
  | 'clock'
  | 'search'
  | 'tag';

export interface ServiceItem {
  id: string;
  title: string;
  benefit: string;
  automationTag: string;
  icon: ServiceIconKey;
  jobHint: string;
  durationNote?: string;
  pricingNote?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export type FindingSeverity = 'High' | 'Medium' | 'Low';

export interface AuditFinding {
  id: string;
  severity: FindingSeverity;
  category: string;
  whatIsWrong: string;
  whereItIs: string;
  whyItMatters: string;
  howToFix: string;
  agentAction: string;
  preventionNote: string;
  codeSnippet?: string;
  aiSummary: string;
}

export interface DashboardPanelRow {
  label: string;
  detail: string;
  status: 'Attention' | 'Delayed' | 'On Track';
}

export interface AutomationSimulation {
  sampleInput: string;
  triageSummary: string;
  slotMatchSummary: string;
  reminderSummary: string;
  handoffSummary: string;
}

export interface QuoteFormConfig {
  heading: string;
  description: string;
  detailLabel: string;
  detailOptions: string[];
  notesLabel: string;
  notesPlaceholder: string;
}

export interface BookingSettings {
  timeWindows: string[];
  locationLabel: string;
  requiresLocation: boolean;
}

export interface ChatbotInstructions {
  scopePolicy: string;
  pricingPolicy: string;
  handoffPolicy: string;
  hoursSummary: string;
}

export interface ContactConfig {
  demoPhone: string;
  demoEmail: string;
  addressNote: string;
}

export interface SampleConfig {
  id: string;
  number: number;
  mode: SampleMode;
  category: string;
  businessType: string;
  brandName: string;
  logoInitials: string;
  tagline: string;
  aiAgentJob: string;
  agenticAutomations: string;
  primaryColor: string;
  secondaryColor: string;
  accentLightBg: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroImage?: string;
  heroVisualKind: 'photo' | 'auto' | 'fitness' | 'legal' | 'retail' | 'ecommerce';
  hours: string;
  serviceAreaSummary: string;
  trustHighlights: string[];
  todaySlots: string[];
  services: ServiceItem[];
  simulation: AutomationSimulation;
  illustrativeScenarios: string[];
  quoteFormConfig: QuoteFormConfig;
  bookingSettings: BookingSettings;
  chatbotInstructions: ChatbotInstructions;
  contactConfig: ContactConfig;
  faqQuickAnswers: {
    price: string;
    timing: string;
    area: string;
  };
  faqs: FaqItem[];
  contactSummary: string;
  ownerOneLiner: string;
  // Dashboard-only fields (Categories 10, 12, 15)
  auditChecks?: string[];
  auditSections?: string[];
  auditSummaryText?: string;
  findings?: AuditFinding[];
  secondaryRows?: {
    title: string;
    rows: DashboardPanelRow[];
  };
}

export interface BookingDraft {
  service: string;
  date: string;
  time: string;
  area: string;
  notes: string;
}

export interface ChatMessage {
  id: string;
  sender: 'agent' | 'user';
  text: string;
  stepBadge?: string;
  responseMode?: 'live-ai' | 'demo-scripted' | 'handoff';
  needsHumanHandoff?: boolean;
  quickReplies?: string[];
  timestamp: string;
}
