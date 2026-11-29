import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {SAMPLES, getSampleById, getSampleByPathOrParam, isValidSampleId} from '../src/data/samples';
import {
  AGENT_TOOL_DECLARATIONS,
  executeAgentTool,
  type ToolExecutionContext,
} from '../src/server/agentTools';
import {handleChatRequest} from '../src/server/chatHandler';
import {checkRateLimit, verifyApiOrigin} from '../src/server/security';
import {handleSubmissionRequest} from '../src/server/submissionHandler';
import type {SampleConfig} from '../src/types';

function makeToolCtx(sample: SampleConfig, sessionId = 'test-session-1'): ToolExecutionContext {
  return {
    sample,
    city: 'Austin',
    brandName: sample.brandName,
    session: {sessionId},
    executedTools: [],
    pendingAction: null,
    needsHumanHandoff: false,
  };
}

async function runTests() {
  let passed = 0;
  const test = async (name: string, fn: () => void | Promise<void>) => {
    await fn();
    passed += 1;
    console.log(`PASS: ${name}`);
  };

  await test('All 15 categories exist with synced timing, pricing rules, and proactive suggestions', () => {
    assert.equal(SAMPLES.length, 15);
    const ids = new Set(SAMPLES.map((s) => s.id));
    assert.equal(ids.size, 15);

    for (const sample of SAMPLES) {
      assert.ok(sample.id);
      assert.equal(isValidSampleId(sample.id), true);
      assert.equal(getSampleByPathOrParam(`/${sample.id}`, null).id, sample.id);
      assert.equal(
        sample.faqQuickAnswers.timing,
        sample.chatbotInstructions.hoursSummary,
        `${sample.id} timing mismatch`
      );
      assert.ok(sample.proactiveSuggestions.length >= 2, `${sample.id} needs >=2 proactive suggestions`);
      assert.ok(sample.pricingRule.summary.length > 10, `${sample.id} needs pricingRule`);
      assert.ok(sample.emergencyKeywords.length >= 2, `${sample.id} needs emergencyKeywords`);
      assert.ok(sample.allowedActions.length >= 3, `${sample.id} needs allowedActions`);
    }
  });

  await test('Category path aliases resolve cleanly', () => {
    assert.equal(getSampleByPathOrParam('/plumbing', null).id, 'home-services');
    assert.equal(getSampleByPathOrParam('', 'real-estate').id, 'real-estate-agency');
    assert.equal(getSampleByPathOrParam('/nonexistent', null).id, 'home-services');
    assert.equal(isValidSampleId('unknown-category'), false);
  });

  await test('All 12 Gemini FunctionDeclarations are defined and non-empty', () => {
    assert.equal(AGENT_TOOL_DECLARATIONS.length, 12);
    const expected = [
      'get_business_information',
      'get_business_hours',
      'get_services',
      'get_service_details',
      'check_demo_availability',
      'create_booking_request',
      'create_quotation_request',
      'collect_customer_information',
      'search_faq',
      'initiate_human_handoff',
      'get_contact_information',
      'update_conversation_context',
    ];
    for (const name of expected) {
      assert.ok(
        AGENT_TOOL_DECLARATIONS.some((d) => d.name === name),
        `Missing tool declaration: ${name}`
      );
    }
  });

  await test('Information & FAQ tools return grounded category details', async () => {
    const sample = getSampleById('restaurant-cafe');
    const ctx = makeToolCtx(sample, 'test-info-tools');

    const info = (await executeAgentTool('get_business_information', {}, ctx)) as Record<string, unknown>;
    assert.equal(info.ok, true);
    assert.equal(info.category, 'Restaurant / Cafe');

    const hours = (await executeAgentTool('get_business_hours', {includeAreas: true}, ctx)) as Record<
      string,
      unknown
    >;
    assert.equal(hours.ok, true);
    assert.ok(String(hours.hoursSummary).includes('Tue to Sun'));

    const services = (await executeAgentTool('get_services', {}, ctx)) as {
      ok: boolean;
      services: Array<{title: string}>;
    };
    assert.equal(services.ok, true);
    assert.equal(services.services.length, 6);

    const detail = (await executeAgentTool(
      'get_service_details',
      {serviceOrFindingQuery: services.services[0].title},
      ctx
    )) as Record<string, unknown>;
    assert.equal(detail.ok, true);

    const avail = (await executeAgentTool(
      'check_demo_availability',
      {serviceTitle: services.services[0].title},
      ctx
    )) as Record<string, unknown>;
    assert.equal(avail.ok, true);

    const faq = (await executeAgentTool('search_faq', {query: 'allergies patio'}, ctx)) as Record<
      string,
      unknown
    >;
    assert.equal(faq.ok, true);

    const contact = (await executeAgentTool('get_contact_information', {}, ctx)) as Record<
      string,
      unknown
    >;
    assert.equal(contact.ok, true);
    assert.ok(String(contact.demoPhone).length > 5);
  });

  await test('Booking & quotation tools enforce permission boundaries on dashboards and confirmation gate on websites', async () => {
    const dashboard = getSampleById('retail-audit-dashboard');
    assert.equal(dashboard.mode, 'dashboard');
    const dashCtx = makeToolCtx(dashboard, 'test-dash');
    const blockedBooking = (await executeAgentTool(
      'create_booking_request',
      {
        service: 'Audit',
        customerName: 'Alex Tester',
        customerPhone: '555-010-2020',
      },
      dashCtx
    )) as Record<string, unknown>;
    assert.equal(blockedBooking.ok, false);

    const home = getSampleById('home-services');
    const homeCtx = makeToolCtx(home, 'test-home-booking');

    const invalidPhone = (await executeAgentTool(
      'create_booking_request',
      {
        service: home.services[0].title,
        customerName: 'Alex Tester',
        customerPhone: '123',
      },
      homeCtx
    )) as Record<string, unknown>;
    assert.equal(invalidPhone.ok, false);

    const draftBooking = (await executeAgentTool(
      'create_booking_request',
      {
        service: home.services[0].title,
        customerName: 'Alex Tester',
        customerPhone: '555-234-5678',
        confirmed: false,
      },
      homeCtx
    )) as Record<string, unknown>;
    assert.equal(draftBooking.ok, true);
    assert.equal(draftBooking.status, 'requires_confirmation');
    assert.equal(homeCtx.pendingAction?.kind, 'booking');

    const confirmedBooking = (await executeAgentTool(
      'create_booking_request',
      {
        service: home.services[0].title,
        customerName: 'Alex Tester',
        customerPhone: '555-234-5678',
        confirmed: true,
      },
      homeCtx
    )) as Record<string, unknown>;
    assert.equal(confirmedBooking.ok, true);
    assert.equal(confirmedBooking.status, 'requested');
    assert.ok(String(confirmedBooking.referenceId).startsWith('BK-'));

    const draftQuote = (await executeAgentTool(
      'create_quotation_request',
      {
        service: home.services[0].title,
        requirements: 'Kitchen sink pipe leaking under cabinet, water shut off.',
        customerName: 'Alex Tester',
        customerContact: 'alex@example.com',
        confirmed: false,
      },
      homeCtx
    )) as Record<string, unknown>;
    assert.equal(draftQuote.ok, true);
    assert.equal(draftQuote.status, 'requires_confirmation');
    assert.equal(homeCtx.pendingAction?.kind, 'quote');
  });

  await test('Session memory & human handoff tools update state properly', async () => {
    const dental = getSampleById('dental-clinic');
    assert.equal(dental.id, 'dental-clinic');
    const ctx = makeToolCtx(dental, 'test-memory-handoff');

    const savedContact = (await executeAgentTool(
      'collect_customer_information',
      {customerName: 'Jordan Lee', customerPhone: '555-777-8899', location: 'Downtown'},
      ctx
    )) as Record<string, unknown>;
    assert.equal(savedContact.ok, true);
    assert.equal(ctx.session.customerName, 'Jordan Lee');

    const updatedCtx = (await executeAgentTool(
      'update_conversation_context',
      {selectedService: dental.services[0].title, preferredTime: 'Morning (9:00 AM - 12:00 PM)'},
      ctx
    )) as Record<string, unknown>;
    assert.equal(updatedCtx.ok, true);
    assert.equal(ctx.session.selectedService, dental.services[0].title);

    const handoffDraft = (await executeAgentTool(
      'initiate_human_handoff',
      {urgency: 'urgent', reason: 'Severe toothache pain', confirmed: false},
      ctx
    )) as Record<string, unknown>;
    assert.equal(handoffDraft.ok, true);
    assert.equal(handoffDraft.status, 'requires_confirmation');
    assert.equal(ctx.needsHumanHandoff, true);

    const handoffSaved = (await executeAgentTool(
      'initiate_human_handoff',
      {urgency: 'urgent', reason: 'Severe toothache pain', confirmed: true},
      ctx
    )) as Record<string, unknown>;
    assert.equal(handoffSaved.ok, true);
    assert.equal(handoffSaved.status, 'handoff_queued');
    assert.ok(String(handoffSaved.referenceId).startsWith('HO-'));
  });

  await test('Origin check blocks cross-origin and allows matching host', () => {
    const blocked = verifyApiOrigin({
      host: 'ai-agentic-web.vercel.app',
      origin: 'https://evil-attacker.example',
    });
    assert.equal(blocked.allowed, false);

    const allowed = verifyApiOrigin({
      host: 'ai-agentic-web.vercel.app',
      origin: 'https://ai-agentic-web.vercel.app',
    });
    assert.equal(allowed.allowed, true);
  });

  await test('Rate limiter enforces limits and recovers per client key', () => {
    const prevMax = process.env.SUBMISSION_RATE_LIMIT_MAX;
    process.env.SUBMISSION_RATE_LIMIT_MAX = '2';
    const key = `test-rate-${Date.now()}`;
    assert.equal(checkRateLimit('submit', key).allowed, true);
    assert.equal(checkRateLimit('submit', key).allowed, true);
    const third = checkRateLimit('submit', key);
    assert.equal(third.allowed, false);
    assert.ok(third.retryAfterSeconds >= 1);
    process.env.SUBMISSION_RATE_LIMIT_MAX = prevMax;
  });

  await test('Submission handler validates and logs booking, quote, inquiry, handoff, and session-clear', async () => {
    const today = new Date().toISOString().slice(0, 10);

    const badBooking = await handleSubmissionRequest({
      type: 'booking',
      sampleId: 'home-services',
      customerName: 'A',
      customerPhone: '123',
      preferredDate: today,
    });
    assert.equal(badBooking.status, 400);

    const goodBooking = await handleSubmissionRequest({
      type: 'booking',
      sampleId: 'home-services',
      city: 'Austin',
      service: 'Emergency Leak Repair',
      preferredDate: today,
      preferredTime: 'Morning (9:00 AM - 12:00 PM)',
      customerName: 'Taylor Brooks',
      customerPhone: '555-321-6543',
      source: 'website-form',
    });
    assert.equal(goodBooking.status, 201);
    assert.equal(goodBooking.body.status, 'requested');

    const goodQuote = await handleSubmissionRequest({
      type: 'quote',
      sampleId: 'car-auto',
      city: 'Austin',
      service: 'Brake Check & Replacement',
      detailOption: 'SUV / Crossover',
      requirements: 'Front brakes squeak when stopping at low speed.',
      timeframe: 'This Week',
      customerName: 'Taylor Brooks',
      customerContact: 'taylor@example.com',
    });
    assert.equal(goodQuote.status, 201);
    assert.equal(goodQuote.body.status, 'pending_business_review');

    const goodInquiry = await handleSubmissionRequest({
      type: 'inquiry',
      name: 'Sam Owner',
      email: 'sam@localbiz.example',
      businessType: 'HVAC Company',
      capabilities: ['Custom business website', 'AI customer support chatbot'],
      notes: 'Looking for a booking flow and AI FAQ agent for our Austin team.',
    });
    assert.equal(goodInquiry.status, 201);
    assert.equal(goodInquiry.body.status, 'received');

    const cleared = await handleSubmissionRequest({
      type: 'session-clear',
      sessionId: 'test-memory-handoff',
    });
    assert.equal(cleared.status, 200);
    assert.equal(cleared.body.cleared, true);
  });

  await test('Chat handler rejects invalid inputs and returns honest 503 when GEMINI_API_KEY missing', async () => {
    const badCat = await handleChatRequest(
      {message: 'Hello', sampleId: 'not-a-category', sessionId: 'test-invalid-cat'},
      '127.0.0.1'
    );
    assert.equal(badCat.status, 400);

    const prevKey = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = '';
    const offline = await handleChatRequest(
      {message: 'What are your hours?', sampleId: 'home-services', sessionId: 'test-offline'},
      '127.0.0.1'
    );
    assert.equal(offline.status, 503);
    assert.equal(offline.body.ok, false);
    if (!offline.body.ok) {
      assert.equal(offline.body.code, 'AI_UNAVAILABLE');
    }
    process.env.GEMINI_API_KEY = prevKey;
  });

  // Clean up test store artifact if local file was created during test run
  const testStoreFile = path.resolve(process.cwd(), '.data', 'agentic-web-store.json');
  if (fs.existsSync(testStoreFile)) {
    fs.unlinkSync(testStoreFile);
  }

  console.log(`\nALL ${passed} AUTOMATED TESTS PASSED.`);
}

runTests().catch((err) => {
  console.error('TEST FAILURE:', err);
  process.exit(1);
});
