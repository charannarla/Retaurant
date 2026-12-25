import { isSupabaseConfigured } from '../lib/supabase';

export default function Footer({ onNavigate }) {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="flex-center" style={{ marginBottom: 14 }}>
              <div className="brand-mark">G</div>
              <div>
                <div className="brand-title">GLOBAL FLAVORS</div>
                <div className="brand-sub">When Talent and Taste Meet</div>
              </div>
            </div>
            <p className="text-muted text-sm" style={{ maxWidth: 340 }}>
              Bringing together authentic Indian, Italian, Chinese, Japanese, Mexican,
              American, and Mediterranean cuisines — now with live table reservations,
              table-side ordering, and real-time kitchen tracking.
            </p>
          </div>

          <div>
            <h4 style={{ fontSize: 16, fontFamily: 'var(--font-sans)' }}>Explore</h4>
            <ul className="footer-links">
              <li>
                <button onClick={() => onNavigate('menu')}>Full Menu</button>
              </li>
              <li>
                <button onClick={() => onNavigate('reservations')}>
                  Reserve a Table
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('orders')}>Live Order Tracker</button>
              </li>
              <li>
                <button onClick={() => onNavigate('explore')}>World Cuisines</button>
              </li>
            </ul>
          </div>

          <div>
            <h4 style={{ fontSize: 16, fontFamily: 'var(--font-sans)' }}>Restaurant</h4>
            <ul className="footer-links">
              <li>
                <button onClick={() => onNavigate('about')}>Our Story</button>
              </li>
              <li>
                <button onClick={() => onNavigate('contact')}>Contact &amp; Hours</button>
              </li>
              <li>
                <button onClick={() => onNavigate('kitchen')}>
                  Kitchen / Admin Board
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 style={{ fontSize: 16, fontFamily: 'var(--font-sans)' }}>
              Membership Offers
            </h4>
            <p className="text-muted text-sm" style={{ marginTop: 12 }}>
              Join the Global Flavors Club for priority table booking, seasonal tasting
              menus, and 15% off weekend dining.
            </p>
            <button
              className="btn btn-secondary btn-sm"
              style={{ marginTop: 14 }}
              onClick={() => onNavigate('contact')}
            >
              Ask About Membership
            </button>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Global Flavors. All rights reserved.</span>
          <span>
            Mode:{' '}
            <strong className="text-accent">
              {isSupabaseConfigured
                ? 'Supabase Realtime Connected'
                : 'Local Live Demo Sync (open two tabs to test!)'}
            </strong>
          </span>
        </div>
      </div>
    </footer>
  );
}
