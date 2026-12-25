import { useState } from 'react';
import {
  ShoppingBag,
  Menu as MenuIcon,
  X,
  ChefHat,
  Radio,
} from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';
import { COUNTRY_CURRENCIES } from '../lib/currency';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'menu', label: 'Menu' },
  { id: 'reservations', label: 'Reservations' },
  { id: 'orders', label: 'Live Orders' },
  { id: 'explore', label: 'Explore' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export default function Navbar({
  activePage,
  onNavigate,
  cartCount,
  onOpenCart,
  activeOrderCount,
  kitchenPendingCount,
  urgentTicketCount = 0,
  countryCode,
  onCountryChange,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <button className="brand" onClick={() => handleNav('home')}>
          <div className="brand-mark">G</div>
          <div>
            <div className="brand-title">GLOBAL FLAVORS</div>
            <div className="brand-sub">Talent &amp; Taste Meet</div>
          </div>
        </button>

        <nav className={`nav-links ${mobileOpen ? 'open' : ''}`}>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`nav-link ${activePage === item.id ? 'active' : ''}`}
              onClick={() => handleNav(item.id)}
            >
              {item.label}
              {item.id === 'orders' && activeOrderCount > 0 && (
                <span className="nav-badge">{activeOrderCount}</span>
              )}
            </button>
          ))}
          <button
            className={`nav-link ${activePage === 'kitchen' ? 'active' : ''}`}
            onClick={() => handleNav('kitchen')}
            title="Live Kitchen & Admin Console"
          >
            <ChefHat size={15} />
            Kitchen
            {kitchenPendingCount > 0 && (
              <span
                className="nav-badge"
                style={
                  urgentTicketCount > 0
                    ? { background: 'var(--danger)', color: '#fff' }
                    : undefined
                }
              >
                {kitchenPendingCount}
              </span>
            )}
          </button>
        </nav>

        <div className="nav-actions">
          <select
            className="select"
            aria-label="Select country currency"
            value={countryCode}
            onChange={(e) => onCountryChange(e.target.value)}
            style={{
              width: 'auto',
              padding: '7px 10px',
              fontSize: 12,
              borderRadius: 'var(--radius-full)',
              background: 'var(--bg-card)',
            }}
          >
            {COUNTRY_CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.flag} {c.currency}
              </option>
            ))}
          </select>

          <div
            className={`live-pill hide-sm ${isSupabaseConfigured ? '' : 'demo'}`}
            title={
              isSupabaseConfigured
                ? 'Connected to Supabase Realtime'
                : 'Synced in real time across browser tabs (add .env for Supabase multi-device sync)'
            }
          >
            <span className="pulse-dot" />
            {isSupabaseConfigured ? 'Supabase Live' : 'Live Sync'}
          </div>

          <button className="cart-btn" onClick={onOpenCart}>
            <ShoppingBag size={16} />
            <span>Cart</span>
            <span className="cart-count">{cartCount}</span>
          </button>

          <button
            className="mobile-toggle"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={18} /> : <MenuIcon size={18} />}
          </button>
        </div>
      </div>

      {/* Tiny mobile live indicator bar */}
      {mobileOpen && (
        <div
          style={{
            padding: '6px 24px 12px',
            borderTop: '1px solid var(--border)',
            background: 'var(--bg-elevated)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 12,
            color: 'var(--text-muted)',
          }}
        >
          <Radio size={14} color="var(--accent)" />
          {isSupabaseConfigured
            ? 'Connected to Supabase Realtime'
            : 'Real-time local sync active across tabs'}
        </div>
      )}
    </header>
  );
}
