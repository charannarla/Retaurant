import { supabase, isSupabaseConfigured } from './supabase';
import {
  INITIAL_TABLES,
  INITIAL_ORDERS,
  INITIAL_RESERVATIONS,
  INITIAL_TICKETS,
  INITIAL_PAYMENT_REQUESTS,
} from '../data/initialData';

const STORAGE_KEY = 'global_flavors_live_state_v2';
const CHANNEL_NAME = 'global-flavors-live-sync';

function emptySeed() {
  return {
    tables: INITIAL_TABLES,
    orders: INITIAL_ORDERS,
    reservations: INITIAL_RESERVATIONS,
    tickets: INITIAL_TICKETS,
    paymentRequests: INITIAL_PAYMENT_REQUESTS,
  };
}

function readLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...emptySeed(), ...parsed };
    }
  } catch {
    // ignore storage read errors
  }
  const seed = emptySeed();
  writeLocalState(seed);
  return seed;
}

function writeLocalState(nextState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // ignore storage write errors
  }
}

function mapOrderFromDb(row) {
  return {
    id: row.id,
    customerName: row.customer_name,
    customerEmail: row.customer_email || '',
    orderType: row.order_type,
    tableId: row.table_id,
    tableName: row.table_name,
    address: row.address || '',
    items: Array.isArray(row.items) ? row.items : [],
    total: Number(row.total),
    paymentMethod: row.payment_method || 'pay_later',
    paymentStatus: row.payment_status || 'pending',
    status: row.status,
    notes: row.notes || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapReservationFromDb(row) {
  return {
    id: row.id,
    tableId: row.table_id,
    tableName: row.table_name,
    guestName: row.guest_name,
    guestEmail: row.guest_email || '',
    phone: row.phone || '',
    partySize: row.party_size,
    date: row.reservation_date,
    timeSlot: row.time_slot,
    notes: row.notes || '',
    status: row.status,
    createdAt: row.created_at,
  };
}

function mapTableFromDb(row) {
  return {
    id: row.id,
    name: row.name,
    seats: row.seats,
    zone: row.zone,
    status: row.status,
  };
}

function mapTicketFromDb(row) {
  return {
    id: row.id,
    type: row.type,
    priority: row.priority,
    source: row.source,
    customerName: row.customer_name,
    customerEmail: row.customer_email || '',
    customerPhone: row.customer_phone || '',
    orderRef: row.order_ref || '',
    subject: row.subject || '',
    message: row.message,
    alreadyContacted: Boolean(row.already_contacted),
    status: row.status,
    emailAlertStatus: row.email_alert_status || 'queued',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapPaymentFromDb(row) {
  return {
    id: row.id,
    orderId: row.order_id,
    customerName: row.customer_name,
    customerEmail: row.customer_email || '',
    amount: Number(row.amount),
    currency: row.currency || 'USD',
    method: row.method,
    referenceNote: row.reference_note || '',
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// Fire-and-forget email alert via Supabase Edge Function `send-alert`.
// If the Edge Function or Resend key isn't deployed yet, requests still save cleanly in DB & Admin Inbox.
export async function dispatchEmailAlert(eventType, payload) {
  if (!isSupabaseConfigured || !supabase) return { sent: false };
  try {
    const { data, error } = await supabase.functions.invoke('send-alert', {
      body: { eventType, payload },
    });
    if (error) return { sent: false };
    return data || { sent: true };
  } catch {
    return { sent: false };
  }
}

export async function loadInitialState() {
  if (!isSupabaseConfigured || !supabase) {
    return readLocalState();
  }

  const [tablesRes, ordersRes, reservationsRes, ticketsRes, paymentsRes] =
    await Promise.all([
      supabase.from('restaurant_tables').select('*').order('id'),
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase
        .from('reservations')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('support_tickets')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('payment_requests')
        .select('*')
        .order('created_at', { ascending: false }),
    ]);

  if (tablesRes.error || ordersRes.error || reservationsRes.error) {
    console.warn('Supabase fallback to local demo mode:', {
      tablesError: tablesRes.error,
      ordersError: ordersRes.error,
      reservationsError: reservationsRes.error,
    });
    return readLocalState();
  }

  return {
    tables: (tablesRes.data || []).map(mapTableFromDb),
    orders: (ordersRes.data || []).map(mapOrderFromDb),
    reservations: (reservationsRes.data || []).map(mapReservationFromDb),
    tickets: ticketsRes.error
      ? INITIAL_TICKETS
      : (ticketsRes.data || []).map(mapTicketFromDb),
    paymentRequests: paymentsRes.error
      ? []
      : (paymentsRes.data || []).map(mapPaymentFromDb),
  };
}

export function subscribeToStateChanges(onSync) {
  if (isSupabaseConfigured && supabase) {
    const refresh = async () => onSync(await loadInitialState());
    const channel = supabase
      .channel('global-flavors-db-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'restaurant_tables' },
        refresh
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        refresh
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reservations' },
        refresh
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'support_tickets' },
        refresh
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'payment_requests' },
        refresh
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }

  let bc = null;
  if (typeof BroadcastChannel !== 'undefined') {
    bc = new BroadcastChannel(CHANNEL_NAME);
    bc.onmessage = (event) => {
      if (event.data?.type === 'SYNC' && event.data.payload) {
        onSync(event.data.payload);
      }
    };
  }

  const handleStorage = (event) => {
    if (event.key === STORAGE_KEY && event.newValue) {
      try {
        onSync(JSON.parse(event.newValue));
      } catch {
        // ignore invalid json
      }
    }
  };
  window.addEventListener('storage', handleStorage);

  return () => {
    if (bc) bc.close();
    window.removeEventListener('storage', handleStorage);
  };
}

function broadcastLocal(nextState) {
  writeLocalState(nextState);
  if (typeof BroadcastChannel !== 'undefined') {
    const bc = new BroadcastChannel(CHANNEL_NAME);
    bc.postMessage({ type: 'SYNC', payload: nextState });
    bc.close();
  }
}

export async function createOrder(currentState, orderInput) {
  const nowIso = new Date().toISOString();
  const paymentMethod = orderInput.paymentMethod || 'pay_later';
  const newOrder = {
    id: `GF-${Math.floor(1100 + Math.random() * 8800)}`,
    customerName: orderInput.customerName.trim(),
    customerEmail: (orderInput.customerEmail || '').trim(),
    orderType: orderInput.orderType,
    tableId: orderInput.tableId || null,
    tableName: orderInput.tableName || null,
    address: orderInput.address || '',
    items: orderInput.items,
    total: Number(orderInput.total.toFixed(2)),
    paymentMethod,
    paymentStatus: 'pending',
    status: 'placed',
    notes: orderInput.notes || '',
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const shouldCreatePaymentRequest = paymentMethod !== 'pay_later';
  const newPayment = shouldCreatePaymentRequest
    ? {
        id: `PAY-${Math.floor(4100 + Math.random() * 5800)}`,
        orderId: newOrder.id,
        customerName: newOrder.customerName,
        customerEmail: newOrder.customerEmail,
        amount: Number((orderInput.displayTotal ?? newOrder.total).toFixed(2)),
        currency: orderInput.currency || 'USD',
        method: paymentMethod,
        referenceNote: (orderInput.paymentNote || '').trim(),
        status: 'pending',
        createdAt: nowIso,
        updatedAt: nowIso,
      }
    : null;

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('orders').insert({
      id: newOrder.id,
      customer_name: newOrder.customerName,
      customer_email: newOrder.customerEmail,
      order_type: newOrder.orderType,
      table_id: newOrder.tableId,
      table_name: newOrder.tableName,
      address: newOrder.address,
      items: newOrder.items,
      total: newOrder.total,
      payment_method: newOrder.paymentMethod,
      payment_status: newOrder.paymentStatus,
      status: newOrder.status,
      notes: newOrder.notes,
      created_at: newOrder.createdAt,
      updated_at: newOrder.updatedAt,
    });
    if (error) throw error;

    if (newPayment) {
      await supabase.from('payment_requests').insert({
        id: newPayment.id,
        order_id: newPayment.orderId,
        customer_name: newPayment.customerName,
        customer_email: newPayment.customerEmail,
        amount: newPayment.amount,
        currency: newPayment.currency,
        method: newPayment.method,
        reference_note: newPayment.referenceNote,
        status: newPayment.status,
        created_at: newPayment.createdAt,
        updated_at: newPayment.updatedAt,
      });
    }

    if (newOrder.tableId) {
      await supabase
        .from('restaurant_tables')
        .update({ status: 'occupied', updated_at: nowIso })
        .eq('id', newOrder.tableId);
    }

    dispatchEmailAlert(
      newPayment ? 'order_and_payment_request' : 'new_order',
      { order: newOrder, paymentRequest: newPayment }
    );
    return { order: newOrder, paymentRequest: newPayment, nextState: await loadInitialState() };
  }

  const nextState = {
    ...currentState,
    orders: [newOrder, ...currentState.orders],
    paymentRequests: newPayment
      ? [newPayment, ...(currentState.paymentRequests || [])]
      : currentState.paymentRequests || [],
    tables: newOrder.tableId
      ? currentState.tables.map((t) =>
          t.id === newOrder.tableId ? { ...t, status: 'occupied' } : t
        )
      : currentState.tables,
  };
  broadcastLocal(nextState);
  return { order: newOrder, paymentRequest: newPayment, nextState };
}

export async function updateOrderStatus(currentState, orderId, status) {
  const updatedAt = new Date().toISOString();
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('orders')
      .update({ status, updated_at: updatedAt })
      .eq('id', orderId);
    if (error) throw error;
    return loadInitialState();
  }

  const nextState = {
    ...currentState,
    orders: currentState.orders.map((o) =>
      o.id === orderId ? { ...o, status, updatedAt } : o
    ),
  };
  broadcastLocal(nextState);
  return nextState;
}

export async function createReservation(currentState, input) {
  const newRes = {
    id: `RES-${Math.floor(2100 + Math.random() * 7800)}`,
    tableId: input.tableId,
    tableName: input.tableName,
    guestName: input.guestName.trim(),
    guestEmail: (input.guestEmail || '').trim(),
    phone: (input.phone || '').trim(),
    partySize: Number(input.partySize),
    date: input.date,
    timeSlot: input.timeSlot,
    notes: input.notes || '',
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('reservations').insert({
      id: newRes.id,
      table_id: newRes.tableId,
      table_name: newRes.tableName,
      guest_name: newRes.guestName,
      guest_email: newRes.guestEmail,
      phone: newRes.phone,
      party_size: newRes.partySize,
      reservation_date: newRes.date,
      time_slot: newRes.timeSlot,
      notes: newRes.notes,
      status: newRes.status,
      created_at: newRes.createdAt,
    });
    if (error) throw error;
    await supabase
      .from('restaurant_tables')
      .update({ status: 'reserved', updated_at: new Date().toISOString() })
      .eq('id', newRes.tableId);
    dispatchEmailAlert('new_reservation', { reservation: newRes });
    return { reservation: newRes, nextState: await loadInitialState() };
  }

  const nextState = {
    ...currentState,
    reservations: [newRes, ...currentState.reservations],
    tables: currentState.tables.map((t) =>
      t.id === newRes.tableId ? { ...t, status: 'reserved' } : t
    ),
  };
  broadcastLocal(nextState);
  return { reservation: newRes, nextState };
}

export async function updateTableStatus(currentState, tableId, status) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('restaurant_tables')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', tableId);
    if (error) throw error;
    return loadInitialState();
  }

  const nextState = {
    ...currentState,
    tables: currentState.tables.map((t) =>
      t.id === tableId ? { ...t, status } : t
    ),
  };
  broadcastLocal(nextState);
  return nextState;
}

export async function updateReservationStatus(currentState, reservationId, status) {
  const target = currentState.reservations.find((r) => r.id === reservationId);
  const nextTableStatus =
    status === 'seated'
      ? 'occupied'
      : status === 'cancelled' || status === 'completed'
        ? 'available'
        : null;

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('reservations')
      .update({ status })
      .eq('id', reservationId);
    if (error) throw error;
    if (target?.tableId && nextTableStatus) {
      await supabase
        .from('restaurant_tables')
        .update({ status: nextTableStatus, updated_at: new Date().toISOString() })
        .eq('id', target.tableId);
    }
    return loadInitialState();
  }

  const nextState = {
    ...currentState,
    reservations: currentState.reservations.map((r) =>
      r.id === reservationId ? { ...r, status } : r
    ),
    tables:
      target?.tableId && nextTableStatus
        ? currentState.tables.map((t) =>
            t.id === target.tableId ? { ...t, status: nextTableStatus } : t
          )
        : currentState.tables,
  };
  broadcastLocal(nextState);
  return nextState;
}

// Support tickets: queries, feedback, complaints, and urgent/emergency escalations
export async function createSupportTicket(currentState, input) {
  const nowIso = new Date().toISOString();
  const isUrgent =
    input.type === 'emergency' ||
    input.priority === 'urgent' ||
    Boolean(input.alreadyContacted);

  const newTicket = {
    id: `${isUrgent ? 'URG' : 'TKT'}-${Math.floor(3100 + Math.random() * 6800)}`,
    type: isUrgent ? 'emergency' : input.type || 'query',
    priority: isUrgent ? 'urgent' : input.priority || 'normal',
    source: input.source || 'contact',
    customerName: (input.customerName || 'Guest').trim(),
    customerEmail: (input.customerEmail || '').trim(),
    customerPhone: (input.customerPhone || '').trim(),
    orderRef: (input.orderRef || '').trim(),
    subject: (input.subject || '').trim(),
    message: input.message.trim(),
    alreadyContacted: Boolean(input.alreadyContacted),
    status: 'open',
    emailAlertStatus: 'queued',
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('support_tickets').insert({
      id: newTicket.id,
      type: newTicket.type,
      priority: newTicket.priority,
      source: newTicket.source,
      customer_name: newTicket.customerName,
      customer_email: newTicket.customerEmail,
      customer_phone: newTicket.customerPhone,
      order_ref: newTicket.orderRef,
      subject: newTicket.subject,
      message: newTicket.message,
      already_contacted: newTicket.alreadyContacted,
      status: newTicket.status,
      email_alert_status: newTicket.emailAlertStatus,
      created_at: newTicket.createdAt,
      updated_at: newTicket.updatedAt,
    });
    if (error) throw error;

    const alertResult = await dispatchEmailAlert(
      newTicket.priority === 'urgent' ? 'urgent_escalation' : 'support_ticket',
      { ticket: newTicket }
    );
    if (alertResult?.sent) {
      await supabase
        .from('support_tickets')
        .update({ email_alert_status: 'sent' })
        .eq('id', newTicket.id);
    }

    return { ticket: newTicket, nextState: await loadInitialState() };
  }

  const nextState = {
    ...currentState,
    tickets: [newTicket, ...(currentState.tickets || [])],
  };
  broadcastLocal(nextState);
  return { ticket: newTicket, nextState };
}

export async function updateTicketStatus(currentState, ticketId, status) {
  const updatedAt = new Date().toISOString();
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('support_tickets')
      .update({ status, updated_at: updatedAt })
      .eq('id', ticketId);
    if (error) throw error;
    return loadInitialState();
  }

  const nextState = {
    ...currentState,
    tickets: (currentState.tickets || []).map((t) =>
      t.id === ticketId ? { ...t, status, updatedAt } : t
    ),
  };
  broadcastLocal(nextState);
  return nextState;
}

export async function updatePaymentRequestStatus(currentState, paymentId, status) {
  const updatedAt = new Date().toISOString();
  const target = (currentState.paymentRequests || []).find((p) => p.id === paymentId);
  const nextOrderPaymentStatus =
    status === 'verified' ? 'paid' : status === 'rejected' ? 'rejected' : 'pending';

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('payment_requests')
      .update({ status, updated_at: updatedAt })
      .eq('id', paymentId);
    if (error) throw error;
    if (target?.orderId) {
      await supabase
        .from('orders')
        .update({ payment_status: nextOrderPaymentStatus, updated_at: updatedAt })
        .eq('id', target.orderId);
    }
    return loadInitialState();
  }

  const nextState = {
    ...currentState,
    paymentRequests: (currentState.paymentRequests || []).map((p) =>
      p.id === paymentId ? { ...p, status, updatedAt } : p
    ),
    orders: target?.orderId
      ? currentState.orders.map((o) =>
          o.id === target.orderId
            ? { ...o, paymentStatus: nextOrderPaymentStatus, updatedAt }
            : o
        )
      : currentState.orders,
  };
  broadcastLocal(nextState);
  return nextState;
}
