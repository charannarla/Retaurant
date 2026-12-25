import { useState } from 'react';
import {
  Users,
  Calendar,
  Clock,
  UtensilsCrossed,
  CheckCircle2,
  MapPin,
} from 'lucide-react';

const TIME_SLOTS = [
  '12:00',
  '13:00',
  '14:00',
  '18:00',
  '19:00',
  '19:30',
  '20:00',
  '20:30',
  '21:30',
];

export default function ReservationsPage({
  tables,
  reservations,
  onCreateReservation,
  onOrderToTable,
}) {
  const [selectedTableId, setSelectedTableId] = useState(
    tables.find((t) => t.status === 'available')?.id || ''
  );
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [partySize, setPartySize] = useState(2);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [timeSlot, setTimeSlot] = useState('19:30');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [lastBooking, setLastBooking] = useState(null);

  const selectedTable = tables.find((t) => t.id === selectedTableId);
  const availableCount = tables.filter((t) => t.status === 'available').length;
  const reservedCount = tables.filter((t) => t.status === 'reserved').length;
  const occupiedCount = tables.filter((t) => t.status === 'occupied').length;

  const handleBook = async (e) => {
    e.preventDefault();
    setError('');
    if (!selectedTable) {
      setError('Please select an available table on the floor plan.');
      return;
    }
    if (selectedTable.status !== 'available') {
      setError('That table is already reserved or occupied. Please choose a green table.');
      return;
    }
    if (!guestName.trim() || !guestEmail.trim()) {
      setError('Please enter your name and email address for confirmation.');
      return;
    }

    setSubmitting(true);
    try {
      const booking = await onCreateReservation({
        tableId: selectedTable.id,
        tableName: selectedTable.name,
        guestName: guestName.trim(),
        guestEmail: guestEmail.trim(),
        phone: phone.trim(),
        partySize,
        date,
        timeSlot,
        notes: notes.trim(),
      });
      setLastBooking(booking);
      setGuestName('');
      setGuestEmail('');
      setPhone('');
      setNotes('');
      setSelectedTableId('');
    } catch (err) {
      setError(err?.message || 'Could not complete reservation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <div className="eyebrow">Live Table Availability</div>
          <h1 className="section-title">Reserve a Table &amp; Order Ahead</h1>
          <p className="section-subtitle">
            Pick any green available table on our live floor plan. After booking, you
            can jump right into <strong>Order to Table</strong> so your meal is ready
            when you sit down.
          </p>
        </div>
      </section>

      <section className="section-tight">
        <div className="container stack-md">
          {/* Booking confirmation with Order-to-Table handoff */}
          {lastBooking && (
            <div
              className="card"
              style={{
                borderColor: 'rgba(63, 185, 132, 0.45)',
                background: 'rgba(63, 185, 132, 0.08)',
              }}
            >
              <div className="flex-between" style={{ flexWrap: 'wrap', gap: 16 }}>
                <div className="flex-center" style={{ gap: 14 }}>
                  <CheckCircle2 size={30} color="var(--success)" />
                  <div>
                    <h3 style={{ fontSize: 22 }}>
                      {lastBooking.tableName} Reserved for {lastBooking.guestName}!
                    </h3>
                    <p className="text-sm text-muted">
                      Confirmation <strong>{lastBooking.id}</strong> • {lastBooking.date} at{' '}
                      {lastBooking.timeSlot} ({lastBooking.partySize} guests)
                    </p>
                  </div>
                </div>
                <button
                  className="btn btn-primary"
                  onClick={() =>
                    onOrderToTable({
                      id: lastBooking.tableId,
                      name: lastBooking.tableName,
                      guestName: lastBooking.guestName,
                    })
                  }
                >
                  <UtensilsCrossed size={16} /> Order to {lastBooking.tableName}
                </button>
              </div>
            </div>
          )}

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 0.95fr)',
              gap: 24,
              alignItems: 'start',
            }}
            className="reservation-layout"
          >
            {/* Floor Plan */}
            <div className="card stack-md">
              <div className="flex-between" style={{ flexWrap: 'wrap' }}>
                <div>
                  <h2 style={{ fontSize: 24 }}>Interactive Floor Plan</h2>
                  <p className="text-sm text-muted">
                    Updates instantly as guests book or staff seat tables.
                  </p>
                </div>
                <div className="flex-center" style={{ flexWrap: 'wrap', gap: 8 }}>
                  <span className="badge badge-available">
                    {availableCount} Available
                  </span>
                  <span className="badge badge-reserved">
                    {reservedCount} Reserved
                  </span>
                  <span className="badge badge-occupied">
                    {occupiedCount} Occupied
                  </span>
                </div>
              </div>

              <div className="floor-grid">
                {tables.map((table) => {
                  const isSelected = selectedTableId === table.id;
                  const disabled = table.status !== 'available';
                  return (
                    <button
                      key={table.id}
                      type="button"
                      disabled={disabled}
                      className={`table-tile ${table.status} ${isSelected ? 'selected' : ''}`}
                      onClick={() => setSelectedTableId(table.id)}
                    >
                      <div className="flex-between">
                        <strong style={{ fontSize: 16 }}>{table.name}</strong>
                        <span className={`badge badge-${table.status}`}>
                          {table.status}
                        </span>
                      </div>
                      <div className="flex-center text-xs text-muted">
                        <Users size={13} /> {table.seats} seats
                      </div>
                      <div className="flex-center text-xs text-dim">
                        <MapPin size={13} /> {table.zone}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="divider" />

              <div>
                <h3 style={{ fontSize: 18, marginBottom: 10 }}>
                  Already Seated? Order Straight to Your Table
                </h3>
                <div className="chip-row">
                  {tables.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onOrderToTable({ id: t.id, name: t.name })}
                    >
                      <UtensilsCrossed size={13} /> {t.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Booking Form */}
            <form className="card stack-md" onSubmit={handleBook}>
              <div>
                <h2 style={{ fontSize: 24 }}>Complete Your Booking</h2>
                <p className="text-sm text-muted">
                  {selectedTable
                    ? `Selected: ${selectedTable.name} (${selectedTable.seats} seats • ${selectedTable.zone})`
                    : 'Click a green table on the floor plan to select it.'}
                </p>
              </div>

              <div className="field">
                <label>Guest Name</label>
                <input
                  className="input"
                  placeholder="Full name"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                />
              </div>

              <div className="field">
                <label>Email Address (for booking confirmation)</label>
                <input
                  className="input"
                  type="email"
                  placeholder="you@example.com"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                />
              </div>

              <div className="field">
                <label>Phone Number (optional — coming soon)</label>
                <input
                  className="input"
                  placeholder="Optional"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="grid-2" style={{ gap: 12 }}>
                <div className="field">
                  <label>
                    <Calendar size={12} style={{ verticalAlign: 'middle' }} /> Date
                  </label>
                  <input
                    className="input"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>
                    <Clock size={12} style={{ verticalAlign: 'middle' }} /> Time Slot
                  </label>
                  <select
                    className="select"
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field">
                <label>Party Size</label>
                <select
                  className="select"
                  value={partySize}
                  onChange={(e) => setPartySize(Number(e.target.value))}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Guest' : 'Guests'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>Special Requests (optional)</label>
                <textarea
                  className="textarea"
                  placeholder="Allergies, celebration, high chair..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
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

              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting || !selectedTable}
              >
                {submitting ? 'Reserving...' : 'Confirm Table Reservation'}
              </button>
            </form>
          </div>

          {/* Upcoming Reservations */}
          <div className="card">
            <h3 style={{ fontSize: 22, marginBottom: 14 }}>
              Live Upcoming Reservations ({reservations.length})
            </h3>
            {reservations.length === 0 ? (
              <p className="text-muted text-sm">No reservations yet today.</p>
            ) : (
              <div className="grid-3">
                {reservations.slice(0, 6).map((res) => (
                  <div
                    key={res.id}
                    style={{
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border)',
                      borderRadius: 12,
                      padding: 14,
                    }}
                  >
                    <div className="flex-between" style={{ marginBottom: 6 }}>
                      <strong>{res.tableName}</strong>
                      <span className={`badge badge-${res.status}`}>
                        {res.status}
                      </span>
                    </div>
                    <div className="text-sm">{res.guestName}</div>
                    <div className="text-xs text-muted" style={{ marginTop: 4 }}>
                      {res.date} • {res.timeSlot} • {res.partySize} guests
                    </div>
                    <div className="text-xs text-dim" style={{ marginTop: 2 }}>
                      Ref: {res.id}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <style>{`
        @media (max-width: 960px) {
          .reservation-layout {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
