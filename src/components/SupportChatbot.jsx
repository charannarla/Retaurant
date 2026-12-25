import { useState, useRef, useEffect } from 'react';
import {
  MessageSquare,
  X,
  Send,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';

const URGENT_KEYWORDS = [
  'urgent',
  'emergency',
  'no reply',
  'no response',
  'not responded',
  'allergy',
  'allergic',
  'poison',
  'refund',
  'charged twice',
  'double charge',
  'wrong order',
  'cold food',
  'missing',
  'help immediately',
  'angry',
  'worst',
  'cancel immediately',
  'complaint',
];

function detectUrgent(text) {
  const lower = text.toLowerCase();
  return URGENT_KEYWORDS.some((kw) => lower.includes(kw));
}

function getBotReply(text, orders) {
  const lower = text.toLowerCase();

  // Order lookup e.g. GF-1081
  const idMatch = text.toUpperCase().match(/GF-\d+/);
  if (idMatch) {
    const found = orders.find((o) => o.id === idMatch[0]);
    if (found) {
      return `Order ${found.id} is currently "${found.status.toUpperCase()}" (${found.orderType === 'table' ? found.tableName || 'Table' : 'Home Delivery'}). Payment status: ${found.paymentStatus || 'pending'}.`;
    }
    return `I couldn't find order ${idMatch[0]}. Double-check the ID on the Live Orders page, or escalate below so our team checks it right away!`;
  }

  if (lower.includes('hour') || lower.includes('open') || lower.includes('time')) {
    return 'Global Flavors is open daily from 8:00 AM to 11:00 PM (Breakfast, Lunch, Snacks & Dinner).';
  }
  if (lower.includes('currency') || lower.includes('price') || lower.includes('inr') || lower.includes('usd')) {
    return 'You can switch prices to your country currency (INR ₹, USD $, EUR €, GBP £, JPY ¥, and more) using the dropdown in the top navbar. Unlisted countries default to USD ($).';
  }
  if (lower.includes('pay') || lower.includes('upi') || lower.includes('card')) {
    return 'At checkout you can choose Pay at Table / Cash on Delivery, or send a live UPI / Card Payment Request straight to the owner for confirmation.';
  }
  if (lower.includes('phone') || lower.includes('call') || lower.includes('number')) {
    return 'Official phone support is coming soon! For now, use email (hello@globalflavors.dining) or click "Urgent / No Reply" below to send an immediate priority alert straight to the owner.';
  }
  if (lower.includes('reserve') || lower.includes('book') || lower.includes('table')) {
    return 'Head to Reservations to pick any green available table on our live floor plan. After booking, you can order straight to your table!';
  }
  if (lower.includes('menu') || lower.includes('cuisine') || lower.includes('veg')) {
    return 'We serve 7 cuisines: Indian, Italian, Chinese, Japanese, Mexican, American, and Mediterranean — with Veg and Non-Veg filters on the Menu page.';
  }
  if (detectUrgent(lower)) {
    return 'I noticed this sounds urgent! Please click "Urgent / Emergency Escalation" below so we can flag your message straight to the top of the owner’s live inbox and email alert queue immediately.';
  }
  return 'Thanks for reaching out! I can help with menu, hours, reservations, payments, currency, or tracking an order (type e.g. GF-1081). Need our team directly or have a complaint/feedback? Use the quick buttons below!';
}

export default function SupportChatbot({ orders, onSubmitTicket, onNotify }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState('chat'); // 'chat' | 'escalate' | 'feedback'
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: 'Hi! Welcome to Global Flavors. Ask about our menu, bookings, payments, or paste an Order ID (like GF-1081). If you have an urgent issue or received no reply to an earlier email, tap Urgent Help below!',
    },
  ]);
  const [input, setInput] = useState('');
  const [suggestUrgent, setSuggestUrgent] = useState(false);

  // Escalation / feedback form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [orderRef, setOrderRef] = useState('');
  const [details, setDetails] = useState('');
  const [alreadyContacted, setAlreadyContacted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sentTicket, setSentTicket] = useState(null);

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open, mode]);

  const handleSend = (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    const urgent = detectUrgent(text);
    const reply = getBotReply(text, orders);
    setMessages((prev) => [
      ...prev,
      { role: 'user', text },
      { role: 'bot', text: reply },
    ]);
    if (urgent) {
      setSuggestUrgent(true);
      setDetails(text);
    }
    setInput('');
  };

  const openEscalation = (isUrgent) => {
    setSentTicket(null);
    setAlreadyContacted(isUrgent);
    setMode(isUrgent ? 'escalate' : 'feedback');
  };

  const handleTicketSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !details.trim()) return;
    setSubmitting(true);
    try {
      const isUrgent = mode === 'escalate' || alreadyContacted;
      const ticket = await onSubmitTicket({
        type: isUrgent ? 'emergency' : 'feedback',
        priority: isUrgent ? 'urgent' : 'normal',
        source: 'chatbot',
        customerName: name.trim(),
        customerEmail: email.trim(),
        orderRef: orderRef.trim(),
        subject: isUrgent
          ? `Urgent Chatbot Request — ${name.trim()}`
          : `Chatbot Feedback — ${name.trim()}`,
        message: details.trim(),
        alreadyContacted,
      });
      setSentTicket(ticket);
      onNotify(
        isUrgent
          ? `Emergency alert ${ticket.id} sent straight to the Admin Inbox!`
          : `Feedback ${ticket.id} saved — thank you!`
      );
      setDetails('');
      setOrderRef('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {open && (
        <div
          style={{
            position: 'fixed',
            right: 20,
            bottom: 86,
            width: 'min(370px, calc(100vw - 32px))',
            maxHeight: '72vh',
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-strong)',
            borderRadius: 18,
            boxShadow: 'var(--shadow)',
            zIndex: 110,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '14px 16px',
              background: 'var(--bg-card)',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <div className="flex-center">
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: 'var(--accent-soft)',
                  color: 'var(--accent-hover)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Sparkles size={17} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>
                  Global Flavors Care Bot
                </div>
                <div className="text-xs" style={{ color: 'var(--success)' }}>
                  ● Instant Help &amp; Urgent Escalation
                </div>
              </div>
            </div>
            <button
              className="btn btn-ghost"
              style={{ padding: 6 }}
              onClick={() => setOpen(false)}
              aria-label="Close chatbot"
            >
              <X size={18} />
            </button>
          </div>

          {/* Mode Pills */}
          <div
            style={{
              display: 'flex',
              gap: 6,
              padding: '8px 12px',
              borderBottom: '1px solid var(--border)',
              background: 'var(--bg)',
            }}
          >
            <button
              type="button"
              className={`btn btn-sm ${mode === 'chat' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ flex: 1, padding: '6px 8px', fontSize: 12 }}
              onClick={() => setMode('chat')}
            >
              Chat
            </button>
            <button
              type="button"
              className={`btn btn-sm ${mode === 'feedback' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ flex: 1, padding: '6px 8px', fontSize: 12 }}
              onClick={() => openEscalation(false)}
            >
              Feedback
            </button>
            <button
              type="button"
              className={`btn btn-sm ${mode === 'escalate' ? 'btn-danger' : 'btn-ghost'}`}
              style={{
                flex: 1.2,
                padding: '6px 8px',
                fontSize: 12,
                color: mode === 'escalate' ? undefined : 'var(--danger)',
              }}
              onClick={() => openEscalation(true)}
            >
              <AlertTriangle size={12} /> Urgent
            </button>
          </div>

          {mode === 'chat' ? (
            <>
              <div
                style={{
                  flex: 1,
                  overflowY: 'auto',
                  padding: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    style={{
                      alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                      maxWidth: '86%',
                      background:
                        m.role === 'user' ? 'var(--accent)' : 'var(--bg-card)',
                      color: m.role === 'user' ? '#16110a' : 'var(--text)',
                      border:
                        m.role === 'user' ? 'none' : '1px solid var(--border)',
                      padding: '9px 12px',
                      borderRadius: 12,
                      fontSize: 13,
                      lineHeight: 1.45,
                    }}
                  >
                    {m.text}
                  </div>
                ))}

                {suggestUrgent && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    style={{ alignSelf: 'stretch' }}
                    onClick={() => openEscalation(true)}
                  >
                    <AlertTriangle size={14} /> Escalate as Urgent / Emergency Now
                  </button>
                )}

                <div ref={bottomRef} />
              </div>

              <div
                style={{
                  padding: '6px 12px',
                  display: 'flex',
                  gap: 6,
                  flexWrap: 'wrap',
                  borderTop: '1px solid var(--border)',
                }}
              >
                {['Hours?', 'Track GF-1081', 'Payments?', 'No reply to email!'].map(
                  (q) => (
                    <button
                      key={q}
                      type="button"
                      className="chip"
                      style={{ padding: '4px 9px', fontSize: 11 }}
                      onClick={() => {
                        setInput(q);
                      }}
                    >
                      {q}
                    </button>
                  )
                )}
              </div>

              <form
                onSubmit={handleSend}
                style={{
                  display: 'flex',
                  gap: 8,
                  padding: 12,
                  borderTop: '1px solid var(--border)',
                  background: 'var(--bg-card)',
                }}
              >
                <input
                  className="input"
                  style={{ padding: '9px 12px', fontSize: 13 }}
                  placeholder="Ask a question or paste GF-1081..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  aria-label="Send message"
                >
                  <Send size={15} />
                </button>
              </form>
            </>
          ) : (
            <div style={{ flex: 1, overflowY: 'auto', padding: 14 }}>
              {sentTicket ? (
                <div className="empty-state" style={{ padding: '26px 12px' }}>
                  <CheckCircle2
                    size={36}
                    color="var(--success)"
                    style={{ margin: '0 auto 10px' }}
                  />
                  <h4 style={{ fontSize: 18 }}>
                    {sentTicket.priority === 'urgent'
                      ? 'Urgent Alert Sent!'
                      : 'Feedback Received!'}
                  </h4>
                  <p className="text-sm text-muted" style={{ marginTop: 8 }}>
                    Reference <strong>{sentTicket.id}</strong> is now live at the top
                    of our team’s inbox. We’ll contact you at{' '}
                    <strong>{sentTicket.customerEmail}</strong>.
                  </p>
                  <button
                    className="btn btn-secondary btn-sm"
                    style={{ marginTop: 16 }}
                    onClick={() => {
                      setSentTicket(null);
                      setMode('chat');
                    }}
                  >
                    Back to Chat
                  </button>
                </div>
              ) : (
                <form className="stack-sm" onSubmit={handleTicketSubmit}>
                  <div
                    style={{
                      fontSize: 12.5,
                      padding: '9px 11px',
                      borderRadius: 10,
                      background:
                        mode === 'escalate'
                          ? 'var(--danger-soft)'
                          : 'var(--accent-soft)',
                      color:
                        mode === 'escalate'
                          ? 'var(--danger)'
                          : 'var(--accent-hover)',
                    }}
                  >
                    {mode === 'escalate'
                      ? 'Direct Urgent / Emergency Line: Flags your request in RED at the top of our Admin Inbox & queues an immediate email alert.'
                      : 'Share feedback, compliments, or suggestions straight to our team.'}
                  </div>
                  <div className="field">
                    <label>Your Name</label>
                    <input
                      className="input"
                      placeholder="Full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="field">
                    <label>Your Email (we reply directly here)</label>
                    <input
                      className="input"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="field">
                    <label>Order / Booking ID (optional)</label>
                    <input
                      className="input"
                      placeholder="e.g. GF-1081"
                      value={orderRef}
                      onChange={(e) => setOrderRef(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label>
                      {mode === 'escalate' ? 'What happened?' : 'Your feedback'}
                    </label>
                    <textarea
                      className="textarea"
                      style={{ minHeight: 74 }}
                      placeholder="Tell us clearly so we can help quickly..."
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      required
                    />
                  </div>
                  {mode === 'escalate' && (
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        fontSize: 12,
                        color: 'var(--text-muted)',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={alreadyContacted}
                        onChange={(e) => setAlreadyContacted(e.target.checked)}
                      />
                      Already emailed / sent feedback with no reply
                    </label>
                  )}
                  <button
                    type="submit"
                    className={`btn ${
                      mode === 'escalate' ? 'btn-danger' : 'btn-primary'
                    }`}
                    disabled={submitting}
                  >
                    {submitting
                      ? 'Sending...'
                      : mode === 'escalate'
                        ? 'Send Urgent Alert Now'
                        : 'Submit Feedback'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open Global Flavors Support Chatbot"
        style={{
          position: 'fixed',
          right: 20,
          bottom: 20,
          zIndex: 110,
          height: 54,
          padding: open ? '0 16px' : '0 20px',
          borderRadius: 999,
          border: '1px solid var(--border-strong)',
          background: 'var(--accent)',
          color: '#16110a',
          fontWeight: 700,
          fontSize: 14,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          boxShadow: '0 14px 36px rgba(0, 0, 0, 0.5)',
        }}
      >
        {open ? <X size={18} /> : <MessageSquare size={18} />}
        <span>{open ? 'Close' : 'Help & Care Bot'}</span>
      </button>
    </>
  );
}
