import {
  ChefHat,
  ArrowRight,
  UtensilsCrossed,
  Home,
  Check,
  X,
} from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';

const COLUMNS = [
  { key: 'placed', title: 'New Orders', next: 'confirmed', nextLabel: 'Confirm' },
  { key: 'confirmed', title: 'Confirmed', next: 'preparing', nextLabel: 'Start Cooking' },
  { key: 'preparing', title: 'Preparing', next: 'ready', nextLabel: 'Mark Ready' },
  { key: 'ready', title: 'Ready to Serve', next: 'completed', nextLabel: 'Complete' },
];

export default function KitchenPage({
  orders,
  tables,
  reservations,
  onUpdateOrderStatus,
  onUpdateTableStatus,
  onUpdateReservationStatus,
  formatPrice,
}) {
  const activeOrders = orders.filter(
    (o) => !['completed', 'cancelled'].includes(o.status)
  );
  const completedToday = orders.filter((o) => o.status === 'completed');
  const revenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div>
      <section className="page-header">
        <div className="container flex-between" style={{ flexWrap: 'wrap' }}>
          <div>
            <div className="eyebrow">
              <ChefHat size={14} /> Kitchen &amp; Floor Admin
            </div>
            <h1 className="section-title">Live Operations Dashboard</h1>
            <p className="section-subtitle">
              Advance orders, seat reservations, and update table availability. Every
              action syncs immediately to customer views{' '}
              {isSupabaseConfigured
                ? 'via Supabase Realtime.'
                : 'across open browser tabs!'}
            </p>
          </div>
          <div className="flex-center" style={{ gap: 14, flexWrap: 'wrap' }}>
            <div className="card" style={{ padding: '12px 18px' }}>
              <div className="text-xs text-dim">Active Tickets</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--accent-hover)' }}>
                {activeOrders.length}
              </div>
            </div>
            <div className="card" style={{ padding: '12px 18px' }}>
              <div className="text-xs text-dim">Completed</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--success)' }}>
                {completedToday.length}
              </div>
            </div>
            <div className="card" style={{ padding: '12px 18px' }}>
              <div className="text-xs text-dim">Live Sales</div>
              <div style={{ fontSize: 22, fontWeight: 700 }}>
                {formatPrice(revenue)}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container stack-md">
          {/* Kanban Order Board */}
          <div className="kanban">
            {COLUMNS.map((col) => {
              const colOrders = orders.filter((o) => o.status === col.key);
              return (
                <div className="kanban-col" key={col.key}>
                  <div className="kanban-col-head">
                    <span>{col.title}</span>
                    <span className={`badge badge-${col.key}`}>
                      {colOrders.length}
                    </span>
                  </div>

                  {colOrders.length === 0 ? (
                    <p className="text-xs text-dim" style={{ padding: '12px 0' }}>
                      No orders in this stage.
                    </p>
                  ) : (
                    colOrders.map((order) => (
                      <div className="order-ticket" key={order.id}>
                        <div className="flex-between">
                          <strong style={{ fontSize: 15 }}>{order.id}</strong>
                          <span className="text-xs text-accent">
                            {formatPrice(order.total)}
                          </span>
                        </div>
                        <div className="text-xs text-muted flex-center">
                          {order.orderType === 'table' ? (
                            <>
                              <UtensilsCrossed size={12} /> {order.tableName || 'Table'}
                            </>
                          ) : (
                            <>
                              <Home size={12} /> Home Delivery
                            </>
                          )}
                          <span>• {order.customerName}</span>
                        </div>
                        <div className="stack-sm" style={{ gap: 4 }}>
                          {order.items.map((item) => (
                            <div key={item.id} className="text-sm">
                              <strong>{item.qty}×</strong> {item.name}
                            </div>
                          ))}
                        </div>
                        {order.notes && (
                          <div
                            className="text-xs"
                            style={{
                              background: 'var(--bg-elevated)',
                              padding: '6px 8px',
                              borderRadius: 6,
                              color: 'var(--accent-hover)',
                            }}
                          >
                            “{order.notes}”
                          </div>
                        )}
                        <div className="flex-between" style={{ gap: 6, marginTop: 4 }}>
                          <button
                            className="btn btn-primary btn-sm"
                            style={{ flex: 1 }}
                            onClick={() => onUpdateOrderStatus(order.id, col.next)}
                          >
                            {col.nextLabel} <ArrowRight size={13} />
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => onUpdateOrderStatus(order.id, 'cancelled')}
                            title="Cancel order"
                          >
                            <X size={13} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              );
            })}
          </div>

          {/* Live Table Status Controls */}
          <div className="card stack-md">
            <div>
              <h2 style={{ fontSize: 24 }}>Live Table Controls</h2>
              <p className="text-sm text-muted">
                Tap a status button to instantly update availability on the guest
                floor plan.
              </p>
            </div>
            <div className="floor-grid">
              {tables.map((table) => (
                <div
                  key={table.id}
                  className={`table-tile ${table.status}`}
                  style={{ cursor: 'default' }}
                >
                  <div className="flex-between">
                    <strong>{table.name}</strong>
                    <span className={`badge badge-${table.status}`}>
                      {table.status}
                    </span>
                  </div>
                  <div className="text-xs text-muted">
                    {table.seats} seats • {table.zone}
                  </div>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 4 }}>
                    {['available', 'reserved', 'occupied'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        className={`btn btn-sm ${
                          table.status === st ? 'btn-primary' : 'btn-secondary'
                        }`}
                        style={{ padding: '4px 8px', fontSize: 11 }}
                        onClick={() => onUpdateTableStatus(table.id, st)}
                      >
                        {st[0].toUpperCase() + st.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Reservations Queue */}
          <div className="card stack-md">
            <h2 style={{ fontSize: 24 }}>Reservations Queue</h2>
            {reservations.length === 0 ? (
              <p className="text-sm text-muted">No reservations yet.</p>
            ) : (
              <div className="grid-3">
                {reservations.map((res) => (
                  <div key={res.id} className="order-ticket">
                    <div className="flex-between">
                      <strong>{res.tableName}</strong>
                      <span className={`badge badge-${res.status}`}>
                        {res.status}
                      </span>
                    </div>
                    <div className="text-sm">{res.guestName}</div>
                    <div className="text-xs text-muted">
                      {res.phone} • {res.partySize} guests
                    </div>
                    <div className="text-xs text-dim">
                      {res.date} at {res.timeSlot}
                    </div>
                    {res.notes && (
                      <div className="text-xs text-accent">“{res.notes}”</div>
                    )}
                    {res.status === 'confirmed' && (
                      <div className="flex-center" style={{ marginTop: 4 }}>
                        <button
                          className="btn btn-success btn-sm"
                          style={{ flex: 1 }}
                          onClick={() => onUpdateReservationStatus(res.id, 'seated')}
                        >
                          <Check size={13} /> Seat
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() =>
                            onUpdateReservationStatus(res.id, 'cancelled')
                          }
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                    {res.status === 'seated' && (
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() =>
                          onUpdateReservationStatus(res.id, 'completed')
                        }
                      >
                        Free Table &amp; Complete
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
