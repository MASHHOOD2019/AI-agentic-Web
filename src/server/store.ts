import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {SessionMemoryContext} from '../types';
import {cleanText, isSafeWebhookUrl} from './security';

export type StorageBackendMode =
  | 'supabase-postgres'
  | 'local-file'
  | 'serverless-ephemeral';

export interface StoredBookingRecord {
  referenceId: string;
  type: 'booking';
  status: 'requested' | 'pending_confirmation';
  sampleId: string;
  brandName: string;
  city: string;
  service: string;
  preferredDate: string;
  preferredTime: string;
  area: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  notes?: string;
  source: 'chat-agent' | 'website-form';
  createdAt: string;
}

export interface StoredQuoteRecord {
  referenceId: string;
  type: 'quote';
  status: 'pending_business_review';
  sampleId: string;
  brandName: string;
  city: string;
  service: string;
  detailOption: string;
  requirements: string;
  timeframe: string;
  area?: string;
  pricingMode: string;
  pricingRuleSummary: string;
  customerName: string;
  customerContact: string;
  source: 'chat-agent' | 'website-form';
  createdAt: string;
}

export interface StoredInquiryRecord {
  referenceId: string;
  type: 'inquiry';
  status: 'received';
  name: string;
  email: string;
  businessType: string;
  capabilities: string[];
  notes: string;
  createdAt: string;
}

export interface StoredHandoffRecord {
  referenceId: string;
  type: 'handoff';
  status: 'handoff_queued';
  sampleId: string;
  brandName: string;
  city: string;
  urgency: 'normal' | 'urgent';
  reason: string;
  summary: string;
  customerName: string;
  customerContact: string;
  createdAt: string;
}

export interface StoredErrorLog {
  id: string;
  endpoint: string;
  code: string;
  summary: string;
  createdAt: string;
}

interface StoreSnapshot {
  sessions: Record<string, SessionMemoryContext>;
  bookings: StoredBookingRecord[];
  quotes: StoredQuoteRecord[];
  inquiries: StoredInquiryRecord[];
  handoffs: StoredHandoffRecord[];
  errorLogs: StoredErrorLog[];
}

const MAX_RECORDS = 200;
const memoryFallbackStore: StoreSnapshot = {
  sessions: {},
  bookings: [],
  quotes: [],
  inquiries: [],
  handoffs: [],
  errorLogs: [],
};

function hasSupabaseConfig(): {url: string; key: string} | null {
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !key) return null;
  if (!isSafeWebhookUrl(url)) return null;
  return {url, key};
}

export function getStorageStatus(): {
  backend: StorageBackendMode;
  webhookConfigured: boolean;
} {
  const supabase = hasSupabaseConfig();
  const webhook = (process.env.LEAD_WEBHOOK_URL || '').trim();
  const webhookConfigured = Boolean(webhook && isSafeWebhookUrl(webhook));
  if (supabase) {
    return {backend: 'supabase-postgres', webhookConfigured};
  }
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return {backend: 'serverless-ephemeral', webhookConfigured};
  }
  return {backend: 'local-file', webhookConfigured};
}

function getStoreFilePath(): string {
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return '/tmp/ai-agentic-web-store.json';
  }
  return path.resolve(process.cwd(), '.data', 'agentic-web-store.json');
}

function loadLocalStore(): StoreSnapshot {
  try {
    const filePath = getStoreFilePath();
    if (!fs.existsSync(filePath)) {
      return memoryFallbackStore;
    }
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreSnapshot>;
    return {
      sessions: parsed.sessions && typeof parsed.sessions === 'object' ? parsed.sessions : {},
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
      quotes: Array.isArray(parsed.quotes) ? parsed.quotes : [],
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      handoffs: Array.isArray(parsed.handoffs) ? parsed.handoffs : [],
      errorLogs: Array.isArray(parsed.errorLogs) ? parsed.errorLogs : [],
    };
  } catch {
    return memoryFallbackStore;
  }
}

function saveLocalStore(snapshot: StoreSnapshot): void {
  memoryFallbackStore.sessions = snapshot.sessions;
  memoryFallbackStore.bookings = snapshot.bookings;
  memoryFallbackStore.quotes = snapshot.quotes;
  memoryFallbackStore.inquiries = snapshot.inquiries;
  memoryFallbackStore.handoffs = snapshot.handoffs;
  memoryFallbackStore.errorLogs = snapshot.errorLogs;

  try {
    const filePath = getStoreFilePath();
    fs.mkdirSync(path.dirname(filePath), {recursive: true});
    fs.writeFileSync(filePath, JSON.stringify(snapshot, null, 2), 'utf8');
  } catch {
    // Keep memory store even if disk write is restricted
  }
}

async function supabaseInsert(table: string, row: Record<string, unknown>): Promise<boolean> {
  const sb = hasSupabaseConfig();
  if (!sb) return false;
  try {
    const res = await fetch(`${sb.url}/rest/v1/${table}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: sb.key,
        Authorization: `Bearer ${sb.key}`,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(row),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function supabaseUpsertSession(session: SessionMemoryContext): Promise<boolean> {
  const sb = hasSupabaseConfig();
  if (!sb) return false;
  try {
    const res = await fetch(`${sb.url}/rest/v1/agent_sessions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: sb.key,
        Authorization: `Bearer ${sb.key}`,
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify({
        session_id: session.sessionId,
        context: session,
        updated_at: session.lastUpdated || new Date().toISOString(),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function forwardToWebhook(payload: Record<string, unknown>): Promise<boolean> {
  const webhookUrl = (process.env.LEAD_WEBHOOK_URL || '').trim();
  if (!webhookUrl || !isSafeWebhookUrl(webhookUrl)) return false;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timer);
    return res.ok;
  } catch {
    return false;
  }
}

function makeRef(prefix: 'BK' | 'QT' | 'INQ' | 'HO' | 'ERR'): string {
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${suffix}`;
}

export function getSessionMemory(sessionId: string): SessionMemoryContext {
  const cleanId = cleanText(sessionId, 64) || 'default-session';
  const store = loadLocalStore();
  return store.sessions[cleanId] || {sessionId: cleanId};
}

export async function updateSessionMemory(
  sessionId: string,
  patch: Partial<SessionMemoryContext>
): Promise<SessionMemoryContext> {
  const cleanId = cleanText(sessionId, 64) || 'default-session';
  const store = loadLocalStore();
  const prev = store.sessions[cleanId] || {sessionId: cleanId};
  const next: SessionMemoryContext = {
    ...prev,
    ...patch,
    sessionId: cleanId,
    lastUpdated: new Date().toISOString(),
  };

  const sessionKeys = Object.keys(store.sessions);
  if (sessionKeys.length > 250) {
    delete store.sessions[sessionKeys[0]];
  }
  store.sessions[cleanId] = next;
  saveLocalStore(store);
  await supabaseUpsertSession(next);
  return next;
}

export async function clearSessionMemory(sessionId: string): Promise<void> {
  const cleanId = cleanText(sessionId, 64);
  if (!cleanId) return;
  const store = loadLocalStore();
  delete store.sessions[cleanId];
  saveLocalStore(store);

  const sb = hasSupabaseConfig();
  if (sb) {
    try {
      await fetch(`${sb.url}/rest/v1/agent_sessions?session_id=eq.${encodeURIComponent(cleanId)}`, {
        method: 'DELETE',
        headers: {
          apikey: sb.key,
          Authorization: `Bearer ${sb.key}`,
        },
      });
    } catch {
      // Non-fatal
    }
  }
}

export async function saveBookingRequest(
  input: Omit<StoredBookingRecord, 'referenceId' | 'type' | 'status' | 'createdAt'>
): Promise<{record: StoredBookingRecord; storageBackend: StorageBackendMode; webhookSent: boolean}> {
  const record: StoredBookingRecord = {
    ...input,
    referenceId: makeRef('BK'),
    type: 'booking',
    status: 'requested',
    createdAt: new Date().toISOString(),
  };
  const store = loadLocalStore();
  store.bookings = [record, ...store.bookings].slice(0, MAX_RECORDS);
  saveLocalStore(store);

  const persistedSupabase = await supabaseInsert('booking_requests', {
    reference_id: record.referenceId,
    sample_id: record.sampleId,
    brand_name: record.brandName,
    city: record.city,
    service: record.service,
    preferred_date: record.preferredDate,
    preferred_time: record.preferredTime,
    area: record.area,
    customer_name: record.customerName,
    customer_phone: record.customerPhone,
    customer_email: record.customerEmail || null,
    notes: record.notes || null,
    source: record.source,
    status: record.status,
    created_at: record.createdAt,
  });
  const webhookSent = await forwardToWebhook(record as unknown as Record<string, unknown>);
  const status = getStorageStatus();
  return {
    record,
    storageBackend: persistedSupabase ? 'supabase-postgres' : status.backend,
    webhookSent,
  };
}

export async function saveQuoteRequest(
  input: Omit<StoredQuoteRecord, 'referenceId' | 'type' | 'status' | 'createdAt'>
): Promise<{record: StoredQuoteRecord; storageBackend: StorageBackendMode; webhookSent: boolean}> {
  const record: StoredQuoteRecord = {
    ...input,
    referenceId: makeRef('QT'),
    type: 'quote',
    status: 'pending_business_review',
    createdAt: new Date().toISOString(),
  };
  const store = loadLocalStore();
  store.quotes = [record, ...store.quotes].slice(0, MAX_RECORDS);
  saveLocalStore(store);

  const persistedSupabase = await supabaseInsert('quotation_requests', {
    reference_id: record.referenceId,
    sample_id: record.sampleId,
    brand_name: record.brandName,
    city: record.city,
    service: record.service,
    detail_option: record.detailOption,
    requirements: record.requirements,
    timeframe: record.timeframe,
    area: record.area || null,
    pricing_mode: record.pricingMode,
    customer_name: record.customerName,
    customer_contact: record.customerContact,
    source: record.source,
    status: record.status,
    created_at: record.createdAt,
  });
  const webhookSent = await forwardToWebhook(record as unknown as Record<string, unknown>);
  const status = getStorageStatus();
  return {
    record,
    storageBackend: persistedSupabase ? 'supabase-postgres' : status.backend,
    webhookSent,
  };
}

export async function saveInquiryRequest(
  input: Omit<StoredInquiryRecord, 'referenceId' | 'type' | 'status' | 'createdAt'>
): Promise<{record: StoredInquiryRecord; storageBackend: StorageBackendMode; webhookSent: boolean}> {
  const record: StoredInquiryRecord = {
    ...input,
    referenceId: makeRef('INQ'),
    type: 'inquiry',
    status: 'received',
    createdAt: new Date().toISOString(),
  };
  const store = loadLocalStore();
  store.inquiries = [record, ...store.inquiries].slice(0, MAX_RECORDS);
  saveLocalStore(store);

  const persistedSupabase = await supabaseInsert('agency_inquiries', {
    reference_id: record.referenceId,
    name: record.name,
    email: record.email,
    business_type: record.businessType,
    capabilities: record.capabilities,
    notes: record.notes,
    status: record.status,
    created_at: record.createdAt,
  });
  const webhookSent = await forwardToWebhook(record as unknown as Record<string, unknown>);
  const status = getStorageStatus();
  return {
    record,
    storageBackend: persistedSupabase ? 'supabase-postgres' : status.backend,
    webhookSent,
  };
}

export async function saveHandoffRequest(
  input: Omit<StoredHandoffRecord, 'referenceId' | 'type' | 'status' | 'createdAt'>
): Promise<{record: StoredHandoffRecord; storageBackend: StorageBackendMode; webhookSent: boolean}> {
  const record: StoredHandoffRecord = {
    ...input,
    referenceId: makeRef('HO'),
    type: 'handoff',
    status: 'handoff_queued',
    createdAt: new Date().toISOString(),
  };
  const store = loadLocalStore();
  store.handoffs = [record, ...store.handoffs].slice(0, MAX_RECORDS);
  saveLocalStore(store);

  const persistedSupabase = await supabaseInsert('human_handoffs', {
    reference_id: record.referenceId,
    sample_id: record.sampleId,
    brand_name: record.brandName,
    city: record.city,
    urgency: record.urgency,
    reason: record.reason,
    summary: record.summary,
    customer_name: record.customerName,
    customer_contact: record.customerContact,
    status: record.status,
    created_at: record.createdAt,
  });
  const webhookSent = await forwardToWebhook(record as unknown as Record<string, unknown>);
  const status = getStorageStatus();
  return {
    record,
    storageBackend: persistedSupabase ? 'supabase-postgres' : status.backend,
    webhookSent,
  };
}

export async function logServerError(
  endpoint: string,
  code: string,
  summary: string
): Promise<void> {
  const entry: StoredErrorLog = {
    id: makeRef('ERR'),
    endpoint: cleanText(endpoint, 60),
    code: cleanText(code, 40),
    summary: cleanText(summary, 240),
    createdAt: new Date().toISOString(),
  };
  const store = loadLocalStore();
  store.errorLogs = [entry, ...store.errorLogs].slice(0, 100);
  saveLocalStore(store);
  await supabaseInsert('error_logs', {
    id: entry.id,
    endpoint: entry.endpoint,
    code: entry.code,
    summary: entry.summary,
    created_at: entry.createdAt,
  });
}
