import { supabase, isSupabaseConfigured } from './supabase';
import {
  INITIAL_TABLES,
  INITIAL_ORDERS,
  INITIAL_RESERVATIONS,
} from '../data/initialData';

const STORAGE_KEY = 'global_flavors_live_state_v1';
const CHANNEL_NAME = 'global-flavors-live-sync';

function readLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // ignore storage read errors
  }
  const seed = {
    tables: INITIAL_TABLES,
    orders: INITIAL_ORDERS,
    reservations: INITIAL_RESERVATIONS,
  };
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
    orderType: row.order_type,
    tableId: row.table_id,
    tableName: row.table_name,
    address: row.address || '',
    items: Array.isArray(row.items) ? row.items : [],
    total: Number(row.total),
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
    phone: row.phone,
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

export async function loadInitialState() {
  if (!isSupabaseConfigured || !supabase) {
    return readLocalState();
  }

  const [tablesRes, ordersRes, reservationsRes] = await Promise.all([
    supabase.from('restaurant_tables').select('*').order('id'),
    supabase.from('orders').select('*').order('created_at', { ascending: false }),
    supabase.from('reservations').select('*').order('created_at', { ascending: false }),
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
  };
}

export function subscribeToStateChanges(onSync) {
  if (isSupabaseConfigured && supabase) {
    const channel = supabase
      .channel('global-flavors-db-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'restaurant_tables' },
        async () => onSync(await loadInitialState())
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        async () => onSync(await loadInitialState())
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reservations' },
        async () => onSync(await loadInitialState())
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
  const newOrder = {
    id: `GF-${Math.floor(1100 + Math.random() * 8800)}`,
    customerName: orderInput.customerName.trim(),
    orderType: orderInput.orderType,
    tableId: orderInput.tableId || null,
    tableName: orderInput.tableName || null,
    address: orderInput.address || '',
    items: orderInput.items,
    total: Number(orderInput.total.toFixed(2)),
    status: 'placed',
    notes: orderInput.notes || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('orders').insert({
      id: newOrder.id,
      customer_name: newOrder.customerName,
      order_type: newOrder.orderType,
      table_id: newOrder.tableId,
      table_name: newOrder.tableName,
      address: newOrder.address,
      items: newOrder.items,
      total: newOrder.total,
      status: newOrder.status,
      notes: newOrder.notes,
      created_at: newOrder.createdAt,
      updated_at: newOrder.updatedAt,
    });
    if (error) throw error;
    if (newOrder.tableId) {
      await supabase
        .from('restaurant_tables')
        .update({ status: 'occupied', updated_at: new Date().toISOString() })
        .eq('id', newOrder.tableId);
    }
    return { order: newOrder, nextState: await loadInitialState() };
  }

  const nextState = {
    ...currentState,
    orders: [newOrder, ...currentState.orders],
    tables: newOrder.tableId
      ? currentState.tables.map((t) =>
          t.id === newOrder.tableId ? { ...t, status: 'occupied' } : t
        )
      : currentState.tables,
  };
  broadcastLocal(nextState);
  return { order: newOrder, nextState };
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
    phone: input.phone.trim(),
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
