import { useState, useEffect, useCallback } from 'react';
import { UtensilsCrossed, X, CheckCircle2 } from 'lucide-react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import SupportChatbot from './components/SupportChatbot';
import HomePage from './pages/HomePage';
import MenuPage from './pages/MenuPage';
import ReservationsPage from './pages/ReservationsPage';
import OrdersPage from './pages/OrdersPage';
import KitchenPage from './pages/KitchenPage';
import { ExplorePage, AboutPage, ContactPage } from './pages/InfoPages';
import {
  loadInitialState,
  subscribeToStateChanges,
  createOrder,
  updateOrderStatus,
  createReservation,
  updateTableStatus,
  updateReservationStatus,
  createSupportTicket,
  updateTicketStatus,
  updatePaymentRequestStatus,
} from './lib/realtimeStore';
import {
  INITIAL_TABLES,
  INITIAL_ORDERS,
  INITIAL_RESERVATIONS,
  INITIAL_TICKETS,
  INITIAL_PAYMENT_REQUESTS,
} from './data/initialData';
import { getSavedCountryCode, saveCountryCode, formatMoney } from './lib/currency';

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [menuCuisine, setMenuCuisine] = useState('All');
  const [countryCode, setCountryCode] = useState(getSavedCountryCode);
  const [state, setState] = useState({
    tables: INITIAL_TABLES,
    orders: INITIAL_ORDERS,
    reservations: INITIAL_RESERVATIONS,
    tickets: INITIAL_TICKETS,
    paymentRequests: INITIAL_PAYMENT_REQUESTS,
  });
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedTableForOrder, setSelectedTableForOrder] = useState(null);
  const [toasts, setToasts] = useState([]);

  const formatPrice = useCallback(
    (amountUsd) => formatMoney(amountUsd, countryCode),
    [countryCode]
  );

  const handleCountryChange = useCallback((nextCode) => {
    setCountryCode(nextCode);
    saveCountryCode(nextCode);
  }, []);

  const notify = useCallback((message) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  useEffect(() => {
    let mounted = true;
    loadInitialState().then((initial) => {
      if (mounted) setState(initial);
    });
    const unsubscribe = subscribeToStateChanges((nextState) => {
      if (mounted && nextState) {
        setState(nextState);
      }
    });
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const navigate = (page) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFilterCuisine = (cuisine) => {
    setMenuCuisine(cuisine);
    navigate('menu');
  };

  const handleAddToCart = (dish) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === dish.id);
      if (existing) {
        return prev.map((i) =>
          i.id === dish.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { ...dish, qty: 1 }];
    });
    notify(`Added ${dish.name} to cart`);
  };

  const handleUpdateQty = (id, nextQty) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((i) => i.id !== id));
    } else {
      setCart((prev) =>
        prev.map((i) => (i.id === id ? { ...i, qty: nextQty } : i))
      );
    }
  };

  const handleRemoveCartItem = (id) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  };

  const handlePlaceOrder = async (orderInput) => {
    const { order, nextState } = await createOrder(state, orderInput);
    setState(nextState);
    setCart([]);
    setCartOpen(false);
    setSelectedTableForOrder(null);
    notify(`Order ${order.id} sent live to the kitchen!`);
    navigate('orders');
  };

  const handleCreateReservation = async (input) => {
    const { reservation, nextState } = await createReservation(state, input);
    setState(nextState);
    notify(`${reservation.tableName} reserved! Ref: ${reservation.id}`);
    return reservation;
  };

  const handleOrderToTable = (tableInfo) => {
    setSelectedTableForOrder(tableInfo);
    notify(`Ordering to ${tableInfo.name} — pick your dishes!`);
    navigate('menu');
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    const nextState = await updateOrderStatus(state, orderId, status);
    setState(nextState);
    notify(`Order ${orderId} updated to "${status}"`);
  };

  const handleUpdateTableStatus = async (tableId, status) => {
    const nextState = await updateTableStatus(state, tableId, status);
    setState(nextState);
    notify(`Table ${tableId} is now ${status}`);
  };

  const handleUpdateReservationStatus = async (resId, status) => {
    const nextState = await updateReservationStatus(state, resId, status);
    setState(nextState);
    notify(`Reservation ${resId} marked ${status}`);
  };

  const handleSubmitTicket = async (input) => {
    const { ticket, nextState } = await createSupportTicket(state, input);
    setState(nextState);
    return ticket;
  };

  const handleUpdateTicketStatus = async (ticketId, status) => {
    const nextState = await updateTicketStatus(state, ticketId, status);
    setState(nextState);
    notify(`Ticket ${ticketId} marked ${status}`);
  };

  const handleUpdatePaymentStatus = async (paymentId, status) => {
    const nextState = await updatePaymentRequestStatus(state, paymentId, status);
    setState(nextState);
    notify(`Payment ${paymentId} marked ${status}`);
  };

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const activeOrderCount = state.orders.filter(
    (o) => !['completed', 'cancelled'].includes(o.status)
  ).length;
  const urgentTicketCount = (state.tickets || []).filter(
    (t) => t.priority === 'urgent' && t.status !== 'resolved'
  ).length;
  const kitchenPendingCount =
    state.orders.filter((o) =>
      ['placed', 'confirmed', 'preparing'].includes(o.status)
    ).length + urgentTicketCount;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        activePage={activePage}
        onNavigate={navigate}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        activeOrderCount={activeOrderCount}
        kitchenPendingCount={kitchenPendingCount}
        urgentTicketCount={urgentTicketCount}
        countryCode={countryCode}
        onCountryChange={handleCountryChange}
      />

      {selectedTableForOrder && (
        <div className="table-context-banner">
          <div className="container table-context-inner">
            <span className="flex-center">
              <UtensilsCrossed size={14} color="var(--accent-hover)" />
              Ordering directly to{' '}
              <strong className="text-accent">{selectedTableForOrder.name}</strong>
              {selectedTableForOrder.guestName
                ? ` (${selectedTableForOrder.guestName})`
                : ''}
            </span>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setSelectedTableForOrder(null)}
            >
              <X size={14} /> Clear table
            </button>
          </div>
        </div>
      )}

      <main style={{ flex: 1 }}>
        {activePage === 'home' && (
          <HomePage
            tables={state.tables}
            orders={state.orders}
            onNavigate={navigate}
            onAddToCart={handleAddToCart}
            onFilterCuisine={handleFilterCuisine}
            formatPrice={formatPrice}
          />
        )}
        {activePage === 'menu' && (
          <MenuPage
            key={menuCuisine}
            initialCuisine={menuCuisine}
            onAddToCart={handleAddToCart}
            selectedTableForOrder={selectedTableForOrder}
            formatPrice={formatPrice}
          />
        )}
        {activePage === 'reservations' && (
          <ReservationsPage
            tables={state.tables}
            reservations={state.reservations}
            onCreateReservation={handleCreateReservation}
            onOrderToTable={handleOrderToTable}
          />
        )}
        {activePage === 'orders' && (
          <OrdersPage
            orders={state.orders}
            onNavigate={navigate}
            formatPrice={formatPrice}
          />
        )}
        {activePage === 'kitchen' && (
          <KitchenPage
            orders={state.orders}
            tables={state.tables}
            reservations={state.reservations}
            tickets={state.tickets || []}
            paymentRequests={state.paymentRequests || []}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onUpdateTableStatus={handleUpdateTableStatus}
            onUpdateReservationStatus={handleUpdateReservationStatus}
            onUpdateTicketStatus={handleUpdateTicketStatus}
            onUpdatePaymentStatus={handleUpdatePaymentStatus}
            formatPrice={formatPrice}
          />
        )}
        {activePage === 'explore' && (
          <ExplorePage onFilterCuisine={handleFilterCuisine} />
        )}
        {activePage === 'about' && <AboutPage onNavigate={navigate} />}
        {activePage === 'contact' && (
          <ContactPage onNotify={notify} onSubmitTicket={handleSubmitTicket} />
        )}
      </main>

      <Footer onNavigate={navigate} />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        tables={state.tables}
        selectedTableForOrder={selectedTableForOrder}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveCartItem}
        onPlaceOrder={handlePlaceOrder}
        formatPrice={formatPrice}
        countryCode={countryCode}
      />

      <SupportChatbot
        orders={state.orders}
        onSubmitTicket={handleSubmitTicket}
        onNotify={notify}
      />

      <div className="toast-container">
        {toasts.map((t) => (
          <div className="toast" key={t.id}>
            <CheckCircle2 size={16} color="var(--success)" />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
