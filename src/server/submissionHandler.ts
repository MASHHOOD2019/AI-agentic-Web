import {getSampleById} from '../data/samples';
import {
  cleanText,
  isValidEmail,
  isValidIsoDateNotPast,
  isValidPhone,
} from './security';
import {
  clearSessionMemory,
  logServerError,
  saveBookingRequest,
  saveHandoffRequest,
  saveInquiryRequest,
  saveQuoteRequest,
} from './store';

export interface SubmissionResult {
  status: number;
  body: Record<string, unknown>;
}

export async function handleSubmissionRequest(rawBody: unknown): Promise<SubmissionResult> {
  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return {
      status: 400,
      body: {ok: false, code: 'INVALID_INPUT', message: 'Request body must be a JSON object.'},
    };
  }

  const body = rawBody as Record<string, unknown>;
  const type = cleanText(body.type, 30);

  try {
    if (type === 'session-clear') {
      const sessionId = cleanText(body.sessionId, 64);
      if (!sessionId) {
        return {
          status: 400,
          body: {ok: false, code: 'INVALID_INPUT', message: 'Missing sessionId.'},
        };
      }
      await clearSessionMemory(sessionId);
      return {
        status: 200,
        body: {ok: true, cleared: true, sessionId},
      };
    }

    if (type === 'booking') {
      const sample = getSampleById(cleanText(body.sampleId, 80));
      const brandName = cleanText(body.brandName, 80) || sample.brandName;
      const city = cleanText(body.city, 60) || 'Austin';
      const service = cleanText(body.service, 100);
      const preferredDate = cleanText(body.preferredDate, 20);
      const preferredTime = cleanText(body.preferredTime, 80);
      const area = cleanText(body.area, 80) || city;
      const customerName = cleanText(body.customerName, 80);
      const customerPhone = cleanText(body.customerPhone, 30);
      const customerEmail = cleanText(body.customerEmail, 100);
      const notes = cleanText(body.notes, 600);
      const source = body.source === 'chat-agent' ? 'chat-agent' : 'website-form';

      if (!sample.allowedActions.includes('booking')) {
        return {
          status: 400,
          body: {
            ok: false,
            code: 'ACTION_NOT_ALLOWED',
            message: 'Booking requests are not enabled for audit dashboard categories.',
          },
        };
      }
      if (customerName.length < 2) {
        return {
          status: 400,
          body: {ok: false, code: 'INVALID_INPUT', message: 'Please provide your full name.'},
        };
      }
      if (!isValidPhone(customerPhone)) {
        return {
          status: 400,
          body: {
            ok: false,
            code: 'INVALID_INPUT',
            message: 'Please provide a valid phone number (7 to 15 digits).',
          },
        };
      }
      if (customerEmail && !isValidEmail(customerEmail)) {
        return {
          status: 400,
          body: {ok: false, code: 'INVALID_INPUT', message: 'Invalid email address format.'},
        };
      }
      if (!isValidIsoDateNotPast(preferredDate)) {
        return {
          status: 400,
          body: {
            ok: false,
            code: 'INVALID_INPUT',
            message: 'Preferred date must be today or a future date.',
          },
        };
      }
      if (!service || !preferredTime) {
        return {
          status: 400,
          body: {
            ok: false,
            code: 'INVALID_INPUT',
            message: 'Service and preferred time window are required.',
          },
        };
      }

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
        source,
      });

      return {
        status: 201,
        body: {
          ok: true,
          referenceId: saved.record.referenceId,
          status: saved.record.status,
          storageBackend: saved.storageBackend,
          webhookSent: saved.webhookSent,
          record: saved.record,
        },
      };
    }

    if (type === 'quote') {
      const sample = getSampleById(cleanText(body.sampleId, 80));
      const brandName = cleanText(body.brandName, 80) || sample.brandName;
      const city = cleanText(body.city, 60) || 'Austin';
      const service = cleanText(body.service, 100);
      const detailOption = cleanText(body.detailOption, 100) || 'Standard scope';
      const requirements = cleanText(body.requirements, 600);
      const timeframe = cleanText(body.timeframe, 60) || 'This Week';
      const area = cleanText(body.area, 80);
      const customerName = cleanText(body.customerName, 80);
      const customerContact = cleanText(body.customerContact, 100);
      const source = body.source === 'chat-agent' ? 'chat-agent' : 'website-form';

      if (!sample.allowedActions.includes('quote')) {
        return {
          status: 400,
          body: {
            ok: false,
            code: 'ACTION_NOT_ALLOWED',
            message: 'Consumer quote requests are not enabled for audit dashboard categories.',
          },
        };
      }
      if (!service || requirements.length < 8) {
        return {
          status: 400,
          body: {
            ok: false,
            code: 'INVALID_INPUT',
            message: 'Please describe what you need quoted (at least 8 characters).',
          },
        };
      }
      if (customerName.length < 2) {
        return {
          status: 400,
          body: {ok: false, code: 'INVALID_INPUT', message: 'Please provide your name.'},
        };
      }
      if (!isValidPhone(customerContact) && !isValidEmail(customerContact)) {
        return {
          status: 400,
          body: {
            ok: false,
            code: 'INVALID_INPUT',
            message: 'Please provide a valid phone number or email address.',
          },
        };
      }

      const saved = await saveQuoteRequest({
        sampleId: sample.id,
        brandName,
        city,
        service,
        detailOption,
        requirements,
        timeframe,
        area: area || undefined,
        pricingMode: sample.pricingRule.mode,
        pricingRuleSummary: sample.pricingRule.summary,
        customerName,
        customerContact,
        source,
      });

      return {
        status: 201,
        body: {
          ok: true,
          referenceId: saved.record.referenceId,
          status: saved.record.status,
          storageBackend: saved.storageBackend,
          webhookSent: saved.webhookSent,
          pricingRule: sample.pricingRule,
          record: saved.record,
        },
      };
    }

    if (type === 'inquiry') {
      const name = cleanText(body.name, 80);
      const email = cleanText(body.email, 120);
      const businessType = cleanText(body.businessType, 120);
      const notes = cleanText(body.notes, 800);
      const capabilities = Array.isArray(body.capabilities)
        ? body.capabilities.map((c) => cleanText(c, 80)).filter(Boolean).slice(0, 8)
        : [];

      if (name.length < 2) {
        return {
          status: 400,
          body: {ok: false, code: 'INVALID_INPUT', message: 'Please enter your name.'},
        };
      }
      if (!isValidEmail(email)) {
        return {
          status: 400,
          body: {ok: false, code: 'INVALID_INPUT', message: 'Please enter a valid email address.'},
        };
      }
      if (businessType.length < 2 || capabilities.length === 0 || notes.length < 10) {
        return {
          status: 400,
          body: {
            ok: false,
            code: 'INVALID_INPUT',
            message: 'Please provide business type, selected capabilities, and project notes (10+ chars).',
          },
        };
      }

      const saved = await saveInquiryRequest({
        name,
        email,
        businessType,
        capabilities,
        notes,
      });

      return {
        status: 201,
        body: {
          ok: true,
          referenceId: saved.record.referenceId,
          status: saved.record.status,
          storageBackend: saved.storageBackend,
          webhookSent: saved.webhookSent,
          record: saved.record,
        },
      };
    }

    if (type === 'handoff') {
      const sample = getSampleById(cleanText(body.sampleId, 80));
      const brandName = cleanText(body.brandName, 80) || sample.brandName;
      const city = cleanText(body.city, 60) || 'Austin';
      const urgency = body.urgency === 'urgent' ? 'urgent' : 'normal';
      const reason = cleanText(body.reason, 200) || 'Requested human follow-up';
      const summary = cleanText(body.summary, 400) || reason;
      const customerName = cleanText(body.customerName, 80);
      const customerContact = cleanText(body.customerContact, 100);

      if (customerName.length < 2 || (!isValidPhone(customerContact) && !isValidEmail(customerContact))) {
        return {
          status: 400,
          body: {
            ok: false,
            code: 'INVALID_INPUT',
            message: 'Please provide your name and a valid phone number or email for human follow-up.',
          },
        };
      }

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

      return {
        status: 201,
        body: {
          ok: true,
          referenceId: saved.record.referenceId,
          status: saved.record.status,
          storageBackend: saved.storageBackend,
          webhookSent: saved.webhookSent,
          record: saved.record,
        },
      };
    }

    return {
      status: 400,
      body: {
        ok: false,
        code: 'INVALID_INPUT',
        message: 'Unsupported submission type. Use booking, quote, inquiry, handoff, or session-clear.',
      },
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unexpected submission error';
    await logServerError('/api/submissions', 'SUBMISSION_ERROR', msg);
    return {
      status: 500,
      body: {
        ok: false,
        code: 'INTERNAL_ERROR',
        message: 'Unable to process submission right now.',
      },
    };
  }
}
