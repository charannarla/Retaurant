import { useState } from 'react';
import {
  Mail,
  MapPin,
  Clock,
  Send,
  ArrowRight,
  AlertTriangle,
  MessageSquare,
} from 'lucide-react';

const CUISINE_CARDS = [
  {
    name: 'Indian',
    tagline: 'Rich spices, smoky tandoor & comfort classics',
    image:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Italian',
    tagline: 'Wood-fired crusts, fresh pasta & heirloom sauces',
    image:
      'https://images.unsplash.com/photo-1533777324565-a040eb52facd?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Chinese',
    tagline: 'High-flame wok noodles & hand-folded dumplings',
    image:
      'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Japanese',
    tagline: 'Artisan sushi rolls & slow-simmered miso ramen',
    image:
      'https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Mexican',
    tagline: 'Charred corn tortillas, birria & bright salsas',
    image:
      'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'American',
    tagline: 'Juicy smash burgers & weekend brunch stacks',
    image:
      'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Mediterranean',
    tagline: 'Sun-ripened mezze, warm pita & citrus herbs',
    image:
      'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
  },
];

export function ExplorePage({ onFilterCuisine }) {
  return (
    <div>
      <section className="page-header">
        <div className="container">
          <div className="eyebrow">Culinary Journey</div>
          <h1 className="section-title">Welcome to Global Flavors</h1>
          <p className="section-subtitle">
            Travel across seven culinary traditions under one roof. Click any cuisine
            below to jump directly to its live menu.
          </p>
        </div>
      </section>
      <section className="section-tight">
        <div className="container grid-3">
          {CUISINE_CARDS.map((c) => (
            <button
              key={c.name}
              className="menu-card"
              style={{ textAlign: 'left', padding: 0 }}
              onClick={() => onFilterCuisine(c.name)}
            >
              <div className="menu-card-media">
                <img src={c.image} alt={c.name} loading="lazy" />
                <span className="menu-tag">{c.name}</span>
              </div>
              <div className="menu-card-body">
                <h3 className="menu-card-title">{c.name} Kitchen</h3>
                <p className="menu-desc">{c.tagline}</p>
                <div className="flex-center text-sm text-accent" style={{ marginTop: 6 }}>
                  Explore {c.name} dishes <ArrowRight size={14} />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export function AboutPage({ onNavigate }) {
  return (
    <div>
      <section className="page-header">
        <div className="container">
          <div className="eyebrow">About Global Flavors</div>
          <h1 className="section-title">
            For People Everywhere Who Never Compromise on Taste
          </h1>
          <p className="section-subtitle">
            Built to unite global food traditions with a calm, modern dining
            experience — powered by real-time table availability and live kitchen
            tracking.
          </p>
        </div>
      </section>

      <section className="section-tight">
        <div className="container story-grid">
          <div className="stack-md">
            <h2 style={{ fontSize: 30 }}>Our Philosophy</h2>
            <p className="text-muted">
              At Global Flavors, every dish is crafted to honor its roots while
              delighting every palate at the table. Whether you&apos;re stopping by for
              a crisp Masala Dosa breakfast, a quick lunch bowl, evening dumplings, or
              a family dinner feast, our kitchen prepares each order fresh to order.
            </p>
            <p className="text-muted">
              By pairing authentic cooking with live digital ordering, guests can
              reserve their favorite zone — Window View, Main Hall, Patio, or Private
              Lounge — order directly to their table, and follow preparation in real
              time.
            </p>
            <div className="hero-actions" style={{ marginBottom: 0 }}>
              <button
                className="btn btn-primary"
                onClick={() => onNavigate('reservations')}
              >
                Book a Table
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => onNavigate('menu')}
              >
                Explore Menu
              </button>
            </div>
          </div>
          <div className="story-image">
            <img
              src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80"
              alt="Global Flavors warm restaurant interior"
              loading="lazy"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

export function ContactPage({ onNotify, onSubmitTicket }) {
  const [ticketType, setTicketType] = useState('query');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [orderRef, setOrderRef] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [alreadyContacted, setAlreadyContacted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitting(true);
    try {
      const ticket = await onSubmitTicket({
        type: alreadyContacted ? 'emergency' : ticketType,
        priority:
          ticketType === 'emergency' || alreadyContacted
            ? 'urgent'
            : ticketType === 'complaint'
              ? 'high'
              : 'normal',
        source: ticketType === 'feedback' ? 'feedback_box' : 'contact',
        customerName: name.trim(),
        customerEmail: email.trim(),
        orderRef: orderRef.trim(),
        subject: subject.trim() || `${ticketType.toUpperCase()} from ${name.trim()}`,
        message: message.trim(),
        alreadyContacted,
      });
      onNotify(
        ticket.priority === 'urgent'
          ? `Urgent ticket ${ticket.id} escalated straight to our team!`
          : `Ticket ${ticket.id} sent! Our team will reply to your email.`
      );
      setName('');
      setEmail('');
      setOrderRef('');
      setSubject('');
      setMessage('');
      setAlreadyContacted(false);
      setTicketType('query');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <div className="eyebrow">Contact, Feedback &amp; Complaints</div>
          <h1 className="section-title">Have a Query, Feedback, or Urgent Issue?</h1>
          <p className="section-subtitle">
            Every message is saved live to our Support Inbox and queued for owner
            email alerts. Mark urgent issues or use the live chatbot in the corner for
            immediate priority escalation.
          </p>
        </div>
      </section>

      <section className="section-tight">
        <div className="container grid-2">
          <div className="card stack-md">
            <h2 style={{ fontSize: 24 }}>How to Reach Us</h2>
            <div className="stack-sm text-muted">
              <div className="flex-center">
                <Mail size={16} color="var(--accent)" />
                <span>hello@globalflavors.dining</span>
              </div>
              <div className="flex-center">
                <MessageSquare size={16} color="var(--accent)" />
                <span>24/7 Live Support Chatbot (bottom-right button)</span>
              </div>
              <div className="flex-center">
                <MapPin size={16} color="var(--accent)" />
                <span>28 Culinary Boulevard, Jubilee Hills</span>
              </div>
              <div className="flex-center">
                <Clock size={16} color="var(--accent)" />
                <span>Open Daily • 8:00 AM – 11:00 PM</span>
              </div>
            </div>
            <div className="divider" />
            <div
              style={{
                background: 'var(--accent-soft)',
                border: '1px solid var(--border-strong)',
                borderRadius: 12,
                padding: 14,
                fontSize: 13,
              }}
            >
              <strong>Phone Line Notice:</strong> Official restaurant phone support is
              coming soon. For fast assistance today, send a message here or flag your
              issue as <strong>Urgent</strong> inside our chatbot — we respond first
              by email.
            </div>
            <p className="text-sm text-muted">
              <strong>Membership Perk:</strong> Ask about the Global Flavors Club for
              exclusive tasting invites and priority weekend seating.
            </p>
          </div>

          <form className="card stack-sm" onSubmit={handleSubmit}>
            <h2 style={{ fontSize: 24, marginBottom: 4 }}>
              Send Query, Feedback or Complaint
            </h2>
            <div className="chip-row" style={{ marginBottom: 6 }}>
              {[
                { id: 'query', label: 'Query' },
                { id: 'feedback', label: 'Feedback' },
                { id: 'complaint', label: 'Complaint' },
                { id: 'emergency', label: 'Urgent' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`chip ${ticketType === t.id ? 'active' : ''}`}
                  onClick={() => setTicketType(t.id)}
                  style={
                    t.id === 'emergency' && ticketType === 'emergency'
                      ? {
                          background: 'var(--danger)',
                          borderColor: 'var(--danger)',
                          color: '#fff',
                        }
                      : undefined
                  }
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="grid-2" style={{ gap: 12 }}>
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
                <label>Your Email</label>
                <input
                  className="input"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid-2" style={{ gap: 12 }}>
              <div className="field">
                <label>Subject</label>
                <input
                  className="input"
                  placeholder="e.g. Booking question / Order issue"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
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
            </div>

            <div className="field">
              <label>Message</label>
              <textarea
                className="textarea"
                placeholder="Tell us how we can help, share feedback, or describe your issue..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
            </div>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 13,
                color: 'var(--danger)',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={alreadyContacted}
                onChange={(e) => setAlreadyContacted(e.target.checked)}
              />
              <AlertTriangle size={14} />
              I already emailed/reported this with no reply — escalate as URGENT
            </label>

            <button
              type="submit"
              className={`btn ${
                ticketType === 'emergency' || alreadyContacted
                  ? 'btn-danger'
                  : 'btn-primary'
              }`}
              style={{ marginTop: 6 }}
              disabled={submitting}
            >
              <Send size={15} />{' '}
              {submitting
                ? 'Sending...'
                : ticketType === 'emergency' || alreadyContacted
                  ? 'Send Urgent Escalation'
                  : 'Send Message'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
