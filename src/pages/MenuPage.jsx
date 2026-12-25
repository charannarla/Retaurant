import { useState, useMemo } from 'react';
import { Search, Clock, Plus } from 'lucide-react';
import { MENU_ITEMS, CUISINES, MEAL_TIMES } from '../data/menuData';

export default function MenuPage({
  initialCuisine = 'All',
  onAddToCart,
  selectedTableForOrder,
  formatPrice,
}) {
  const [cuisine, setCuisine] = useState(initialCuisine);
  const [meal, setMeal] = useState('All Day');
  const [diet, setDiet] = useState('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      if (cuisine !== 'All' && item.cuisine !== cuisine) return false;
      if (meal !== 'All Day' && item.meal !== meal) return false;
      if (diet !== 'All' && item.diet !== diet) return false;
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.cuisine.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [cuisine, meal, diet, query]);

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <div className="eyebrow">Global Menu</div>
          <h1 className="section-title">Crafted From Around the World</h1>
          <p className="section-subtitle">
            {selectedTableForOrder
              ? `Ordering directly to ${selectedTableForOrder.name}. Add any dishes below and open your cart to send them straight to the kitchen.`
              : 'Browse breakfasts, lunches, evening snacks, and signature dinners across 7 cuisines. Add items to order to your table or home.'}
          </p>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <div className="menu-toolbar">
            <div className="search-wrap">
              <Search size={17} />
              <input
                className="input"
                placeholder="Search dishes, ingredients, or cuisine..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div className="flex-center" style={{ flexWrap: 'wrap' }}>
              <select
                className="select"
                style={{ width: 'auto' }}
                value={meal}
                onChange={(e) => setMeal(e.target.value)}
              >
                {MEAL_TIMES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>

              <select
                className="select"
                style={{ width: 'auto' }}
                value={diet}
                onChange={(e) => setDiet(e.target.value)}
              >
                <option value="All">All Dietary</option>
                <option value="Veg">Vegetarian</option>
                <option value="Non-Veg">Non-Vegetarian</option>
              </select>
            </div>
          </div>

          <div className="chip-row" style={{ marginBottom: 28 }}>
            {CUISINES.map((c) => (
              <button
                key={c}
                className={`chip ${cuisine === c ? 'active' : ''}`}
                onClick={() => setCuisine(c)}
              >
                {c}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="card empty-state">
              <h3>No dishes match those filters</h3>
              <p className="text-sm text-muted" style={{ marginTop: 6 }}>
                Try clearing your search or picking another cuisine.
              </p>
              <button
                className="btn btn-secondary btn-sm"
                style={{ marginTop: 14 }}
                onClick={() => {
                  setCuisine('All');
                  setMeal('All Day');
                  setDiet('All');
                  setQuery('');
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid-3">
              {filtered.map((dish) => (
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
                        <Clock size={13} /> {dish.prepTime} • {dish.meal}
                      </span>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => onAddToCart(dish)}
                      >
                        <Plus size={14} /> Add
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
