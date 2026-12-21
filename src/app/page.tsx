'use client';

import { useEffect, useState } from 'react';
import {
  UtensilsCrossed,
  ShoppingBag,
  CalendarDays,
  ChefHat,
  Clock,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  RefreshCw,
  MapPin,
  LocateFixed,
  Sparkles,
} from 'lucide-react';

type MenuItem = {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  isVeg: boolean;
  available: boolean;
};

type OrderItem = {
  id: string;
  quantity: number;
  price: number;
  menuItem: MenuItem;
};

type Order = {
  id: string;
  customerName: string;
  tableNumber: string | null;
  orderType: string;
  status: 'PENDING' | 'PREPARING' | 'READY' | 'SERVED';
  totalAmount: number;
  items: OrderItem[];
  createdAt: string;
};

type Reservation = {
  id: string;
  guestName: string;
  phone: string;
  partySize: number;
  date: string;
  timeSlot: string;
  status: 'CONFIRMED' | 'SEATED' | 'CANCELLED';
  notes: string | null;
};

type Tab = 'menu' | 'locations' | 'reservations' | 'tracker' | 'kitchen';

const BRANCHES = [
  {
    name: 'Alwal Main',
    address: 'Plot 14, Lothkunta Main Rd, Alwal, Secunderabad',
    hours: '11:30 AM – 11:00 PM',
    phone: '+91 40 2796 1122',
    rating: '4.7',
    tag: 'Flagship · Rooftop Seating',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Alwal+Secunderabad+Telangana',
    gradient: 'from-orange-500 to-rose-500',
  },
  {
    name: 'Secunderabad',
    address: 'SD Road, Near Paradise Circle, Secunderabad',
    hours: '12:00 PM – 11:30 PM',
    phone: '+91 40 2784 3344',
    rating: '4.6',
    tag: 'Family Dining · Valet Parking',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Paradise+Circle+Secunderabad+Telangana',
    gradient: 'from-teal-500 to-emerald-500',
  },
  {
    name: 'Jubilee Hills',
    address: 'Road No. 36, Jubilee Hills, Hyderabad',
    hours: '12:00 PM – 12:00 AM',
    phone: '+91 40 2355 7788',
    rating: '4.8',
    tag: 'Lounge · Live Music',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Road+No+36+Jubilee+Hills+Hyderabad',
    gradient: 'from-fuchsia-500 to-pink-500',
  },
  {
    name: 'Banjara Hills',
    address: 'Road No. 12, Banjara Hills, Hyderabad',
    hours: '11:30 AM – 11:30 PM',
    phone: '+91 40 2331 9900',
    rating: '4.7',
    tag: 'Outdoor Patio · Quick Takeaway',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Road+No+12+Banjara+Hills+Hyderabad',
    gradient: 'from-amber-500 to-orange-500',
  },
];

const CATEGORIES = ['All', 'Starters', 'Mains', 'Beverages', 'Desserts'];
const TIME_SLOTS = ['12:30 PM', '1:30 PM', '7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM', '9:00 PM'];
const STATUS_STEPS: Order['status'][] = ['PENDING', 'PREPARING', 'READY', 'SERVED'];

const CATEGORY_GRADIENT: Record<string, string> = {
  Starters: 'from-amber-400 via-orange-400 to-rose-400',
  Mains: 'from-orange-500 via-red-500 to-pink-500',
  Beverages: 'from-cyan-400 via-teal-400 to-emerald-400',
  Desserts: 'from-fuchsia-400 via-pink-400 to-rose-400',
};

const CATEGORY_PILL: Record<string, string> = {
  All: 'bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-sm',
  Starters: 'bg-amber-500 text-white shadow-sm',
  Mains: 'bg-rose-500 text-white shadow-sm',
  Beverages: 'bg-teal-500 text-white shadow-sm',
  Desserts: 'bg-fuchsia-500 text-white shadow-sm',
};

const STATUS_BADGE: Record<Order['status'], string> = {
  PENDING: 'bg-amber-100 text-amber-800 border-amber-300',
  PREPARING: 'bg-sky-100 text-sky-800 border-sky-300',
  READY: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  SERVED: 'bg-slate-100 text-slate-600 border-slate-200',
};

const RES_BADGE: Record<Reservation['status'], string> = {
  CONFIRMED: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  SEATED: 'bg-sky-100 text-sky-800 border-sky-300',
  CANCELLED: 'bg-rose-100 text-rose-800 border-rose-300',
};

export default function DineDeskApp() {
  const [tab, setTab] = useState<Tab>('menu');
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState('All');
  const [vegOnly, setVegOnly] = useState(false);

  // Location state
  const [selectedBranch, setSelectedBranch] = useState(BRANCHES[0]);
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [locating, setLocating] = useState(false);

  // Cart state
  const [cart, setCart] = useState<Record<string, number>>({});
  const [customerName, setCustomerName] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [orderType, setOrderType] = useState<'DINE_IN' | 'TAKEAWAY'>('DINE_IN');
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderToast, setOrderToast] = useState('');

  // Reservation form state
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [partySize, setPartySize] = useState(2);
  const [resDate, setResDate] = useState('2026-12-22');
  const [timeSlot, setTimeSlot] = useState('7:30 PM');
  const [notes, setNotes] = useState('');
  const [booking, setBooking] = useState(false);
  const [resToast, setResToast] = useState('');

  async function loadAll() {
    try {
      const [mRes, oRes, rRes] = await Promise.all([
        fetch('/api/menu'),
        fetch('/api/orders'),
        fetch('/api/reservations'),
      ]);
      const [mData, oData, rData] = await Promise.all([
        mRes.json(),
        oRes.json(),
        rRes.json(),
      ]);
      if (Array.isArray(mData)) setMenu(mData);
      if (Array.isArray(oData)) setOrders(oData);
      if (Array.isArray(rData)) setReservations(rData);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function detectLocation() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(4);
        const lng = pos.coords.longitude.toFixed(4);
        setDeliveryLocation(`GPS: ${lat}, ${lng} (near ${selectedBranch.name})`);
        setLocating(false);
      },
      () => {
        setDeliveryLocation(`Near ${selectedBranch.name}`);
        setLocating(false);
      }
    );
  }

  const filteredMenu = menu.filter((item) => {
    if (category !== 'All' && item.category !== category) return false;
    if (vegOnly && !item.isVeg) return false;
    return true;
  });

  const cartItems = Object.entries(cart)
    .map(([id, qty]) => {
      const item = menu.find((m) => m.id === id);
      return item ? { item, qty } : null;
    })
    .filter(Boolean) as { item: MenuItem; qty: number }[];

  const cartTotal = cartItems.reduce((sum, c) => sum + c.item.price * c.qty, 0);
  const cartCount = cartItems.reduce((sum, c) => sum + c.qty, 0);

  function addToCart(id: string) {
    setCart((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  }

  function decrementCart(id: string) {
    setCart((prev) => {
      const next = { ...prev };
      if ((next[id] ?? 0) <= 1) delete next[id];
      else next[id] = next[id] - 1;
      return next;
    });
  }

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!customerName.trim() || cartItems.length === 0) return;
    setPlacingOrder(true);
    try {
      const locationTag =
        orderType === 'DINE_IN'
          ? tableNumber.trim()
            ? `${selectedBranch.name} · ${tableNumber.trim()}`
            : selectedBranch.name
          : deliveryLocation.trim()
            ? `Pickup/Drop: ${deliveryLocation.trim()}`
            : selectedBranch.name;

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          tableNumber: locationTag,
          orderType,
          items: cartItems.map((c) => ({ menuItemId: c.item.id, quantity: c.qty })),
        }),
      });
      if (res.ok) {
        const created = await res.json();
        setOrders((prev) => [created, ...prev]);
        setCart({});
        setCustomerName('');
        setTableNumber('');
        setOrderToast(`Order placed at ${selectedBranch.name} for ${created.customerName}!`);
        setTimeout(() => setOrderToast(''), 4000);
        setTab('tracker');
      }
    } finally {
      setPlacingOrder(false);
    }
  }

  async function updateOrderStatus(id: string, status: Order['status']) {
    const res = await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const updated = await res.json();
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
    }
  }

  async function bookTable(e: React.FormEvent) {
    e.preventDefault();
    if (!guestName.trim() || !phone.trim()) return;
    setBooking(true);
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestName: guestName.trim(),
          phone: phone.trim(),
          partySize: Number(partySize),
          date: resDate,
          timeSlot,
          notes: `[${selectedBranch.name}] ${notes.trim()}`.trim(),
        }),
      });
      if (res.ok) {
        const created = await res.json();
        setReservations((prev) => [...prev, created]);
        setGuestName('');
        setPhone('');
        setNotes('');
        setResToast(`Table reserved at ${selectedBranch.name} for ${created.guestName}!`);
        setTimeout(() => setResToast(''), 4000);
      }
    } finally {
      setBooking(false);
    }
  }

  async function updateReservationStatus(id: string, status: Reservation['status']) {
    const res = await fetch(`/api/reservations/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const updated = await res.json();
      setReservations((prev) => prev.map((r) => (r.id === id ? updated : r)));
    }
  }

  const activeOrdersCount = orders.filter((o) => o.status !== 'SERVED').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-rose-50/40 to-amber-50">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-orange-200/60 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 via-rose-500 to-pink-500 text-white shadow-md">
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <div>
              <h1 className="bg-gradient-to-r from-orange-600 via-rose-600 to-pink-600 bg-clip-text text-lg font-extrabold tracking-tight text-transparent">
                DineDesk
              </h1>
              <div className="flex items-center gap-1 text-xs text-slate-600">
                <MapPin className="h-3 w-3 text-rose-500" />
                <select
                  value={selectedBranch.name}
                  onChange={(e) => {
                    const found = BRANCHES.find((b) => b.name === e.target.value);
                    if (found) setSelectedBranch(found);
                  }}
                  className="cursor-pointer bg-transparent font-medium text-slate-700 outline-none"
                >
                  {BRANCHES.map((b) => (
                    <option key={b.name} value={b.name}>{b.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1 rounded-xl bg-orange-100/70 p-1">
            <button
              onClick={() => setTab('menu')}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                tab === 'menu' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-700 hover:text-rose-600'
              }`}
            >
              <ShoppingBag className="h-4 w-4" />
              Menu {cartCount > 0 && <span className="rounded-full bg-gradient-to-r from-orange-500 to-rose-500 px-1.5 py-0.5 text-[11px] font-bold text-white">{cartCount}</span>}
            </button>
            <button
              onClick={() => setTab('locations')}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                tab === 'locations' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-700 hover:text-rose-600'
              }`}
            >
              <MapPin className="h-4 w-4" />
              Locations
            </button>
            <button
              onClick={() => setTab('reservations')}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                tab === 'reservations' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-700 hover:text-rose-600'
              }`}
            >
              <CalendarDays className="h-4 w-4" />
              Reservations
            </button>
            <button
              onClick={() => setTab('tracker')}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                tab === 'tracker' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-700 hover:text-rose-600'
              }`}
            >
              <Clock className="h-4 w-4" />
              Order Tracker
            </button>
            <button
              onClick={() => setTab('kitchen')}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                tab === 'kitchen' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-700 hover:text-rose-600'
              }`}
            >
              <ChefHat className="h-4 w-4" />
              Kitchen {activeOrdersCount > 0 && <span className="rounded-full bg-slate-900 px-1.5 py-0.5 text-[11px] font-bold text-white">{activeOrdersCount}</span>}
            </button>
          </nav>

          <button
            onClick={loadAll}
            className="flex items-center gap-1.5 rounded-lg border border-orange-200 bg-white px-3 py-2 text-xs font-semibold text-orange-700 shadow-sm hover:bg-orange-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Vibrant Hero Banner */}
        <section className="mb-6 overflow-hidden rounded-3xl bg-gradient-to-r from-orange-500 via-rose-500 to-fuchsia-600 p-6 text-white shadow-lg sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" />
                {menu.length} Freshly Crafted Dishes
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Serving {selectedBranch.name}
              </h2>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-orange-50">
                <MapPin className="h-4 w-4 shrink-0" />
                {selectedBranch.address} · Open {selectedBranch.hours}
              </p>
            </div>
            <button
              onClick={detectLocation}
              disabled={locating}
              className="flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-bold text-rose-600 shadow-md transition hover:scale-[1.02] hover:bg-orange-50 disabled:opacity-70"
            >
              <LocateFixed className="h-4 w-4" />
              {locating ? 'Locating...' : deliveryLocation ? 'Location Set!' : 'Use My Location'}
            </button>
          </div>
          {deliveryLocation && (
            <p className="mt-3 inline-block rounded-xl bg-black/20 px-3 py-1 text-xs font-medium">
              Selected location: {deliveryLocation}
            </p>
          )}
        </section>

        {orderToast && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 shadow-sm">
            <CheckCircle2 className="h-4 w-4" />
            {orderToast}
          </div>
        )}
        {resToast && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 shadow-sm">
            <CheckCircle2 className="h-4 w-4" />
            {resToast}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-orange-200 bg-white p-12 text-center font-medium text-slate-600 shadow-sm">
            Loading DineDesk from Neon PostgreSQL...
          </div>
        ) : (
          <>
            {/* MENU & CART */}
            {tab === 'menu' && (
              <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                      {CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setCategory(cat)}
                          className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                            category === cat
                              ? CATEGORY_PILL[cat]
                              : 'border border-orange-200 bg-white text-slate-700 hover:bg-orange-50'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                    <label className="flex cursor-pointer items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-800">
                      <input
                        type="checkbox"
                        checked={vegOnly}
                        onChange={(e) => setVegOnly(e.target.checked)}
                        className="h-4 w-4 rounded border-emerald-300 accent-emerald-600"
                      />
                      Veg only
                    </label>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {filteredMenu.map((item) => {
                      const qty = cart[item.id] ?? 0;
                      const bar = CATEGORY_GRADIENT[item.category] ?? 'from-orange-400 to-rose-400';
                      return (
                        <div
                          key={item.id}
                          className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                        >
                          <div className={`h-1.5 w-full bg-gradient-to-r ${bar}`} />
                          <div className="flex flex-1 flex-col justify-between p-5">
                            <div>
                              <div className="mb-2 flex items-center justify-between gap-2">
                                <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-700">
                                  {item.category}
                                </span>
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                    item.isVeg
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-rose-100 text-rose-800'
                                  }`}
                                >
                                  <span className={`h-2 w-2 rounded-full ${item.isVeg ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                                  {item.isVeg ? 'Veg' : 'Non-Veg'}
                                </span>
                              </div>
                              <h3 className="text-base font-bold text-slate-900">{item.name}</h3>
                              <p className="mt-1 text-sm text-slate-500">{item.description}</p>
                            </div>

                            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                              <span className="text-lg font-extrabold text-slate-900">₹{item.price}</span>
                              {qty === 0 ? (
                                <button
                                  onClick={() => addToCart(item.id)}
                                  className="flex items-center gap-1 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 px-3.5 py-1.5 text-sm font-semibold text-white shadow-sm hover:opacity-95"
                                >
                                  <Plus className="h-4 w-4" />
                                  Add
                                </button>
                              ) : (
                                <div className="flex items-center gap-2 rounded-xl border border-orange-300 bg-orange-50 px-2 py-1">
                                  <button onClick={() => decrementCart(item.id)} className="text-orange-700 hover:text-orange-900">
                                    <Minus className="h-4 w-4" />
                                  </button>
                                  <span className="w-5 text-center text-sm font-bold text-orange-900">{qty}</span>
                                  <button onClick={() => addToCart(item.id)} className="text-orange-700 hover:text-orange-900">
                                    <Plus className="h-4 w-4" />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Cart Panel */}
                <aside className="h-fit rounded-2xl border border-orange-200 bg-white p-5 shadow-md lg:sticky lg:top-24">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-extrabold text-slate-900">Your Order</h2>
                    {cartCount > 0 && (
                      <button
                        onClick={() => setCart({})}
                        className="flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Clear
                      </button>
                    )}
                  </div>

                  {cartItems.length === 0 ? (
                    <div className="rounded-xl bg-gradient-to-br from-orange-50 to-rose-50 p-6 text-center text-sm text-slate-600">
                      Add dishes from the menu to start your order at <b>{selectedBranch.name}</b>.
                    </div>
                  ) : (
                    <form onSubmit={placeOrder} className="space-y-4">
                      <ul className="max-h-60 space-y-2.5 overflow-y-auto pr-1">
                        {cartItems.map(({ item, qty }) => (
                          <li key={item.id} className="flex items-center justify-between text-sm">
                            <div>
                              <p className="font-semibold text-slate-800">{item.name}</p>
                              <p className="text-xs text-slate-500">₹{item.price} × {qty}</p>
                            </div>
                            <span className="font-bold text-slate-900">₹{item.price * qty}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-base font-extrabold text-slate-900">
                        <span>Total</span>
                        <span className="text-rose-600">₹{cartTotal}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setOrderType('DINE_IN')}
                          className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                            orderType === 'DINE_IN'
                              ? 'border-orange-500 bg-orange-50 text-orange-700'
                              : 'border-slate-200 text-slate-600'
                          }`}
                        >
                          Dine-In
                        </button>
                        <button
                          type="button"
                          onClick={() => setOrderType('TAKEAWAY')}
                          className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                            orderType === 'TAKEAWAY'
                              ? 'border-rose-500 bg-rose-50 text-rose-700'
                              : 'border-slate-200 text-slate-600'
                          }`}
                        >
                          Takeaway / Drop
                        </button>
                      </div>

                      <input
                        required
                        placeholder="Your name"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-rose-400"
                      />

                      {orderType === 'DINE_IN' ? (
                        <input
                          placeholder="Table number (e.g. T4)"
                          value={tableNumber}
                          onChange={(e) => setTableNumber(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-rose-400"
                        />
                      ) : (
                        <input
                          placeholder="Delivery address / landmark"
                          value={deliveryLocation}
                          onChange={(e) => setDeliveryLocation(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-rose-400"
                        />
                      )}

                      <button
                        type="submit"
                        disabled={placingOrder}
                        className="w-full rounded-xl bg-gradient-to-r from-orange-500 via-rose-500 to-pink-500 py-2.5 text-sm font-bold text-white shadow-md hover:opacity-95 disabled:opacity-60"
                      >
                        {placingOrder ? 'Placing order...' : `Place Order · ₹${cartTotal}`}
                      </button>
                    </form>
                  )}
                </aside>
              </div>
            )}

            {/* LOCATIONS */}
            {tab === 'locations' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900">Our Restaurant Locations</h2>
                    <p className="text-sm text-slate-500">Pick a branch to order from, reserve a table, or get directions.</p>
                  </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  {BRANCHES.map((b) => {
                    const isSelected = selectedBranch.name === b.name;
                    return (
                      <div
                        key={b.name}
                        className={`overflow-hidden rounded-3xl border bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                          isSelected ? 'border-rose-400 ring-2 ring-rose-100' : 'border-orange-100'
                        }`}
                      >
                        <div className={`h-2.5 w-full bg-gradient-to-r ${b.gradient}`} />
                        <div className="p-6">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="inline-block rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-bold text-orange-700">
                                {b.tag}
                              </span>
                              <h3 className="mt-2 text-lg font-extrabold text-slate-900">{b.name}</h3>
                            </div>
                            <span className="rounded-xl bg-amber-100 px-2.5 py-1 text-xs font-extrabold text-amber-800">
                              ★ {b.rating}
                            </span>
                          </div>

                          <div className="mt-3 space-y-1.5 text-sm text-slate-600">
                            <p className="flex items-start gap-2">
                              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                              {b.address}
                            </p>
                            <p className="flex items-center gap-2">
                              <Clock className="h-4 w-4 shrink-0 text-orange-500" />
                              Open {b.hours}
                            </p>
                            <p className="text-xs font-semibold text-slate-500">Phone: {b.phone}</p>
                          </div>

                          <div className="mt-5 flex flex-wrap gap-2">
                            <button
                              onClick={() => {
                                setSelectedBranch(b);
                                setTab('menu');
                              }}
                              className={`flex-1 rounded-xl bg-gradient-to-r ${b.gradient} px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95`}
                            >
                              Order Here
                            </button>
                            <button
                              onClick={() => {
                                setSelectedBranch(b);
                                setTab('reservations');
                              }}
                              className="flex-1 rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2 text-xs font-bold text-orange-700 hover:bg-orange-100"
                            >
                              Reserve Table
                            </button>
                            <a
                              href={b.mapsUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                            >
                              Directions ↗
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* RESERVATIONS */}
            {tab === 'reservations' && (
              <div className="grid gap-6 lg:grid-cols-5">
                <form
                  onSubmit={bookTable}
                  className="space-y-4 rounded-2xl border border-orange-200 bg-white p-6 shadow-sm lg:col-span-2"
                >
                  <h2 className="text-lg font-extrabold text-slate-900">Reserve at {selectedBranch.name}</h2>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Guest Name</label>
                    <input
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="e.g. Ananya Rao"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-rose-400"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">Phone</label>
                      <input
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="9876543210"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-rose-400"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">Guests</label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={partySize}
                        onChange={(e) => setPartySize(Number(e.target.value))}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-rose-400"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">Date</label>
                      <input
                        type="date"
                        required
                        value={resDate}
                        onChange={(e) => setResDate(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-rose-400"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">Time Slot</label>
                      <select
                        value={timeSlot}
                        onChange={(e) => setTimeSlot(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-rose-400"
                      >
                        {TIME_SLOTS.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Special Requests</label>
                    <input
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Window seat, birthday, etc."
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-rose-400"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={booking}
                    className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-60"
                  >
                    {booking ? 'Booking...' : 'Confirm Reservation'}
                  </button>
                </form>

                <div className="space-y-3 lg:col-span-3">
                  <h2 className="text-lg font-extrabold text-slate-900">Upcoming Reservations ({reservations.length})</h2>
                  {reservations.map((r) => (
                    <div
                      key={r.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange-100 bg-white p-4 shadow-sm"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-900">{r.guestName}</h3>
                          <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${RES_BADGE[r.status]}`}>
                            {r.status}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-500">
                          {r.date} at {r.timeSlot} · Party of {r.partySize} · {r.phone}
                        </p>
                        {r.notes && <p className="mt-0.5 text-xs font-medium text-orange-600">{r.notes}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ORDER TRACKER */}
            {tab === 'tracker' && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-slate-900">Live Order Tracker</h2>
                {orders.length === 0 ? (
                  <div className="rounded-2xl border border-orange-200 bg-white p-10 text-center text-sm text-slate-500">
                    No orders yet. Place one from the Menu tab to track it live!
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {orders.map((order) => {
                      const stepIdx = STATUS_STEPS.indexOf(order.status);
                      return (
                        <div key={order.id} className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-bold text-slate-900">{order.customerName}</h3>
                              <p className="text-xs text-slate-500">
                                {order.tableNumber || order.orderType} · ₹{order.totalAmount}
                              </p>
                            </div>
                            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${STATUS_BADGE[order.status]}`}>
                              {order.status}
                            </span>
                          </div>

                          <div className="mt-4 grid grid-cols-4 gap-1.5">
                            {STATUS_STEPS.map((s, idx) => (
                              <div key={s} className="text-center">
                                <div className={`h-2.5 rounded-full ${idx <= stepIdx ? 'bg-gradient-to-r from-orange-500 to-rose-500' : 'bg-slate-200'}`} />
                                <span className={`mt-1 block text-[10px] font-bold ${idx <= stepIdx ? 'text-rose-600' : 'text-slate-400'}`}>
                                  {s}
                                </span>
                              </div>
                            ))}
                          </div>

                          <ul className="mt-4 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600">
                            {order.items.map((it) => (
                              <li key={it.id} className="flex justify-between">
                                <span>{it.quantity}× {it.menuItem.name}</span>
                                <span className="font-semibold">₹{it.price * it.quantity}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* KITCHEN DASHBOARD */}
            {tab === 'kitchen' && (
              <div className="space-y-8">
                <section className="space-y-4">
                  <h2 className="text-lg font-extrabold text-slate-900">Kitchen Order Queue ({orders.length})</h2>
                  {orders.length === 0 ? (
                    <div className="rounded-2xl border border-orange-200 bg-white p-10 text-center text-sm text-slate-500">
                      Kitchen queue is empty. Incoming orders will appear here.
                    </div>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {orders.map((order) => (
                        <div key={order.id} className="flex flex-col justify-between rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-bold text-slate-900">{order.customerName}</h3>
                              <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${STATUS_BADGE[order.status]}`}>
                                {order.status}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500">
                              {order.tableNumber || order.orderType} · Total ₹{order.totalAmount}
                            </p>
                            <ul className="mt-3 space-y-1 border-t border-slate-100 pt-2 text-sm text-slate-700">
                              {order.items.map((it) => (
                                <li key={it.id}>
                                  <span className="font-bold text-orange-600">{it.quantity}×</span> {it.menuItem.name}
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
                            {STATUS_STEPS.map((s) => (
                              <button
                                key={s}
                                onClick={() => updateOrderStatus(order.id, s)}
                                disabled={order.status === s}
                                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                                  order.status === s
                                    ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white'
                                    : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-orange-50 hover:text-orange-700'
                                }`}
                              >
                                {s}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="space-y-4">
                  <h2 className="text-lg font-extrabold text-slate-900">Manage Reservations ({reservations.length})</h2>
                  <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                    {reservations.map((r) => (
                      <div key={r.id} className="rounded-2xl border border-orange-100 bg-white p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-slate-900">{r.guestName}</h3>
                          <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${RES_BADGE[r.status]}`}>
                            {r.status}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          {r.date} · {r.timeSlot} · Party of {r.partySize}
                        </p>
                        {r.notes && <p className="mt-0.5 text-[11px] font-medium text-orange-600">{r.notes}</p>}
                        <div className="mt-3 flex gap-1.5">
                          {(['CONFIRMED', 'SEATED', 'CANCELLED'] as Reservation['status'][]).map((s) => (
                            <button
                              key={s}
                              onClick={() => updateReservationStatus(r.id, s)}
                              className={`rounded-lg px-2 py-1 text-[11px] font-bold ${
                                r.status === s
                                  ? 'bg-slate-900 text-white'
                                  : 'border border-slate-200 text-slate-600 hover:bg-orange-50'
                              }`}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

