import { useState } from 'react';
import {
  ChefHat,
  ArrowRight,
  UtensilsCrossed,
  Home,
  Check,
  X,
  AlertTriangle,
  CreditCard,
  Mail,
  Inbox,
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
  tickets = [],
  paymentRequests = [],
  onUpdateOrderStatus,
  onUpdateTableStatus,
  onUpdateReservationStatus,
  onUpdateTicketStatus,
  onUpdatePaymentStatus,
  formatPrice,
}) {
  const [tab, setTab] = useState('orders'); // 'orders' | 'tables' | 'payments' | 'inbox'

  const activeOrders = orders.filter(
    (o) => !['completed', 'cancelled'].includes(o.status)
  );
  const completedToday = orders.filter((o) => o.status === 'completed');
  const revenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  const openTickets = tickets.filter((t) => t.status !== 'resolved');
  const urgentTickets = openTickets.filter((t) => t.priority === 'urgent');
  const pendingPayments = paymentRequests.filter((p) => p.status === 'pending');

  const sortedTickets = [...tickets].sort((a, b) => {
    const rank = (t) =>
      t.status === 'resolved'
        ? 3
        : t.priority === 'urgent'
          ? 0
          : t.priority === 'high'
            ? 1
            : 2;
    return rank(a) - rank(b);
  });

  return (
    <div>
      <section className="page-header">
        <div className="container flex-between" style={{ flexWrap: 'wrap' }}>
          <div>
            <div className="eyebrow">
              <ChefHat size={14} /> Kitchen, Orders, Payments &amp; Care Admin
            </div>
            <h1 className="section-title">Live Operations Dashboard</h1>
            <p className="section-subtitle">
              Manage orders, table availability, payment requests, and urgent
              customer escalations{' '}
              {isSupabaseConfigured
                ? 'synced live via Supabase Realtime.'
                : 'across open browser tabs.'}
            </p>
          </div>
          <div className="flex-center" style={{ gap: 12, flexWrap: 'wrap' }}>
            <div className="card" style={{ padding: '12px 16px' }}>
              <div className="text-xs text-dim">Active Orders</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--accent-hover)' }}>
                {activeOrders.length}
              </div>
            </div>
            <div className="card" style={{ padding: '12px 16px' }}>
              <div className="text-xs text-dim">Payment Requests</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--info)' }}>
                {pendingPayments.length}
              </div>
            </div>
            <div
              className="card"
              style={{
                padding: '12px 16px',
                borderColor:
                  urgentTickets.length > 0
                    ? 'rgba(239, 99, 81, 0.55)'
                    : 'var(--border)',
              }}
            >
              <div className="text-xs text-dim">Urgent Alerts</div>
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: urgentTickets.length > 0 ? 'var(--danger)' : 'var(--success)',
                }}
              >
                {urgentTickets.length}
              </div>
            </div>
            <div className="card" style={{ padding: '12px 16px' }}>
              <div className="text-xs text-dim">Live Sales ({completedToday.length} done)</div>
              <div style={{ fontSize: 22, fontWeight: 700 }}>
                {formatPrice(revenue)}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container stack-md">
          {/* Urgent banner shown on all tabs whenever an emergency escalation is open */}
          {urgentTickets.length > 0 && tab !== 'inbox' && (
            <div
              className="card flex-between"
              style={{
                background: 'var(--danger-soft)',
                borderColor: 'rgba(239, 99, 81, 0.5)',
                flexWrap: 'wrap',
              }}
            >
              <div className="flex-center">
                <AlertTriangle size={22} color="var(--danger)" />
                <div>
                  <strong style={{ color: 'var(--danger)' }}>
                    {urgentTickets.length} Urgent / Emergency Request
                    {urgentTickets.length > 1 ? 's' : ''} Waiting!
                  </strong>
                  <div className="text-xs text-muted">
                    Latest: {urgentTickets[0].customerName} — “
                    {urgentTickets[0].message.slice(0, 80)}”
                  </div>
                </div>
              </div>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => setTab('inbox')}
              >
                Open Urgent Inbox <ArrowRight size={14} />
              </button>
            </div>
          )}

          {/* Admin Section Tabs */}
          <div className="chip-row">
            <button
              className={`chip ${tab === 'orders' ? 'active' : ''}`}
              onClick={() => setTab('orders')}
            >
              Orders &amp; Kitchen ({activeOrders.length})
            </button>
            <button
              className={`chip ${tab === 'tables' ? 'active' : ''}`}
              onClick={() => setTab('tables')}
            >
              Tables &amp; Bookings ({reservations.length})
            </button>
            <button
              className={`chip ${tab === 'payments' ? 'active' : ''}`}
              onClick={() => setTab('payments')}
            >
              <CreditCard size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Payment Requests ({pendingPayments.length})
            </button>
            <button
              className={`chip ${tab === 'inbox' ? 'active' : ''}`}
              onClick={() => setTab('inbox')}
              style={
                urgentTickets.length > 0 && tab !== 'inbox'
                  ? { borderColor: 'var(--danger)', color: 'var(--danger)' }
                  : undefined
              }
            >
              <Inbox size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Support &amp; Urgent Inbox ({openTickets.length})
            </button>
          </div>

          {/* TAB 1: ORDERS KANBAN */}
          {tab === 'orders' && (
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
                          <div className="text-xs text-muted flex-center" style={{ flexWrap: 'wrap' }}>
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
                          {order.paymentMethod && order.paymentMethod !== 'pay_later' && (
                            <span
                              className={`badge ${
                                order.paymentStatus === 'paid'
                                  ? 'badge-completed'
                                  : 'badge-reserved'
                              }`}
                              style={{ alignSelf: 'flex-start' }}
                            >
                              {order.paymentMethod.replace('_', ' ')} •{' '}
                              {order.paymentStatus}
                            </span>
                          )}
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
          )}

          {/* TAB 2: TABLES & RESERVATIONS */}
          {tab === 'tables' && (
            <div className="stack-md">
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
                          {res.guestEmail || 'No email'} • {res.partySize} guests
                          {res.phone ? ` • ${res.phone}` : ''}
                        </div>
                        <div className="text-xs text-dim">
                          {res.date} at {res.timeSlot}
                        </div>
                        {res.notes && (
                          <div className="text-xs text-accent">“{res.notes}”</div>
                        )}
                        <div className="flex-center" style={{ marginTop: 4 }}>
                          {res.guestEmail && (
                            <a
                              className="btn btn-secondary btn-sm"
                              href={`mailto:${res.guestEmail}?subject=${encodeURIComponent(
                                `Global Flavors Booking ${res.id}`
                              )}`}
                            >
                              <Mail size={12} /> Email
                            </a>
                          )}
                          {res.status === 'confirmed' && (
                            <>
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
                            </>
                          )}
                          {res.status === 'seated' && (
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() =>
                                onUpdateReservationStatus(res.id, 'completed')
                              }
                            >
                              Complete
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: PAYMENT REQUESTS */}
          {tab === 'payments' && (
            <div className="card stack-md">
              <div>
                <h2 style={{ fontSize: 24 }}>Payment Requests</h2>
                <p className="text-sm text-muted">
                  Verify UPI / online / card payment requests sent at checkout.
                </p>
              </div>
              {paymentRequests.length === 0 ? (
                <div className="empty-state">
                  <p>No online payment requests yet.</p>
                  <p className="text-xs text-dim" style={{ marginTop: 6 }}>
                    Place an order choosing “UPI / Online Payment Request” or “Card
                    Payment Request” to see it appear live here.
                  </p>
                </div>
              ) : (
                <div className="grid-3">
                  {paymentRequests.map((pay) => (
                    <div key={pay.id} className="order-ticket">
                      <div className="flex-between">
                        <strong>{pay.id}</strong>
                        <span
                          className={`badge ${
                            pay.status === 'verified'
                              ? 'badge-completed'
                              : pay.status === 'rejected'
                                ? 'badge-cancelled'
                                : 'badge-reserved'
                          }`}
                        >
                          {pay.status}
                        </span>
                      </div>
                      <div className="text-sm">
                        {pay.customerName} • Order{' '}
                        <strong>{pay.orderId || '—'}</strong>
                      </div>
                      <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--accent-hover)' }}>
                        {pay.currency} {Number(pay.amount).toFixed(2)}
                      </div>
                      <div className="text-xs text-muted">
                        Method: {pay.method.replace('_', ' ')}
                        {pay.customerEmail ? ` • ${pay.customerEmail}` : ''}
                      </div>
                      {pay.referenceNote && (
                        <div className="text-xs text-accent">
                          Ref: “{pay.referenceNote}”
                        </div>
                      )}
                      {pay.status === 'pending' && (
                        <div className="flex-center" style={{ marginTop: 6 }}>
                          <button
                            className="btn btn-success btn-sm"
                            style={{ flex: 1 }}
                            onClick={() => onUpdatePaymentStatus(pay.id, 'verified')}
                          >
                            <Check size={13} /> Verify Paid
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => onUpdatePaymentStatus(pay.id, 'rejected')}
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: SUPPORT, FEEDBACK & URGENT ESCALATIONS INBOX */}
          {tab === 'inbox' && (
            <div className="card stack-md">
              <div>
                <h2 style={{ fontSize: 24 }}>
                  Support, Feedback &amp; Urgent Alerts Inbox
                </h2>
                <p className="text-sm text-muted">
                  Urgent / emergency escalations from the chatbot and contact form are
                  automatically pinned at the top.
                </p>
              </div>
              {sortedTickets.length === 0 ? (
                <p className="text-sm text-muted">No support messages yet.</p>
              ) : (
                <div className="stack-sm">
                  {sortedTickets.map((t) => {
                    const isUrgent = t.priority === 'urgent' && t.status !== 'resolved';
                    return (
                      <div
                        key={t.id}
                        className="order-ticket"
                        style={
                          isUrgent
                            ? {
                                borderColor: 'rgba(239, 99, 81, 0.6)',
                                background: 'rgba(239, 99, 81, 0.08)',
                              }
                            : undefined
                        }
                      >
                        <div className="flex-between" style={{ flexWrap: 'wrap' }}>
                          <div className="flex-center" style={{ flexWrap: 'wrap' }}>
                            <strong>{t.id}</strong>
                            <span
                              className={`badge ${
                                isUrgent
                                  ? 'badge-occupied'
                                  : t.status === 'resolved'
                                    ? 'badge-completed'
                                    : 'badge-reserved'
                              }`}
                            >
                              {isUrgent ? 'URGENT' : t.priority}
                            </span>
                            <span className="chip" style={{ padding: '2px 8px', fontSize: 11 }}>
                              {t.type} • {t.source}
                            </span>
                            {t.alreadyContacted && (
                              <span className="badge badge-occupied">
                                No Prior Reply!
                              </span>
                            )}
                          </div>
                          <span className={`badge badge-${t.status === 'resolved' ? 'completed' : 'placed'}`}>
                            {t.status}
                          </span>
                        </div>

                        <div style={{ fontWeight: 600 }}>
                          {t.subject || `${t.type} from ${t.customerName}`}
                        </div>
                        <p className="text-sm text-muted">{t.message}</p>
                        <div className="text-xs text-dim">
                          {t.customerName}
                          {t.customerEmail ? ` • ${t.customerEmail}` : ''}
                          {t.orderRef ? ` • Order/Ref: ${t.orderRef}` : ''} • Email
                          alert: <strong>{t.emailAlertStatus}</strong>
                        </div>

                        <div className="flex-center" style={{ flexWrap: 'wrap', marginTop: 4 }}>
                          {t.customerEmail && (
                            <a
                              className="btn btn-primary btn-sm"
                              href={`mailto:${t.customerEmail}?subject=${encodeURIComponent(
                                `Re: [${t.id}] Global Flavors Support`
                              )}`}
                            >
                              <Mail size={13} /> Reply by Email
                            </a>
                          )}
                          {t.status === 'open' && (
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => onUpdateTicketStatus(t.id, 'in_progress')}
                            >
                              Mark In Progress
                            </button>
                          )}
                          {t.status !== 'resolved' && (
                            <button
                              className="btn btn-success btn-sm"
                              onClick={() => onUpdateTicketStatus(t.id, 'resolved')}
                            >
                              <Check size={13} /> Mark Resolved
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
