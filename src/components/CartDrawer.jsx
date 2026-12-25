import { useState, useEffect } from 'react';
import { X, Trash2, UtensilsCrossed, Home, ArrowRight, CreditCard } from 'lucide-react';
import { getCountryConfig } from '../lib/currency';

export default function CartDrawer({
  open,
  onClose,
  cart,
  tables,
  selectedTableForOrder,
  onUpdateQty,
  onRemove,
  onPlaceOrder,
  formatPrice,
  countryCode,
}) {
  const [orderType, setOrderType] = useState(
    selectedTableForOrder ? 'table' : 'home'
  );
  const [tableId, setTableId] = useState(selectedTableForOrder?.id || '');
  const [customerName, setCustomerName] = useState(
    selectedTableForOrder?.guestName || ''
  );
  const [customerEmail, setCustomerEmail] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('pay_later');
  const [paymentNote, setPaymentNote] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (selectedTableForOrder) {
      setOrderType('table');
      setTableId(selectedTableForOrder.id);
      if (selectedTableForOrder.guestName) {
        setCustomerName(selectedTableForOrder.guestName);
      }
    }
  }, [selectedTableForOrder]);

  if (!open) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee = orderType === 'home' && cart.length > 0 ? 3.5 : 0;
  const total = subtotal + deliveryFee;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (cart.length === 0) {
      setError('Add at least one dish before placing an order.');
      return;
    }
    if (!customerName.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (orderType === 'table' && !tableId) {
      setError('Please select a table for table-side ordering.');
      return;
    }
    if (orderType === 'home' && !address.trim()) {
      setError('Please enter your delivery address.');
      return;
    }

    const chosenTable = tables.find((t) => t.id === tableId);
    const currencyCfg = getCountryConfig(countryCode);
    setSubmitting(true);
    try {
      await onPlaceOrder({
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        orderType,
        tableId: orderType === 'table' ? tableId : null,
        tableName: orderType === 'table' ? chosenTable?.name || tableId : null,
        address: orderType === 'home' ? address.trim() : '',
        items: cart.map((i) => ({
          id: i.id,
          name: i.name,
          price: i.price,
          qty: i.qty,
        })),
        total,
        displayTotal: total * currencyCfg.rate,
        currency: currencyCfg.currency,
        paymentMethod,
        paymentNote: paymentNote.trim(),
        notes: notes.trim(),
      });
      setNotes('');
      setPaymentNote('');
      setPaymentMethod('pay_later');
      setError('');
    } catch (err) {
      setError(err?.message || 'Could not place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h3 style={{ fontSize: 22 }}>Your Order</h3>
            <p className="text-xs text-muted">
              {cart.reduce((s, i) => s + i.qty, 0)} item(s) • Sent live to the kitchen
            </p>
          </div>
          <button
            className="btn btn-ghost"
            onClick={onClose}
            aria-label="Close cart"
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}
        >
          <div className="drawer-body">
            {/* Order type toggle matching order.html: Order to Table vs Order to Home */}
            <div className="segmented">
              <button
                type="button"
                className={orderType === 'table' ? 'active' : ''}
                onClick={() => setOrderType('table')}
              >
                <UtensilsCrossed size={14} /> Order to Table
              </button>
              <button
                type="button"
                className={orderType === 'home' ? 'active' : ''}
                onClick={() => setOrderType('home')}
              >
                <Home size={14} /> Order to Home
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="empty-state">
                <p>Your cart is empty.</p>
                <p className="text-sm text-dim" style={{ marginTop: 6 }}>
                  Explore our 7 global cuisines and add dishes to order live.
                </p>
              </div>
            ) : (
              <div className="stack-sm">
                {cart.map((item) => (
                  <div className="cart-item" key={item.id}>
                    <img src={item.image} alt={item.name} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontWeight: 600,
                          fontSize: 14,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {item.name}
                      </div>
                      <div className="text-xs text-accent">
                        {formatPrice(item.price * item.qty)}
                      </div>
                    </div>
                    <div className="qty-control">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, item.qty - 1)}
                      >
                        −
                      </button>
                      <span className="text-sm">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, item.qty + 1)}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{ padding: 6 }}
                      onClick={() => onRemove(item.id)}
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="divider" />

            <div className="stack-sm">
              <div className="field">
                <label>Your Name</label>
                <input
                  className="input"
                  placeholder="e.g. Priya Nair"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>

              {orderType === 'table' ? (
                <div className="field">
                  <label>Select Table</label>
                  <select
                    className="select"
                    value={tableId}
                    onChange={(e) => setTableId(e.target.value)}
                  >
                    <option value="">Choose a table...</option>
                    {tables.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.seats} seats • {t.zone}) — {t.status}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="field">
                  <label>Delivery Address</label>
                  <input
                    className="input"
                    placeholder="Street, apartment, landmark"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
              )}

              <div className="field">
                <label>Your Email (optional — for updates &amp; payment link)</label>
                <input
                  className="input"
                  type="email"
                  placeholder="you@example.com"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                />
              </div>

              <div className="field">
                <label>
                  <CreditCard size={12} style={{ verticalAlign: 'middle' }} /> Payment Method
                </label>
                <select
                  className="select"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="pay_later">
                    Pay at Table / Cash on Delivery
                  </option>
                  <option value="upi_request">
                    UPI / Online Payment Request (send to owner)
                  </option>
                  <option value="card_request">
                    Card Payment Request (send to owner)
                  </option>
                </select>
              </div>

              {paymentMethod !== 'pay_later' && (
                <div className="field">
                  <label>Payment Reference / Request Note (optional)</label>
                  <input
                    className="input"
                    placeholder="e.g. Please email payment link / UPI ref #"
                    value={paymentNote}
                    onChange={(e) => setPaymentNote(e.target.value)}
                  />
                </div>
              )}

              <div className="field">
                <label>Kitchen Notes (optional)</label>
                <input
                  className="input"
                  placeholder="Spice level, allergies, extra sauce..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div
                style={{
                  background: 'var(--danger-soft)',
                  color: 'var(--danger)',
                  padding: '10px 12px',
                  borderRadius: 10,
                  fontSize: 13,
                }}
              >
                {error}
              </div>
            )}
          </div>

          <div className="drawer-footer">
            <div className="flex-between text-sm text-muted" style={{ marginBottom: 6 }}>
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            {orderType === 'home' && (
              <div
                className="flex-between text-sm text-muted"
                style={{ marginBottom: 8 }}
              >
                <span>Delivery Fee</span>
                <span>{formatPrice(deliveryFee)}</span>
              </div>
            )}
            <div
              className="flex-between"
              style={{ fontSize: 18, fontWeight: 700, marginBottom: 14 }}
            >
              <span>Total</span>
              <span className="text-accent">{formatPrice(total)}</span>
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={submitting || cart.length === 0}
            >
              {submitting ? 'Sending to Kitchen...' : 'Place Live Order'}
              <ArrowRight size={16} />
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
