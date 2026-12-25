import {
  ArrowRight,
  CalendarCheck,
  ChefHat,
  Clock,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { MENU_ITEMS, CUISINES } from '../data/menuData';

export default function HomePage({
  tables,
  orders,
  onNavigate,
  onAddToCart,
  onFilterCuisine,
  formatPrice,
}) {
  const availableCount = tables.filter((t) => t.status === 'available').length;
  const activeOrders = orders.filter(
    (o) => !['completed', 'cancelled'].includes(o.status)
  ).length;
  const featured = MENU_ITEMS.filter((m) => m.popular).slice(0, 6);

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="eyebrow">
              <Sparkles size={14} /> Global Flavors • Live Dining Experience
            </div>
            <h1 className="hero-title">
              When Talent and Taste Meet — <span>Global Flavors</span>
            </h1>
            <p className="hero-copy">
              Authentic Indian, Italian, Chinese, Japanese, Mexican, American, and
              Mediterranean dishes brought together on one table. Reserve a seat on
              our live floor plan, order straight to your table or home, and watch
              your meal progress in real time.
            </p>
            <div className="hero-actions">
              <button
                className="btn btn-primary"
                onClick={() => onNavigate('menu')}
              >
                <UtensilsCrossed size={16} /> Order Now
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => onNavigate('reservations')}
              >
                <CalendarCheck size={16} /> Reserve a Table
              </button>
              <button
                className="btn btn-ghost"
                onClick={() => onNavigate('kitchen')}
              >
                <ChefHat size={16} /> Open Kitchen Board
              </button>
            </div>

            <div className="hero-stats">
              <div>
                <div className="stat-value" style={{ color: 'var(--success)' }}>
                  {availableCount} / {tables.length}
                </div>
                <div className="stat-label">Tables available live</div>
              </div>
              <div>
                <div className="stat-value" style={{ color: 'var(--accent-hover)' }}>
                  {activeOrders}
                </div>
                <div className="stat-label">Orders in kitchen now</div>
              </div>
              <div>
                <div className="stat-value">7</div>
                <div className="stat-label">World cuisines crafted fresh</div>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-main">
              <img
                src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=85"
                alt="Global Flavors dining experience"
              />
            </div>
            <div className="hero-floating-card">
              <div className="flex-center" style={{ marginBottom: 6 }}>
                <span className="pulse-dot" style={{ color: 'var(--success)' }} />
                <span className="text-xs" style={{ color: 'var(--success)', fontWeight: 700 }}>
                  REAL-TIME SYNC ACTIVE
                </span>
              </div>
              <h4>Instant Kitchen Updates</h4>
              <p>
                Open the Kitchen tab in a second window to advance orders &amp; see
                live updates here immediately.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Cuisines Strip */}
      <section className="section-tight" style={{ borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', background: 'var(--bg-elevated)' }}>
        <div className="container">
          <div className="flex-between" style={{ flexWrap: 'wrap', marginBottom: 18 }}>
            <h3 style={{ fontSize: 22 }}>Explore Our 7 Global Cuisines</h3>
            <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('explore')}>
              View culinary guide <ArrowRight size={14} />
            </button>
          </div>
          <div className="chip-row">
            {CUISINES.filter((c) => c !== 'All').map((cuisine) => (
              <button
                key={cuisine}
                className="chip"
                onClick={() => onFilterCuisine(cuisine)}
              >
                {cuisine}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Dishes */}
      <section className="section">
        <div className="container">
          <div className="flex-between" style={{ flexWrap: 'wrap', marginBottom: 32 }}>
            <div>
              <div className="eyebrow">Chef&apos;s Highlights</div>
              <h2 className="section-title">Popular Dishes Right Now</h2>
              <p className="section-subtitle">
                Fresh ingredients, authentic recipes, and fast preparation tracked live
                from our kitchen straight to your table or doorstep.
              </p>
            </div>
            <button
              className="btn btn-secondary"
              onClick={() => onNavigate('menu')}
            >
              Browse Full Menu <ArrowRight size={16} />
            </button>
          </div>

          <div className="grid-3">
            {featured.map((dish) => (
              <article className="menu-card" key={dish.id}>
                <div className="menu-card-media">
                  <img src={dish.image} alt={dish.name} loading="lazy" />
                  <span className="menu-tag">{dish.cuisine}</span>
                  <span className="diet-dot">{dish.diet}</span>
                </div>
                <div className="menu-card-body">
                  <div className="menu-card-header">
                    <h3 className="menu-card-title">{dish.name}</h3>
                    <span className="menu-price">{formatPrice(dish.price)}</span>
                  </div>
                  <p className="menu-desc">{dish.description}</p>
                  <div className="menu-meta">
                    <span className="flex-center">
                      <Clock size={13} /> {dish.prepTime}
                    </span>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => onAddToCart(dish)}
                    >
                      + Add to Order
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="section" style={{ background: 'var(--bg-elevated)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container story-grid">
          <div className="story-image">
            <img
              src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80"
              alt="Fine dining table spread at Global Flavors"
              loading="lazy"
            />
          </div>
          <div className="stack-md">
            <div className="eyebrow">Our Story</div>
            <h2 className="section-title">
              Where Every Dish Tells a Story
            </h2>
            <p className="text-muted">
              At Global Flavors, we believe food has the power to bring people
              together. Our journey began with a simple idea: to bring the tastes,
              traditions, and flavors of different parts of the world to one table.
            </p>
            <p className="text-muted">
              From spicy Asian dishes to comforting Italian classics and flavorful
              Indian cuisine, every dish is prepared with fresh ingredients, care, and
              a passion for great food. We take inspiration from cuisines around the
              globe while adding our own special touch.
            </p>
            <p className="text-muted">
              Our restaurant is more than just a place to eat — it is a place to
              discover new flavors, share memorable moments, and enjoy the joy of good
              food with family and friends.
            </p>
            <div className="hero-actions" style={{ marginBottom: 0, marginTop: 8 }}>
              <button
                className="btn btn-primary"
                onClick={() => onNavigate('reservations')}
              >
                Reserve a Table
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => onNavigate('about')}
              >
                Read More About Us
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
