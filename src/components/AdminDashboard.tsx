import { useMemo, useState } from 'react';
import {
  CalendarCheck,
  IndianRupee,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageCircle,
  Phone,
  Plus,
  RotateCcw,
  Save,
  Search,
  Settings as SettingsIcon,
  Trash2,
  Check,
} from 'lucide-react';
import { TIME_SLOTS } from '../data/defaults';
import type {
  Appointment,
  AppointmentStatus,
  SalonSettings,
  ServiceCategory,
  ServiceItem,
} from '../types';
import {
  buildCustomerReplyUrl,
  formatDisplayDate,
  formatINR,
  getTodayISO,
} from '../utils/salon';

type AdminTab = 'overview' | 'appointments' | 'prices' | 'settings';

const STATUS_OPTIONS: AppointmentStatus[] = [
  'Pending',
  'Confirmed',
  'Completed',
  'Cancelled',
];

const CATEGORY_OPTIONS: ServiceCategory[] = [
  'Hair',
  'Skin & Care',
  'Makeup',
  'Mehndi',
];

interface AdminDashboardProps {
  services: ServiceItem[];
  appointments: Appointment[];
  settings: SalonSettings;
  onUpdateService: (id: string, patch: Partial<Omit<ServiceItem, 'id'>>) => void;
  onAddService: (input: Omit<ServiceItem, 'id'>) => void;
  onDeleteService: (id: string) => void;
  onResetDefaultPrices: () => void;
  onAddAppointment: (
    data: Omit<Appointment, 'id' | 'createdAt' | 'status'> & { status?: AppointmentStatus }
  ) => Appointment;
  onUpdateAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  onDeleteAppointment: (id: string) => void;
  onUpdateSettings: (patch: Partial<SalonSettings>) => void;
  onExitAdmin: () => void;
}

function statusStyle(status: AppointmentStatus): string {
  switch (status) {
    case 'Confirmed':
      return 'text-whatsapp font-semibold';
    case 'Completed':
      return 'text-ink-muted font-medium';
    case 'Cancelled':
      return 'text-red-700 font-medium';
    default:
      return 'text-amber-800 font-semibold';
  }
}

export default function AdminDashboard({
  services,
  appointments,
  settings,
  onUpdateService,
  onAddService,
  onDeleteService,
  onResetDefaultPrices,
  onAddAppointment,
  onUpdateAppointmentStatus,
  onDeleteAppointment,
  onUpdateSettings,
  onExitAdmin,
}: AdminDashboardProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [tab, setTab] = useState<AdminTab>('overview');
  const [toast, setToast] = useState('');

  // Appointments filters
  const [statusFilter, setStatusFilter] = useState<'All' | AppointmentStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteApptId, setConfirmDeleteApptId] = useState<string | null>(null);
  const [showWalkInForm, setShowWalkInForm] = useState(false);
  const [walkInName, setWalkInName] = useState('');
  const [walkInPhone, setWalkInPhone] = useState('');
  const [walkInServiceId, setWalkInServiceId] = useState(services[0]?.id ?? '');
  const [walkInDate, setWalkInDate] = useState(getTodayISO());
  const [walkInTime, setWalkInTime] = useState('11:00 AM');
  const [walkInNotes, setWalkInNotes] = useState('');

  // Prices editing drafts keyed by service id
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [durationDrafts, setDurationDrafts] = useState<Record<string, string>>({});
  const [showAddService, setShowAddService] = useState(false);
  const [newServiceName, setNewServiceName] = useState('');
  const [newServiceCategory, setNewServiceCategory] = useState<ServiceCategory>('Hair');
  const [newServicePrice, setNewServicePrice] = useState('');
  const [newServiceDuration, setNewServiceDuration] = useState('30 min');
  const [newServiceDesc, setNewServiceDesc] = useState('');
  const [confirmDeleteServiceId, setConfirmDeleteServiceId] = useState<string | null>(null);
  const [confirmResetPrices, setConfirmResetPrices] = useState(false);

  // Settings drafts
  const [settingsDraft, setSettingsDraft] = useState<SalonSettings>(settings);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2500);
  };

  const todayISO = getTodayISO();

  const metrics = useMemo(() => {
    const todayCount = appointments.filter((a) => a.date === todayISO).length;
    const pendingCount = appointments.filter((a) => a.status === 'Pending').length;
    const confirmedCount = appointments.filter((a) => a.status === 'Confirmed').length;
    const revenue = appointments
      .filter((a) => a.status !== 'Cancelled')
      .reduce((sum, a) => sum + a.totalAmount, 0);
    return { todayCount, pendingCount, confirmedCount, revenue };
  }, [appointments, todayISO]);

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return appointments.filter((appt) => {
      if (statusFilter !== 'All' && appt.status !== statusFilter) return false;
      if (!q) return true;
      const serviceText = appt.services.map((s) => s.name.toLowerCase()).join(' ');
      return (
        appt.customerName.toLowerCase().includes(q) ||
        appt.customerPhone.toLowerCase().includes(q) ||
        appt.id.toLowerCase().includes(q) ||
        serviceText.includes(q)
      );
    });
  }, [appointments, statusFilter, searchQuery]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === settings.adminPin) {
      setUnlocked(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError('Incorrect PIN. Please try again.');
    }
  };

  const handleSaveServiceRow = (service: ServiceItem) => {
    const rawPrice = priceDrafts[service.id] ?? String(service.price);
    const parsedPrice = Math.max(0, Math.round(Number(rawPrice)));
    const nextDuration = (durationDrafts[service.id] ?? service.duration).trim() || service.duration;
    if (Number.isNaN(parsedPrice)) {
      showToast('Enter a valid price number.');
      return;
    }
    onUpdateService(service.id, { price: parsedPrice, duration: nextDuration });
    setPriceDrafts((prev) => {
      const next = { ...prev };
      delete next[service.id];
      return next;
    });
    setDurationDrafts((prev) => {
      const next = { ...prev };
      delete next[service.id];
      return next;
    });
    showToast(`Saved ${service.name} (${formatINR(parsedPrice)})`);
  };

  const handleSaveAllPrices = () => {
    let saved = 0;
    services.forEach((service) => {
      const hasPrice = priceDrafts[service.id] !== undefined;
      const hasDuration = durationDrafts[service.id] !== undefined;
      if (hasPrice || hasDuration) {
        const parsed = Math.max(
          0,
          Math.round(Number(priceDrafts[service.id] ?? service.price))
        );
        const dur =
          (durationDrafts[service.id] ?? service.duration).trim() ||
          service.duration;
        if (!Number.isNaN(parsed)) {
          onUpdateService(service.id, { price: parsed, duration: dur });
          saved += 1;
        }
      }
    });
    setPriceDrafts({});
    setDurationDrafts({});
    showToast(saved > 0 ? `Updated ${saved} service(s).` : 'All prices are already up to date.');
  };

  const handleCreateService = (e: React.FormEvent) => {
    e.preventDefault();
    const price = Math.max(0, Math.round(Number(newServicePrice)));
    if (!newServiceName.trim() || Number.isNaN(price)) return;
    onAddService({
      name: newServiceName.trim(),
      category: newServiceCategory,
      price,
      duration: newServiceDuration.trim() || '30 min',
      description:
        newServiceDesc.trim() ||
        'Personalized salon service provided by our experienced staff.',
      motif: newServiceCategory === 'Makeup' ? 'party' : newServiceCategory === 'Hair' ? 'styling' : 'treatment',
      available: true,
    });
    setNewServiceName('');
    setNewServicePrice('');
    setNewServiceDuration('30 min');
    setNewServiceDesc('');
    setShowAddService(false);
    showToast('New service added to menu.');
  };

  const handleCreateWalkIn = (e: React.FormEvent) => {
    e.preventDefault();
    const svc = services.find((s) => s.id === walkInServiceId) ?? services[0];
    if (!walkInName.trim() || !svc) return;
    onAddAppointment({
      customerName: walkInName.trim(),
      customerPhone: walkInPhone.trim() || settings.phone,
      services: [{ id: svc.id, name: svc.name, price: svc.price }],
      totalAmount: svc.price,
      date: walkInDate,
      timeSlot: walkInTime,
      notes: walkInNotes.trim(),
      source: 'Walk-in',
      status: 'Confirmed',
    });
    setWalkInName('');
    setWalkInPhone('');
    setWalkInNotes('');
    setShowWalkInForm(false);
    showToast('Walk-in appointment added.');
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = settingsDraft.phone.replace(/\D/g, '');
    const waDigits = digits.length === 10 ? `91${digits}` : digits || '917735748330';
    onUpdateSettings({
      ...settingsDraft,
      phone: digits || settings.phone,
      whatsappNumber: waDigits,
      adminPin: settingsDraft.adminPin.trim() || settings.adminPin,
    });
    showToast('Salon settings updated.');
  };

  if (!unlocked) {
    return (
      <section className="mx-auto max-w-md px-4 py-16 md:py-24">
        <div className="rounded-xl border border-border-hairline bg-surface p-6 md:p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-soft text-brand mb-5">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-ink">
            Admin Dashboard
          </h1>
          <p className="mt-2 text-sm text-ink-muted leading-relaxed">
            Enter your salon owner PIN to edit service prices and manage customer appointments.
          </p>

          <form onSubmit={handleUnlock} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-pin"
                className="block text-sm font-medium text-ink mb-1.5"
              >
                Owner PIN
              </label>
              <input
                id="admin-pin"
                type="password"
                inputMode="numeric"
                autoFocus
                placeholder="Enter PIN"
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError('');
                }}
                className="min-h-[48px] w-full rounded-lg border border-border-hairline bg-canvas px-4 py-2.5 text-base tracking-widest text-ink tabular-nums focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
              />
              <p className="mt-2 text-xs text-ink-muted">
                Default PIN: <span className="font-semibold text-ink tabular-nums">{settings.adminPin}</span> (changeable in Salon Info).
              </p>
            </div>

            {pinError && (
              <p role="alert" className="text-sm font-medium text-red-700">
                {pinError}
              </p>
            )}

            <button
              type="submit"
              className="min-h-[48px] w-full rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Open Dashboard
            </button>

            <button
              type="button"
              onClick={onExitAdmin}
              className="min-h-[44px] w-full rounded-lg border border-border-hairline bg-canvas hover:bg-surface-muted text-ink text-sm font-medium transition-colors cursor-pointer"
            >
              Return to Website
            </button>
          </form>
        </div>
      </section>
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'appointments', label: 'Appointments', icon: CalendarCheck },
    { id: 'prices', label: 'Service Prices', icon: IndianRupee },
    { id: 'settings', label: 'Salon Info', icon: SettingsIcon },
  ];

  const hasUnsavedPriceEdits =
    Object.keys(priceDrafts).length > 0 || Object.keys(durationDrafts).length > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 md:px-6 py-8 md:py-10">
      {/* Top workspace header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border-hairline">
        <div>
          <p className="text-xs text-ink-muted">
            {settings.name} · Admin Workspace
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-ink">
            {tab === 'overview'
              ? 'Dashboard Overview'
              : tab === 'appointments'
              ? 'Manage Appointments'
              : tab === 'prices'
              ? 'Edit Service Prices'
              : 'Salon Hours & Settings'}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          {toast && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-whatsapp bg-[#f0f9f3] px-3 py-2 rounded-lg">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              {toast}
            </span>
          )}
          <button
            type="button"
            onClick={() => setUnlocked(false)}
            className="min-h-[42px] inline-flex items-center gap-2 rounded-lg border border-border-hairline bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-surface-muted transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            <span>Lock</span>
          </button>
        </div>
      </div>

      {/* Layout: sidebar on desktop, horizontal scroll tabs on mobile */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        <aside className="lg:col-span-3">
          <nav
            aria-label="Admin sections"
            className="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar pb-1"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`min-h-[46px] flex items-center gap-2.5 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-brand text-white'
                      : 'bg-surface border border-border-hairline text-ink hover:bg-surface-muted'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:block mt-6 rounded-xl border border-border-hairline bg-surface p-4 text-xs text-ink-muted space-y-1.5">
            <p className="font-semibold text-ink">Quick Summary</p>
            <p className="tabular-nums">Hours: {settings.hoursLabel}</p>
            <p className="tabular-nums">WhatsApp: {settings.phone}</p>
            <p className="tabular-nums">
              Active Services: {services.filter((s) => s.available).length} of {services.length}
            </p>
          </div>
        </aside>

        <main className="lg:col-span-9 min-w-0 space-y-6">
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl border border-border-hairline bg-surface p-4 md:p-5">
                  <p className="text-xs font-medium text-ink-muted">Today&apos;s Bookings</p>
                  <p className="mt-2 text-2xl md:text-3xl font-semibold text-ink tabular-nums">
                    {metrics.todayCount}
                  </p>
                </div>
                <div className="rounded-xl border border-border-hairline bg-surface p-4 md:p-5">
                  <p className="text-xs font-medium text-ink-muted">Pending Requests</p>
                  <p className="mt-2 text-2xl md:text-3xl font-semibold text-amber-800 tabular-nums">
                    {metrics.pendingCount}
                  </p>
                </div>
                <div className="rounded-xl border border-border-hairline bg-surface p-4 md:p-5">
                  <p className="text-xs font-medium text-ink-muted">Confirmed</p>
                  <p className="mt-2 text-2xl md:text-3xl font-semibold text-whatsapp tabular-nums">
                    {metrics.confirmedCount}
                  </p>
                </div>
                <div className="rounded-xl border border-border-hairline bg-surface p-4 md:p-5">
                  <p className="text-xs font-medium text-ink-muted">Booked Value</p>
                  <p className="mt-2 text-2xl md:text-3xl font-semibold text-brand tabular-nums">
                    {formatINR(metrics.revenue)}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-border-hairline bg-surface overflow-hidden">
                <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-border-hairline">
                  <h2 className="font-display text-2xl font-semibold text-ink">
                    Recent Appointments
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab('appointments')}
                    className="text-sm font-medium text-brand hover:underline cursor-pointer whitespace-nowrap"
                  >
                    View all
                  </button>
                </div>

                {appointments.length === 0 ? (
                  <div className="p-8 text-center text-sm text-ink-muted">
                    No appointments yet. Requests sent from your booking form will appear here.
                  </div>
                ) : (
                  <div className="divide-y divide-border-hairline">
                    {appointments.slice(0, 5).map((appt) => (
                      <div
                        key={appt.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-ink">
                            {appt.customerName}
                            <span className="ml-2 text-xs font-normal text-ink-muted tabular-nums">
                              {appt.id}
                            </span>
                          </p>
                          <p className="mt-0.5 text-xs text-ink-muted truncate">
                            {appt.services.map((s) => s.name).join(', ')} ·{' '}
                            <span className="tabular-nums">
                              {formatDisplayDate(appt.date)} at {appt.timeSlot}
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          <span className="text-sm font-semibold text-ink tabular-nums">
                            {formatINR(appt.totalAmount)}
                          </span>
                          <span className={`text-xs ${statusStyle(appt.status)}`}>
                            {appt.status}
                          </span>
                          <a
                            href={buildCustomerReplyUrl(appt, settings)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-whatsapp/25 bg-[#f0f9f3] px-3 py-1.5 text-xs font-medium text-whatsapp hover:bg-[#e1f4e7]"
                          >
                            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Reply</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-border-hairline bg-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-ink">
                    Service Price Updates
                  </h2>
                  <p className="text-sm text-ink-muted mt-0.5">
                    Changes you save in Service Prices update the public website immediately.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab('prices')}
                  className="min-h-[46px] px-5 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Edit Prices
                </button>
              </div>
            </>
          )}

          {/* APPOINTMENTS */}
          {tab === 'appointments' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    placeholder="Search name, phone, or service"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-border-hairline bg-surface pl-10 pr-4 text-sm text-ink placeholder:text-ink-muted/60 focus:border-brand focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setShowWalkInForm((v) => !v)}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-brand hover:bg-brand-hover px-4 py-2 text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Walk-in</span>
                </button>
              </div>

              {/* Filter tabs */}
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-lg bg-surface-muted p-1">
                {(['All', ...STATUS_OPTIONS] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      statusFilter === status
                        ? 'bg-surface text-ink shadow-sm'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              {showWalkInForm && (
                <form
                  onSubmit={handleCreateWalkIn}
                  className="rounded-xl border border-border-hairline bg-surface p-5 space-y-4"
                >
                  <h3 className="font-display text-2xl font-semibold text-ink">
                    New Walk-in / Phone Booking
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Customer name"
                      value={walkInName}
                      onChange={(e) => setWalkInName(e.target.value)}
                      className="min-h-[44px] rounded-lg border border-border-hairline bg-canvas px-3.5 text-sm text-ink focus:border-brand focus:outline-none"
                    />
                    <input
                      type="tel"
                      placeholder="Phone number"
                      value={walkInPhone}
                      onChange={(e) => setWalkInPhone(e.target.value)}
                      className="min-h-[44px] rounded-lg border border-border-hairline bg-canvas px-3.5 text-sm text-ink tabular-nums focus:border-brand focus:outline-none"
                    />
                    <select
                      value={walkInServiceId}
                      onChange={(e) => setWalkInServiceId(e.target.value)}
                      className="min-h-[44px] rounded-lg border border-border-hairline bg-canvas px-3.5 text-sm text-ink focus:border-brand focus:outline-none"
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({formatINR(s.price)})
                        </option>
                      ))}
                    </select>
                    <input
                      type="date"
                      value={walkInDate}
                      onChange={(e) => setWalkInDate(e.target.value)}
                      className="min-h-[44px] rounded-lg border border-border-hairline bg-canvas px-3.5 text-sm text-ink tabular-nums focus:border-brand focus:outline-none"
                    />
                    <select
                      value={walkInTime}
                      onChange={(e) => setWalkInTime(e.target.value)}
                      className="min-h-[44px] rounded-lg border border-border-hairline bg-canvas px-3.5 text-sm text-ink focus:border-brand focus:outline-none"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Notes (optional)"
                      value={walkInNotes}
                      onChange={(e) => setWalkInNotes(e.target.value)}
                      className="min-h-[44px] rounded-lg border border-border-hairline bg-canvas px-3.5 text-sm text-ink focus:border-brand focus:outline-none"
                    />
                  </div>
                  <div className="flex gap-2.5">
                    <button
                      type="submit"
                      className="min-h-[44px] px-5 rounded-lg bg-brand text-white text-sm font-semibold hover:bg-brand-hover cursor-pointer"
                    >
                      Save Booking
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowWalkInForm(false)}
                      className="min-h-[44px] px-4 rounded-lg border border-border-hairline text-sm font-medium text-ink hover:bg-surface-muted cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {filteredAppointments.length === 0 ? (
                <div className="rounded-xl border border-border-hairline bg-surface p-10 text-center">
                  <p className="text-sm font-medium text-ink">
                    No matching appointments found.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('All');
                      setSearchQuery('');
                    }}
                    className="mt-3 text-sm font-medium text-brand hover:underline cursor-pointer"
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredAppointments.map((appt) => (
                    <article
                      key={appt.id}
                      className="rounded-xl border border-border-hairline bg-surface p-5"
                    >
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-semibold text-ink">
                              {appt.customerName}
                            </h3>
                            <span className="text-xs text-ink-muted tabular-nums">
                              · {appt.id} · {appt.source}
                            </span>
                          </div>
                          <p className="text-sm text-ink-muted tabular-nums">
                            {formatDisplayDate(appt.date)} at {appt.timeSlot} ·{' '}
                            <a
                              href={`tel:${appt.customerPhone}`}
                              className="text-ink hover:text-brand underline-offset-2 hover:underline"
                            >
                              {appt.customerPhone}
                            </a>
                          </p>
                          <p className="text-sm text-ink pt-1">
                            {appt.services.map((s) => `${s.name} (${formatINR(s.price)})`).join(', ')}
                          </p>
                          {appt.notes && (
                            <p className="text-xs text-ink-muted pt-0.5">
                              Note: {appt.notes}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
                          <span className="text-lg font-semibold text-brand tabular-nums">
                            {formatINR(appt.totalAmount)}
                          </span>

                          <div className="flex flex-wrap items-center gap-2">
                            <label className="sr-only" htmlFor={`status-${appt.id}`}>
                              Status for {appt.customerName}
                            </label>
                            <select
                              id={`status-${appt.id}`}
                              value={appt.status}
                              onChange={(e) => {
                                onUpdateAppointmentStatus(
                                  appt.id,
                                  e.target.value as AppointmentStatus
                                );
                                showToast(`${appt.id} marked ${e.target.value}.`);
                              }}
                              className={`min-h-[40px] rounded-lg border border-border-hairline bg-canvas px-3 py-1.5 text-xs focus:border-brand focus:outline-none ${statusStyle(
                                appt.status
                              )}`}
                            >
                              {STATUS_OPTIONS.map((opt) => (
                                <option key={opt} value={opt} className="text-ink">
                                  {opt}
                                </option>
                              ))}
                            </select>

                            <a
                              href={`tel:${appt.customerPhone}`}
                              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-border-hairline bg-canvas px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface-muted"
                            >
                              <Phone className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                              <span>Call</span>
                            </a>

                            <a
                              href={buildCustomerReplyUrl(appt, settings)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-whatsapp/25 bg-[#f0f9f3] px-3 py-1.5 text-xs font-medium text-whatsapp hover:bg-[#e1f4e7]"
                            >
                              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>WhatsApp</span>
                            </a>

                            {confirmDeleteApptId === appt.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteAppointment(appt.id);
                                    setConfirmDeleteApptId(null);
                                    showToast(`Deleted ${appt.id}.`);
                                  }}
                                  className="min-h-[40px] rounded-lg bg-red-700 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteApptId(null)}
                                  className="min-h-[40px] rounded-lg border border-border-hairline px-2.5 py-1.5 text-xs text-ink-muted cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteApptId(appt.id)}
                                aria-label={`Delete appointment ${appt.id}`}
                                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-border-hairline bg-canvas text-ink-muted hover:text-red-700 hover:border-red-200 transition-colors cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SERVICE PRICES */}
          {tab === 'prices' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowAddService((v) => !v)}
                    className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-brand hover:bg-brand-hover px-4 py-2 text-sm font-semibold text-white cursor-pointer"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Add Service</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveAllPrices}
                    disabled={!hasUnsavedPriceEdits}
                    className={`min-h-[44px] inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                      hasUnsavedPriceEdits
                        ? 'border-whatsapp bg-whatsapp text-white hover:bg-whatsapp-hover'
                        : 'border-border-hairline bg-surface text-ink-muted cursor-not-allowed'
                    }`}
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>Save All Changes</span>
                  </button>
                </div>

                {confirmResetPrices ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-ink-muted">Reset all defaults?</span>
                    <button
                      type="button"
                      onClick={() => {
                        onResetDefaultPrices();
                        setPriceDrafts({});
                        setDurationDrafts({});
                        setConfirmResetPrices(false);
                        showToast('Restored default prices.');
                      }}
                      className="min-h-[40px] rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      Yes, Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetPrices(false)}
                      className="min-h-[40px] rounded-lg border border-border-hairline px-3 py-1.5 text-xs text-ink cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmResetPrices(true)}
                    className="min-h-[42px] inline-flex items-center gap-1.5 rounded-lg border border-border-hairline bg-surface px-3.5 py-2 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset Defaults</span>
                  </button>
                )}
              </div>

              {showAddService && (
                <form
                  onSubmit={handleCreateService}
                  className="rounded-xl border border-border-hairline bg-surface p-5 space-y-4"
                >
                  <h3 className="font-display text-2xl font-semibold text-ink">
                    Add New Service
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Service name"
                      value={newServiceName}
                      onChange={(e) => setNewServiceName(e.target.value)}
                      className="min-h-[44px] rounded-lg border border-border-hairline bg-canvas px-3.5 text-sm text-ink focus:border-brand focus:outline-none"
                    />
                    <select
                      value={newServiceCategory}
                      onChange={(e) =>
                        setNewServiceCategory(e.target.value as ServiceCategory)
                      }
                      className="min-h-[44px] rounded-lg border border-border-hairline bg-canvas px-3.5 text-sm text-ink focus:border-brand focus:outline-none"
                    >
                      {CATEGORY_OPTIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      required
                      min="0"
                      placeholder="Price (₹)"
                      value={newServicePrice}
                      onChange={(e) => setNewServicePrice(e.target.value)}
                      className="min-h-[44px] rounded-lg border border-border-hairline bg-canvas px-3.5 text-sm text-ink tabular-nums focus:border-brand focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Duration (e.g. 30 min)"
                      value={newServiceDuration}
                      onChange={(e) => setNewServiceDuration(e.target.value)}
                      className="min-h-[44px] rounded-lg border border-border-hairline bg-canvas px-3.5 text-sm text-ink focus:border-brand focus:outline-none"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Short description shown on the service card"
                    value={newServiceDesc}
                    onChange={(e) => setNewServiceDesc(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-border-hairline bg-canvas px-3.5 text-sm text-ink focus:border-brand focus:outline-none"
                  />
                  <div className="flex gap-2.5">
                    <button
                      type="submit"
                      className="min-h-[44px] px-5 rounded-lg bg-brand text-white text-sm font-semibold hover:bg-brand-hover cursor-pointer"
                    >
                      Add to Menu
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddService(false)}
                      className="min-h-[44px] px-4 rounded-lg border border-border-hairline text-sm text-ink cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="rounded-xl border border-border-hairline bg-surface divide-y divide-border-hairline overflow-hidden">
                {services.map((service) => {
                  const draftPrice = priceDrafts[service.id] ?? String(service.price);
                  const draftDuration = durationDrafts[service.id] ?? service.duration;
                  const isDirty =
                    draftPrice !== String(service.price) ||
                    draftDuration !== service.duration;

                  return (
                    <div
                      key={service.id}
                      className="p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-semibold text-ink truncate">
                            {service.name}
                          </h3>
                          <span className="text-xs text-ink-muted shrink-0">
                            · {service.category}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-ink-muted line-clamp-1">
                          {service.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <div className="flex items-center">
                          <label htmlFor={`price-${service.id}`} className="sr-only">
                            Price for {service.name}
                          </label>
                          <span className="min-h-[42px] inline-flex items-center px-2.5 rounded-l-lg border border-r-0 border-border-hairline bg-surface-muted text-sm font-medium text-ink-muted">
                            ₹
                          </span>
                          <input
                            id={`price-${service.id}`}
                            type="number"
                            min="0"
                            step="10"
                            value={draftPrice}
                            onChange={(e) =>
                              setPriceDrafts((prev) => ({
                                ...prev,
                                [service.id]: e.target.value,
                              }))
                            }
                            className="min-h-[42px] w-24 rounded-r-lg border border-border-hairline bg-canvas px-3 text-sm font-semibold text-ink tabular-nums focus:border-brand focus:outline-none"
                          />
                        </div>

                        <div>
                          <label htmlFor={`dur-${service.id}`} className="sr-only">
                            Duration for {service.name}
                          </label>
                          <input
                            id={`dur-${service.id}`}
                            type="text"
                            value={draftDuration}
                            onChange={(e) =>
                              setDurationDrafts((prev) => ({
                                ...prev,
                                [service.id]: e.target.value,
                              }))
                            }
                            className="min-h-[42px] w-24 rounded-lg border border-border-hairline bg-canvas px-3 text-xs text-ink tabular-nums focus:border-brand focus:outline-none"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSaveServiceRow(service)}
                          className={`min-h-[42px] px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            isDirty
                              ? 'bg-brand text-white hover:bg-brand-hover'
                              : 'border border-border-hairline bg-canvas text-ink hover:bg-surface-muted'
                          }`}
                        >
                          Save
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            onUpdateService(service.id, {
                              available: !service.available,
                            });
                            showToast(
                              `${service.name} ${
                                service.available ? 'hidden from' : 'shown on'
                              } menu.`
                            );
                          }}
                          className={`min-h-[42px] px-3 rounded-lg border text-xs font-medium cursor-pointer ${
                            service.available
                              ? 'border-whatsapp/25 bg-[#f0f9f3] text-whatsapp'
                              : 'border-border-hairline bg-surface-muted text-ink-muted'
                          }`}
                        >
                          {service.available ? 'Active' : 'Hidden'}
                        </button>

                        {confirmDeleteServiceId === service.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteService(service.id);
                                setConfirmDeleteServiceId(null);
                                showToast(`Removed ${service.name}.`);
                              }}
                              className="min-h-[42px] rounded-lg bg-red-700 px-2.5 text-xs font-semibold text-white cursor-pointer"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteServiceId(null)}
                              className="min-h-[42px] rounded-lg border border-border-hairline px-2 text-xs text-ink-muted cursor-pointer"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteServiceId(service.id)}
                            aria-label={`Delete ${service.name}`}
                            className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-lg border border-border-hairline bg-canvas text-ink-muted hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SALON SETTINGS */}
          {tab === 'settings' && (
            <form
              onSubmit={handleSaveSettings}
              className="rounded-xl border border-border-hairline bg-surface p-5 md:p-6 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-ink mb-1.5">
                    Parlour Name
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.name}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className="min-h-[46px] w-full rounded-lg border border-border-hairline bg-canvas px-4 text-sm text-ink focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink mb-1.5">
                    Call &amp; WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={settingsDraft.phone}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    className="min-h-[46px] w-full rounded-lg border border-border-hairline bg-canvas px-4 text-sm text-ink tabular-nums focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink mb-1.5">
                    Opening Hours Display
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.hoursLabel}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({
                        ...prev,
                        hoursLabel: e.target.value,
                      }))
                    }
                    className="min-h-[46px] w-full rounded-lg border border-border-hairline bg-canvas px-4 text-sm text-ink focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink mb-1.5">
                    Owner Admin PIN
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={settingsDraft.adminPin}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({
                        ...prev,
                        adminPin: e.target.value,
                      }))
                    }
                    className="min-h-[46px] w-full rounded-lg border border-border-hairline bg-canvas px-4 text-sm text-ink tabular-nums focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-ink mb-1.5">
                  Salon Note / Visit Guidance
                </label>
                <textarea
                  rows={3}
                  value={settingsDraft.addressNote}
                  onChange={(e) =>
                    setSettingsDraft((prev) => ({
                      ...prev,
                      addressNote: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-border-hairline bg-canvas px-4 py-3 text-sm text-ink focus:border-brand focus:outline-none resize-none"
                />
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="min-h-[48px] px-6 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Save Salon Info
                </button>
                <button
                  type="button"
                  onClick={() => setSettingsDraft(settings)}
                  className="min-h-[48px] px-5 rounded-lg border border-border-hairline bg-canvas hover:bg-surface-muted text-ink text-sm font-medium transition-colors cursor-pointer"
                >
                  Cancel Changes
                </button>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
