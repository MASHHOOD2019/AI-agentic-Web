import {type FunctionDeclaration, Type} from '@google/genai';
import {applyCity, getCityAreas} from '../data/samples';
import type {
  AgentActionPermission,
  PendingActionDraft,
  SampleConfig,
  SessionMemoryContext,
} from '../types';
import {
  cleanText,
  isValidEmail,
  isValidIsoDateNotPast,
  isValidPhone,
} from './security';
import {
  saveBookingRequest,
  saveHandoffRequest,
  saveQuoteRequest,
  updateSessionMemory,
} from './store';

export const AGENT_TOOL_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: 'get_business_information',
    description:
      'Retrieve the active demo business identity, category, service summary, scope policy, pricing policy, and illustrative demo notice.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        section: {
          type: Type.STRING,
          description: 'Optional focus area such as identity, policies, or pricing_rules.',
        },
      },
    },
  },
  {
    name: 'get_business_hours',
    description:
      'Retrieve exact configured operating hours, scheduling summary, and covered service areas for the active business.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        includeAreas: {
          type: Type.BOOLEAN,
          description: 'Whether to include the list of city areas covered.',
        },
      },
    },
  },
  {
    name: 'get_services',
    description:
      'List all configured services (for booking websites) or audit check categories and findings overview (for audit dashboards).',
    parameters: {
      type: Type.OBJECT,
      properties: {
        filterKeyword: {
          type: Type.STRING,
          description: 'Optional keyword to filter matching services or audit categories.',
        },
      },
    },
  },
  {
    name: 'get_service_details',
    description:
      'Get detailed benefit, workflow hint, duration/pricing policy note, and matching audit findings for a specific service or finding ID.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        serviceOrFindingQuery: {
          type: Type.STRING,
          description: 'Service name, service ID, or audit finding ID (e.g., WS-301).',
        },
      },
      required: ['serviceOrFindingQuery'],
    },
  },
  {
    name: 'check_demo_availability',
    description:
      'Check illustrative sample time windows and demo slots for a requested service and date. Always clearly label returned windows as illustrative demo availability.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        preferredDate: {
          type: Type.STRING,
          description: 'Optional preferred ISO date YYYY-MM-DD.',
        },
        serviceTitle: {
          type: Type.STRING,
          description: 'Optional service name the visitor is asking about.',
        },
      },
    },
  },
  {
    name: 'create_booking_request',
    description:
      'Validate and either prepare a booking confirmation draft (when confirmed is false/omitted) or submit a demo booking request (only when confirmed is explicitly true after user approval). Never claim an appointment is confirmed.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        service: {type: Type.STRING, description: 'Selected service title.'},
        preferredDate: {type: Type.STRING, description: 'Preferred date in YYYY-MM-DD format.'},
        preferredTime: {type: Type.STRING, description: 'Preferred time window.'},
        area: {type: Type.STRING, description: 'Area or neighborhood.'},
        customerName: {type: Type.STRING, description: 'Customer full name.'},
        customerPhone: {type: Type.STRING, description: 'Customer phone number (7+ digits).'},
        customerEmail: {type: Type.STRING, description: 'Optional customer email address.'},
        notes: {type: Type.STRING, description: 'Optional issue or appointment notes.'},
        confirmed: {
          type: Type.BOOLEAN,
          description:
            'Must be false on initial preparation so the user can review and confirm. Set true only after the customer explicitly confirms.',
        },
      },
      required: ['service', 'customerName', 'customerPhone'],
    },
  },
  {
    name: 'create_quotation_request',
    description:
      'Validate quotation requirements, apply verified pricing rules (never inventing prices), and prepare a quotation draft or submit after explicit user confirmation.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        service: {type: Type.STRING, description: 'Service or item requested for quote.'},
        detailOption: {type: Type.STRING, description: 'Category-specific detail option.'},
        requirements: {type: Type.STRING, description: 'Detailed description of requirements.'},
        timeframe: {type: Type.STRING, description: 'Preferred timeframe (Today, This Week, Flexible).'},
        area: {type: Type.STRING, description: 'Neighborhood or service zone.'},
        customerName: {type: Type.STRING, description: 'Customer name.'},
        customerContact: {type: Type.STRING, description: 'Customer phone number or email.'},
        confirmed: {
          type: Type.BOOLEAN,
          description:
            'Must be false initially so the customer confirms before submission. Set true only after explicit user confirmation.',
        },
      },
      required: ['service', 'requirements'],
    },
  },
  {
    name: 'collect_customer_information',
    description:
      'Validate and remember customer contact details and service preferences in the active session context.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        customerName: {type: Type.STRING, description: 'Customer name.'},
        customerPhone: {type: Type.STRING, description: 'Customer phone number.'},
        customerEmail: {type: Type.STRING, description: 'Customer email address.'},
        preferredService: {type: Type.STRING, description: 'Selected service.'},
        location: {type: Type.STRING, description: 'Neighborhood or area.'},
      },
    },
  },
  {
    name: 'search_faq',
    description:
      'Search configured business FAQs, policies, and dashboard audit findings using keywords from the visitor question.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: {
          type: Type.STRING,
          description: 'Search keywords from the visitor question.',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'initiate_human_handoff',
    description:
      'Escalate an urgent issue, out-of-scope request, or explicit request for a human to the team and prepare or submit a handoff ticket.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        reason: {type: Type.STRING, description: 'Why human handoff is needed.'},
        urgency: {
          type: Type.STRING,
          description: 'Either "normal" or "urgent".',
        },
        summary: {type: Type.STRING, description: 'Concise summary of the customer situation.'},
        customerName: {type: Type.STRING, description: 'Customer name if provided.'},
        customerContact: {type: Type.STRING, description: 'Customer phone or email if provided.'},
        confirmed: {
          type: Type.BOOLEAN,
          description: 'Set true only when the user explicitly confirmed submitting their contact info.',
        },
      },
      required: ['reason', 'summary'],
    },
  },
  {
    name: 'get_contact_information',
    description:
      'Retrieve configured illustrative contact channels, demo phone, demo email, and escalation instructions.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        topic: {
          type: Type.STRING,
          description: 'Optional topic such as phone, email, or escalation.',
        },
      },
    },
  },
  {
    name: 'update_conversation_context',
    description:
      'Update session memory when the visitor selects or changes their service, preferred date/time, quote scope, or unresolved questions.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        selectedService: {type: Type.STRING, description: 'Updated selected service.'},
        preferredDate: {type: Type.STRING, description: 'Preferred date YYYY-MM-DD.'},
        preferredTime: {type: Type.STRING, description: 'Preferred time window.'},
        quoteRequirements: {type: Type.STRING, description: 'Summary of quotation details.'},
        unresolvedRequest: {type: Type.STRING, description: 'Any open follow-up item.'},
      },
    },
  },
];

export interface ToolExecutionContext {
  sample: SampleConfig;
  city: string;
  brandName: string;
  session: SessionMemoryContext;
  executedTools: string[];
  pendingAction: PendingActionDraft | null;
  needsHumanHandoff: boolean;
}

function hasPermission(sample: SampleConfig, perm: AgentActionPermission): boolean {
  return sample.allowedActions.includes(perm);
}

function todayIso(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function executeAgentTool(
  toolName: string,
  rawArgs: unknown,
  ctx: ToolExecutionContext
): Promise<Record<string, unknown>> {
  const args =
    rawArgs && typeof rawArgs === 'object' && !Array.isArray(rawArgs)
      ? (rawArgs as Record<string, unknown>)
      : {};

  const {sample, city, brandName} = ctx;
  const areas = getCityAreas(city);

  switch (toolName) {
    case 'get_business_information': {
      if (!hasPermission(sample, 'info')) {
        return {ok: false, error: 'Action not permitted for this business category.'};
      }
      ctx.executedTools.push('Checked business profile');
      return {
        ok: true,
        illustrativeNotice:
          'Interactive sample experience. Business details, reviews and example data are illustrative.',
        brandName,
        category: sample.category,
        businessType: sample.businessType,
        city,
        tagline: applyCity(sample.tagline, city),
        serviceAreaSummary: applyCity(sample.serviceAreaSummary, city),
        scopePolicy: applyCity(sample.chatbotInstructions.scopePolicy, city),
        pricingPolicy: applyCity(sample.chatbotInstructions.pricingPolicy, city),
        pricingRule: sample.pricingRule,
        handoffPolicy: applyCity(sample.chatbotInstructions.handoffPolicy, city),
      };
    }

    case 'get_business_hours': {
      if (!hasPermission(sample, 'hours')) {
        return {ok: false, error: 'Action not permitted for this business category.'};
      }
      ctx.executedTools.push('Checked business hours');
      const includeAreas = args.includeAreas !== false;
      return {
        ok: true,
        brandName,
        hours: applyCity(sample.hours, city),
        hoursSummary: applyCity(sample.chatbotInstructions.hoursSummary, city),
        serviceAreaSummary: applyCity(sample.serviceAreaSummary, city),
        areas: includeAreas ? areas : undefined,
      };
    }

    case 'get_services': {
      if (!hasPermission(sample, 'services')) {
        return {ok: false, error: 'Action not permitted for this business category.'};
      }
      ctx.executedTools.push(
        sample.mode === 'dashboard' ? 'Listed audit checks' : 'Listed category services'
      );
      const kw = cleanText(args.filterKeyword, 80).toLowerCase();
      if (sample.mode === 'dashboard') {
        const findings = (sample.findings || [])
          .filter(
            (f) =>
              !kw ||
              f.category.toLowerCase().includes(kw) ||
              f.whatIsWrong.toLowerCase().includes(kw) ||
              f.id.toLowerCase().includes(kw)
          )
          .map((f) => ({
            id: f.id,
            severity: f.severity,
            category: f.category,
            whatIsWrong: applyCity(f.whatIsWrong, city),
            whereItIs: applyCity(f.whereItIs, city),
          }));
        return {
          ok: true,
          mode: 'dashboard',
          auditChecks: sample.auditChecks || [],
          findings,
        };
      }

      const services = sample.services
        .filter(
          (s) =>
            !kw ||
            s.title.toLowerCase().includes(kw) ||
            s.benefit.toLowerCase().includes(kw)
        )
        .map((s) => ({
          id: s.id,
          title: s.title,
          benefit: applyCity(s.benefit, city),
          automationTag: applyCity(s.automationTag, city),
          durationNote: s.durationNote,
          pricingNote: s.pricingNote || sample.pricingRule.summary,
        }));
      return {ok: true, mode: 'website', services};
    }

    case 'get_service_details': {
      if (!hasPermission(sample, 'services')) {
        return {ok: false, error: 'Action not permitted for this business category.'};
      }
      const query = cleanText(args.serviceOrFindingQuery, 120).toLowerCase();
      if (!query) {
        return {ok: false, error: 'Please specify a service name or finding ID.'};
      }
      ctx.executedTools.push('Inspected service details');

      if (sample.mode === 'dashboard' && sample.findings) {
        const found = sample.findings.find(
          (f) =>
            f.id.toLowerCase() === query ||
            f.category.toLowerCase().includes(query) ||
            f.whatIsWrong.toLowerCase().includes(query)
        );
        if (!found) {
          return {
            ok: false,
            error: `No matching audit finding for "${query}".`,
            availableIds: sample.findings.map((f) => f.id),
          };
        }
        return {
          ok: true,
          finding: {
            id: found.id,
            severity: found.severity,
            category: found.category,
            whatIsWrong: applyCity(found.whatIsWrong, city),
            whereItIs: applyCity(found.whereItIs, city),
            whyItMatters: applyCity(found.whyItMatters, city),
            howToFix: applyCity(found.howToFix, city),
            agentAction: applyCity(found.agentAction, city),
            preventionNote: applyCity(found.preventionNote, city),
          },
        };
      }

      const matched = sample.services.find(
        (s) =>
          s.id.toLowerCase() === query ||
          s.title.toLowerCase().includes(query) ||
          query.includes(s.title.toLowerCase())
      );
      if (!matched) {
        return {
          ok: false,
          error: `Service "${query}" not found in ${brandName} catalog.`,
          availableServices: sample.services.map((s) => s.title),
        };
      }
      ctx.session = await updateSessionMemory(ctx.session.sessionId, {
        selectedService: matched.title,
      });
      return {
        ok: true,
        service: {
          id: matched.id,
          title: matched.title,
          benefit: applyCity(matched.benefit, city),
          jobHint: applyCity(matched.jobHint, city),
          pricingPolicy: sample.pricingRule.summary,
          bookingTimeWindows: sample.bookingSettings.timeWindows,
        },
      };
    }

    case 'check_demo_availability': {
      if (!hasPermission(sample, 'availability')) {
        return {
          ok: false,
          error:
            'Calendar availability checks apply to booking-enabled categories; this dashboard category focuses on audit findings and inquiries.',
        };
      }
      ctx.executedTools.push('Checked demo availability');
      const requestedDate = cleanText(args.preferredDate, 20);
      if (requestedDate && !isValidIsoDateNotPast(requestedDate)) {
        return {
          ok: false,
          error: 'Requested date must be today or a future YYYY-MM-DD date.',
        };
      }
      return {
        ok: true,
        simulated: true,
        notice: 'Illustrative demo time windows only. Live calendar availability is confirmed by the business.',
        date: requestedDate || todayIso(),
        service: cleanText(args.serviceTitle, 80) || ctx.session.selectedService || sample.services[0]?.title,
        illustrativeSlots: sample.todaySlots,
        timeWindows: sample.bookingSettings.timeWindows,
        hours: applyCity(sample.hours, city),
      };
    }

    case 'create_booking_request': {
      if (!hasPermission(sample, 'booking')) {
        return {
          ok: false,
          error: 'Booking requests are not enabled on audit dashboard demos. Offer a human consultation handoff instead.',
        };
      }
      const service = cleanText(args.service, 100);
      const preferredDate = cleanText(args.preferredDate, 20) || ctx.session.preferredDate || todayIso();
      const preferredTime =
        cleanText(args.preferredTime, 80) ||
        ctx.session.preferredTime ||
        sample.bookingSettings.timeWindows[0] ||
        'Morning Window';
      const area = cleanText(args.area, 80) || ctx.session.location || areas[0] || city;
      const customerName = cleanText(args.customerName, 80) || ctx.session.customerName || '';
      const customerPhone = cleanText(args.customerPhone, 30) || ctx.session.customerPhone || '';
      const customerEmail = cleanText(args.customerEmail, 100) || ctx.session.customerEmail || '';
      const notes = cleanText(args.notes, 400);
      const confirmed = args.confirmed === true;

      if (!service) {
        return {ok: false, error: 'Missing service selection.'};
      }
      if (!isValidIsoDateNotPast(preferredDate)) {
        return {ok: false, error: 'Preferred date must be today or a future YYYY-MM-DD date.'};
      }
      if (customerName.length < 2) {
        return {ok: false, error: 'Customer name (at least 2 characters) is required.'};
      }
      if (!isValidPhone(customerPhone)) {
        return {ok: false, error: 'A valid phone number (7 to 15 digits) is required.'};
      }
      if (customerEmail && !isValidEmail(customerEmail)) {
        return {ok: false, error: 'Provided email address format is invalid.'};
      }

      ctx.session = await updateSessionMemory(ctx.session.sessionId, {
        selectedService: service,
        preferredDate,
        preferredTime,
        location: area,
        customerName,
        customerPhone,
        ...(customerEmail ? {customerEmail} : {}),
      });

      const payload = {
        type: 'booking',
        sampleId: sample.id,
        brandName,
        city,
        service,
        preferredDate,
        preferredTime,
        area,
        customerName,
        customerPhone,
        customerEmail: customerEmail || undefined,
        notes: notes || undefined,
        source: 'chat-agent',
      };

      if (!confirmed) {
        ctx.executedTools.push('Prepared booking draft');
        ctx.pendingAction = {
          kind: 'booking',
          title: 'Confirm Demo Booking Request',
          statusLabel: 'Awaiting your confirmation (not yet submitted)',
          summary: `${service} · ${preferredDate} (${preferredTime}) · ${area}, ${city} · ${customerName} (${customerPhone})`,
          requiresConfirmation: true,
          payload,
        };
        return {
          ok: true,
          status: 'requires_confirmation',
          message:
            'Booking draft validated. Present this summary to the visitor and ask for explicit confirmation before submitting. Do NOT call this a confirmed appointment.',
          draft: payload,
        };
      }

      ctx.executedTools.push('Submitted booking request');
      const saved = await saveBookingRequest({
        sampleId: sample.id,
        brandName,
        city,
        service,
        preferredDate,
        preferredTime,
        area,
        customerName,
        customerPhone,
        customerEmail: customerEmail || undefined,
        notes: notes || undefined,
        source: 'chat-agent',
      });
      ctx.pendingAction = null;
      return {
        ok: true,
        status: 'requested',
        referenceId: saved.record.referenceId,
        storageBackend: saved.storageBackend,
        notice:
          'Demo booking request logged with status "requested" (pending human confirmation). No real appointment was scheduled.',
      };
    }

    case 'create_quotation_request': {
      if (!hasPermission(sample, 'quote')) {
        return {
          ok: false,
          error: 'Standard product quotations are not enabled on this audit dashboard. Offer human consultation handoff instead.',
        };
      }
      const service = cleanText(args.service, 100) || ctx.session.selectedService || sample.services[0]?.title || 'Service Inquiry';
      const detailOption =
        cleanText(args.detailOption, 100) ||
        applyCity(sample.quoteFormConfig.detailOptions[0] || 'Standard request', city);
      const requirements = cleanText(args.requirements, 500);
      const timeframe = cleanText(args.timeframe, 60) || 'This Week';
      const area = cleanText(args.area, 80) || ctx.session.location || areas[0] || city;
      const customerName = cleanText(args.customerName, 80) || ctx.session.customerName || '';
      const customerContact =
        cleanText(args.customerContact, 100) ||
        ctx.session.customerPhone ||
        ctx.session.customerEmail ||
        '';
      const confirmed = args.confirmed === true;

      if (requirements.length < 8) {
        return {
          ok: false,
          error: 'Please ask the visitor for a brief description of their project or issue (at least 8 characters) before creating a quotation request.',
        };
      }

      ctx.session = await updateSessionMemory(ctx.session.sessionId, {
        selectedService: service,
        quoteRequirements: requirements,
        location: area,
        ...(customerName ? {customerName} : {}),
      });

      const hasValidContact =
        customerName.length >= 2 &&
        (isValidPhone(customerContact) || isValidEmail(customerContact));

      if (!hasValidContact) {
        ctx.executedTools.push('Analyzed quote scope');
        return {
          ok: true,
          status: 'needs_contact_before_confirmation',
          pricingRule: sample.pricingRule,
          missingFields: [
            ...(customerName.length < 2 ? ['customerName'] : []),
            ...(!isValidPhone(customerContact) && !isValidEmail(customerContact)
              ? ['customerContact (valid phone or email)']
              : []),
          ],
          message:
            'Pricing requires business review. Share the pricing assumptions and ask the customer for their name and phone/email so a quotation request can be confirmed.',
        };
      }

      const payload = {
        type: 'quote',
        sampleId: sample.id,
        brandName,
        city,
        service,
        detailOption,
        requirements,
        timeframe,
        area,
        pricingMode: sample.pricingRule.mode,
        pricingRuleSummary: sample.pricingRule.summary,
        customerName,
        customerContact,
        source: 'chat-agent',
      };

      if (!confirmed) {
        ctx.executedTools.push('Prepared quotation draft');
        ctx.pendingAction = {
          kind: 'quote',
          title: 'Confirm Quotation Request',
          statusLabel: 'Custom business review required · Awaiting confirmation',
          summary: `${service} (${detailOption}) · "${requirements}" · ${customerName} (${customerContact})`,
          requiresConfirmation: true,
          payload,
        };
        return {
          ok: true,
          status: 'requires_confirmation',
          pricingRule: sample.pricingRule,
          message:
            'Quotation request prepared (business review required; no unverified price invented). Present assumptions and ask customer to confirm submission.',
          draft: payload,
        };
      }

      ctx.executedTools.push('Submitted quotation request');
      const saved = await saveQuoteRequest({
        sampleId: sample.id,
        brandName,
        city,
        service,
        detailOption,
        requirements,
        timeframe,
        area,
        pricingMode: sample.pricingRule.mode,
        pricingRuleSummary: sample.pricingRule.summary,
        customerName,
        customerContact,
        source: 'chat-agent',
      });
      ctx.pendingAction = null;
      return {
        ok: true,
        status: 'pending_business_review',
        referenceId: saved.record.referenceId,
        storageBackend: saved.storageBackend,
        pricingRule: sample.pricingRule,
      };
    }

    case 'collect_customer_information': {
      const patch: Partial<SessionMemoryContext> = {};
      const name = cleanText(args.customerName, 80);
      const phone = cleanText(args.customerPhone, 30);
      const email = cleanText(args.customerEmail, 100);
      const service = cleanText(args.preferredService, 100);
      const location = cleanText(args.location, 80);

      if (name && name.length >= 2) patch.customerName = name;
      if (phone) {
        if (!isValidPhone(phone)) {
          return {ok: false, error: 'Phone number appears invalid (requires 7 to 15 digits).'};
        }
        patch.customerPhone = phone;
      }
      if (email) {
        if (!isValidEmail(email)) {
          return {ok: false, error: 'Email address format appears invalid.'};
        }
        patch.customerEmail = email;
      }
      if (service) patch.selectedService = service;
      if (location) patch.location = location;

      if (Object.keys(patch).length === 0) {
        return {ok: false, error: 'No valid customer information fields provided.'};
      }
      ctx.executedTools.push('Updated session contact info');
      ctx.session = await updateSessionMemory(ctx.session.sessionId, patch);
      return {ok: true, savedToSession: true, session: ctx.session};
    }

    case 'search_faq': {
      if (!hasPermission(sample, 'faq') && !hasPermission(sample, 'audit')) {
        return {ok: false, error: 'FAQ lookup is not available for this category.'};
      }
      const query = cleanText(args.query, 150).toLowerCase();
      ctx.executedTools.push('Searched business FAQs');
      const tokens = query.split(/\W+/).filter((t) => t.length > 2);

      const matchedFaqs = sample.faqs
        .map((faq) => {
          const hay = `${faq.question} ${faq.answer}`.toLowerCase();
          const score = tokens.reduce((acc, t) => (hay.includes(t) ? acc + 1 : acc), 0);
          return {faq, score};
        })
        .filter((item) => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map((item) => ({
          question: item.faq.question,
          answer: applyCity(item.faq.answer, city),
        }));

      const matchedFindings = (sample.findings || [])
        .map((f) => {
          const hay = `${f.id} ${f.severity} ${f.category} ${f.whatIsWrong} ${f.howToFix} ${f.aiSummary}`.toLowerCase();
          const score = tokens.reduce((acc, t) => (hay.includes(t) ? acc + 1 : acc), 0);
          return {f, score};
        })
        .filter((item) => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map((item) => ({
          id: item.f.id,
          severity: item.f.severity,
          category: item.f.category,
          whatIsWrong: applyCity(item.f.whatIsWrong, city),
          howToFix: applyCity(item.f.howToFix, city),
          agentAction: applyCity(item.f.agentAction, city),
        }));

      return {
        ok: true,
        matchedFaqs,
        matchedFindings,
        hoursSummary: applyCity(sample.chatbotInstructions.hoursSummary, city),
        pricingPolicy: applyCity(sample.chatbotInstructions.pricingPolicy, city),
      };
    }

    case 'initiate_human_handoff': {
      if (!hasPermission(sample, 'handoff')) {
        return {ok: false, error: 'Human handoff not configured.'};
      }
      const reason = cleanText(args.reason, 200) || 'Visitor requested human assistance';
      const urgency = args.urgency === 'urgent' ? 'urgent' : 'normal';
      const summary = cleanText(args.summary, 400) || reason;
      const customerName = cleanText(args.customerName, 80) || ctx.session.customerName || '';
      const customerContact =
        cleanText(args.customerContact, 100) ||
        ctx.session.customerPhone ||
        ctx.session.customerEmail ||
        '';
      const confirmed = args.confirmed === true;

      ctx.needsHumanHandoff = true;

      const hasContact =
        customerName.length >= 2 &&
        (isValidPhone(customerContact) || isValidEmail(customerContact));

      if (!hasContact) {
        ctx.executedTools.push('Prepared human escalation guidance');
        return {
          ok: true,
          status: 'needs_contact_for_handoff',
          urgency,
          handoffPolicy: applyCity(sample.chatbotInstructions.handoffPolicy, city),
          demoContact: sample.contactConfig,
          message:
            'Human handoff triggered. Provide the escalation policy and ask for the visitor’s name and phone/email if they want a callback logged.',
        };
      }

      const payload = {
        type: 'handoff',
        sampleId: sample.id,
        brandName,
        city,
        urgency,
        reason,
        summary,
        customerName,
        customerContact,
      };

      if (!confirmed) {
        ctx.executedTools.push('Prepared human handoff draft');
        ctx.pendingAction = {
          kind: 'handoff',
          title: urgency === 'urgent' ? 'Confirm Urgent Human Handoff' : 'Confirm Human Follow-Up',
          statusLabel: 'Awaiting your confirmation to log handoff',
          summary: `${urgency.toUpperCase()} · ${reason} · ${customerName} (${customerContact})`,
          requiresConfirmation: true,
          payload,
        };
        return {
          ok: true,
          status: 'requires_confirmation',
          draft: payload,
          message: 'Ask the visitor to confirm submitting this human handoff request.',
        };
      }

      ctx.executedTools.push('Queued human handoff');
      const saved = await saveHandoffRequest({
        sampleId: sample.id,
        brandName,
        city,
        urgency,
        reason,
        summary,
        customerName,
        customerContact,
      });
      ctx.pendingAction = null;
      return {
        ok: true,
        status: 'handoff_queued',
        referenceId: saved.record.referenceId,
        storageBackend: saved.storageBackend,
      };
    }

    case 'get_contact_information': {
      ctx.executedTools.push('Checked contact channels');
      return {
        ok: true,
        illustrativeNotice:
          'Phone numbers and emails shown below are illustrative demo placeholders.',
        demoPhone: sample.contactConfig.demoPhone,
        demoEmail: sample.contactConfig.demoEmail,
        addressNote: applyCity(sample.contactConfig.addressNote, city),
        handoffPolicy: applyCity(sample.chatbotInstructions.handoffPolicy, city),
      };
    }

    case 'update_conversation_context': {
      const patch: Partial<SessionMemoryContext> = {};
      const selectedService = cleanText(args.selectedService, 100);
      const preferredDate = cleanText(args.preferredDate, 20);
      const preferredTime = cleanText(args.preferredTime, 80);
      const quoteRequirements = cleanText(args.quoteRequirements, 400);
      const unresolvedRequest = cleanText(args.unresolvedRequest, 200);

      if (selectedService) patch.selectedService = selectedService;
      if (preferredDate && isValidIsoDateNotPast(preferredDate)) {
        patch.preferredDate = preferredDate;
      }
      if (preferredTime) patch.preferredTime = preferredTime;
      if (quoteRequirements) patch.quoteRequirements = quoteRequirements;
      if (unresolvedRequest) {
        const existing = ctx.session.unresolvedRequests || [];
        patch.unresolvedRequests = [...existing.slice(-4), unresolvedRequest];
      }

      ctx.executedTools.push('Updated session context');
      ctx.session = await updateSessionMemory(ctx.session.sessionId, patch);
      return {ok: true, session: ctx.session};
    }

    default:
      return {ok: false, error: `Unknown tool "${cleanText(toolName, 50)}".`};
  }
}
