import { UtensilsCrossed, Home, ChefHat, Check } from 'lucide-react';
import { ORDER_STATUS_STEPS } from '../data/menuData';

function formatTime(iso) {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export default function OrdersPage({ orders, onNavigate, formatPrice }) {
  return (
    <div>
      <section className="page-header">
        <div className="container flex-between" style={{ flexWrap: 'wrap' }}>
          <div>
            <div className="eyebrow">Real-Time Tracking</div>
            <h1 className="section-title">Live Order Status</h1>
            <p className="section-subtitle">
              Watch every order move live from Placed → Confirmed → Preparing → Ready
              → Served. Try updating status in the Kitchen Board to see it change
              instantly!
            </p>
          </div>
          <button
            className="btn btn-secondary"
            onClick={() => onNavigate('kitchen')}
          >
            <ChefHat size={16} /> Open Kitchen Board
          </button>
        </div>
      </section>

      <section className="section-tight">
        <div className="container stack-md">
          {orders.length === 0 ? (
            <div className="card empty-state">
              <h3>No live orders yet</h3>
              <p className="text-sm text-muted" style={{ marginTop: 6 }}>
                Head to the menu to place your first table or home order.
              </p>
              <button
                className="btn btn-primary"
                style={{ marginTop: 16 }}
                onClick={() => onNavigate('menu')}
              >
                Explore Menu
              </button>
            </div>
          ) : (
            orders.map((order) => {
              const currentIndex = ORDER_STATUS_STEPS.findIndex(
                (s) => s.key === order.status
              );
              const isCancelled = order.status === 'cancelled';

              return (
                <div className="card" key={order.id}>
                  <div className="flex-between" style={{ flexWrap: 'wrap', gap: 12 }}>
                    <div>
                      <div className="flex-center" style={{ flexWrap: 'wrap' }}>
                        <h3 style={{ fontSize: 22 }}>{order.id}</h3>
                        <span className={`badge badge-${order.status}`}>
                          {order.status}
                        </span>
                        <span className="chip" style={{ padding: '3px 10px', fontSize: 11 }}>
                          {order.orderType === 'table' ? (
                            <>
                              <UtensilsCrossed size={11} /> {order.tableName || 'Dine-In'}
                            </>
                          ) : (
                            <>
                              <Home size={11} /> Home Delivery
                            </>
                          )}
                        </span>
                      </div>
                      <p className="text-sm text-muted" style={{ marginTop: 6 }}>
                        {order.customerName}
                        {order.orderType === 'home' && order.address
                          ? ` • ${order.address}`
                          : ''}{' '}
                        • Placed at {formatTime(order.createdAt)}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div className="text-xs text-dim">Order Total</div>
                      <div
                        style={{
                          fontSize: 22,
                          fontWeight: 700,
                          color: 'var(--accent-hover)',
                        }}
                      >
                        {formatPrice(order.total)}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 8,
                      marginTop: 14,
                    }}
                  >
                    {order.items.map((item) => (
                      <span
                        key={item.id}
                        style={{
                          background: 'var(--bg-elevated)',
                          border: '1px solid var(--border)',
                          borderRadius: 8,
                          padding: '5px 10px',
                          fontSize: 13,
                        }}
                      >
                        <strong>{item.qty}×</strong> {item.name}
                      </span>
                    ))}
                  </div>

                  {order.notes && (
                    <p
                      className="text-xs text-muted"
                      style={{ marginTop: 10, fontStyle: 'italic' }}
                    >
                      Note: “{order.notes}”
                    </p>
                  )}

                  {!isCancelled && (
                    <div className="stepper">
                      {ORDER_STATUS_STEPS.map((step, idx) => {
                        const done = idx < currentIndex || order.status === 'completed';
                        const current = idx === currentIndex && order.status !== 'completed';
                        return (
                          <div
                            key={step.key}
                            className={`step-item ${done ? 'done' : ''} ${current ? 'current' : ''}`}
                          >
                            <div className="step-circle">
                              {done ? <Check size={14} /> : idx + 1}
                            </div>
                            <span className="step-label">
                              {step.key === 'completed' && order.orderType === 'home'
                                ? 'Delivered'
                                : step.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
