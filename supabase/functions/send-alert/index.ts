// Supabase Edge Function: send-alert
// Sends real email alerts (orders, bookings, payment requests, feedback, complaints & URGENT escalations)
// to the restaurant owner's email using Resend.
//
// Setup:
//   1. supabase secrets set RESEND_API_KEY=re_xxxxxxxx
//   2. supabase secrets set OWNER_EMAIL=your-email@gmail.com
//   3. supabase functions deploy send-alert

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function formatSubject(eventType, payload) {
  switch (eventType) {
    case 'urgent_escalation':
      return `🚨 URGENT ESCALATION [${payload?.ticket?.id}] — ${payload?.ticket?.subject || payload?.ticket?.customerName || 'Guest Needs Immediate Help'}`;
    case 'support_ticket':
      return `📩 New ${(payload?.ticket?.type || 'query').toUpperCase()} [${payload?.ticket?.id}] — ${payload?.ticket?.customerName || 'Guest'}`;
    case 'order_and_payment_request':
      return `💳 Order + Payment Request [${payload?.order?.id}] — ${payload?.order?.customerName || 'Guest'}`;
    case 'new_order':
      return `🍽️ New Order [${payload?.order?.id}] — ${payload?.order?.customerName || 'Guest'}`;
    case 'new_reservation':
      return `📅 New Booking [${payload?.reservation?.id}] — ${payload?.reservation?.tableName || 'Table'}`;
    default:
      return `Global Flavors Alert: ${eventType}`;
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const resendKey = Deno.env.get('RESEND_API_KEY');
    const ownerEmail = Deno.env.get('OWNER_EMAIL');

    if (!resendKey || !ownerEmail) {
      return new Response(
        JSON.stringify({
          sent: false,
          reason: 'Set RESEND_API_KEY and OWNER_EMAIL secrets to enable live emails.',
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { eventType, payload } = await req.json();
    const subject = formatSubject(eventType, payload);
    const bodyText = [
      `Event: ${eventType}`,
      '',
      JSON.stringify(payload, null, 2),
      '',
      '— Sent automatically by Global Flavors Real-Time App',
    ].join('\n');

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Global Flavors <onboarding@resend.dev>',
        to: [ownerEmail],
        subject,
        text: bodyText,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return new Response(
        JSON.stringify({ sent: false, error: errText }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ sent: true }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ sent: false, error: String(err) }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
