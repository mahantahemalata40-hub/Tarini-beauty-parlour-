import { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Copy,
  MessageCircle,
  Phone,
  CheckCircle2,
} from 'lucide-react';
import { TIME_SLOTS } from '../data/defaults';
import type { Appointment, SalonSettings, ServiceItem } from '../types';
import {
  buildWhatsAppBookingUrl,
  buildWhatsAppMessage,
  cleanDigits,
  formatDisplayDate,
  formatINR,
  formatTotalDuration,
  getTodayISO,
  getUpcomingDates,
} from '../utils/salon';

interface BookingSectionProps {
  services: ServiceItem[];
  selectedServiceIds: string[];
  settings: SalonSettings;
  onToggleService: (serviceId: string) => void;
  onCreateAppointment: (
    data: Omit<Appointment, 'id' | 'createdAt' | 'status'>
  ) => Appointment;
  onClearSelectedServices: () => void;
}

export default function BookingSection({
  services,
  selectedServiceIds,
  settings,
  onToggleService,
  onCreateAppointment,
  onClearSelectedServices,
}: BookingSectionProps) {
  const quickDates = useMemo(() => getUpcomingDates(7), []);
  const availableServices = useMemo(
    () => services.filter((s) => s.available),
    [services]
  );

  const [date, setDate] = useState<string>(() => getTodayISO());
  const [timeSlot, setTimeSlot] = useState<string>('11:00 AM');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [lastBooking, setLastBooking] = useState<{
    appointment: Appointment;
    waUrl: string;
    message: string;
  } | null>(null);

  const selectedServices = useMemo(
    () => availableServices.filter((s) => selectedServiceIds.includes(s.id)),
    [availableServices, selectedServiceIds]
  );

  const totalAmount = useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.price, 0),
    [selectedServices]
  );

  const totalDuration = useMemo(
    () => formatTotalDuration(selectedServices),
    [selectedServices]
  );

  const previewMessage = useMemo(
    () =>
      buildWhatsAppMessage({
        salonName: settings.name,
        customerName,
        customerPhone,
        services: selectedServices.map((s) => ({ name: s.name, price: s.price })),
        date,
        timeSlot,
        notes,
      }),
    [settings.name, customerName, customerPhone, selectedServices, date, timeSlot, notes]
  );

  const previewWaUrl = useMemo(
    () => buildWhatsAppBookingUrl(settings, previewMessage),
    [settings, previewMessage]
  );

  const phoneDigits = cleanDigits(customerPhone);
  const isFormValid =
    selectedServices.length > 0 &&
    customerName.trim().length >= 2 &&
    phoneDigits.length >= 10 &&
    Boolean(date) &&
    Boolean(timeSlot);

  const handleConfirmAndSave = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (selectedServices.length === 0) {
      e.preventDefault();
      setError('Please select at least one service to book.');
      return;
    }
    if (customerName.trim().length < 2) {
      e.preventDefault();
      setError('Please enter your full name.');
      return;
    }
    if (phoneDigits.length < 10) {
      e.preventDefault();
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!date) {
      e.preventDefault();
      setError('Please pick a preferred appointment date.');
      return;
    }

    setError('');
    const created = onCreateAppointment({
      customerName: customerName.trim(),
      customerPhone: phoneDigits,
      services: selectedServices.map((s) => ({
        id: s.id,
        name: s.name,
        price: s.price,
      })),
      totalAmount,
      date,
      timeSlot,
      notes: notes.trim(),
      source: 'WhatsApp',
    });

    const finalMsg = buildWhatsAppMessage({
      salonName: settings.name,
      bookingId: created.id,
      customerName: created.customerName,
      customerPhone: created.customerPhone,
      services: created.services,
      date: created.date,
      timeSlot: created.timeSlot,
      notes: created.notes,
    });

    const finalUrl = buildWhatsAppBookingUrl(settings, finalMsg);
    setLastBooking({ appointment: created, waUrl: finalUrl, message: finalMsg });
  };

  const handleSaveOnly = () => {
    if (selectedServices.length === 0) {
      setError('Please select at least one service to book.');
      return;
    }
    if (customerName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (phoneDigits.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!date) {
      setError('Please pick a preferred appointment date.');
      return;
    }

    setError('');
    const created = onCreateAppointment({
      customerName: customerName.trim(),
      customerPhone: phoneDigits,
      services: selectedServices.map((s) => ({
        id: s.id,
        name: s.name,
        price: s.price,
      })),
      totalAmount,
      date,
      timeSlot,
      notes: notes.trim(),
      source: 'WhatsApp',
    });

    const finalMsg = buildWhatsAppMessage({
      salonName: settings.name,
      bookingId: created.id,
      customerName: created.customerName,
      customerPhone: created.customerPhone,
      services: created.services,
      date: created.date,
      timeSlot: created.timeSlot,
      notes: created.notes,
    });

    setLastBooking({
      appointment: created,
      waUrl: buildWhatsAppBookingUrl(settings, finalMsg),
      message: finalMsg,
    });
  };

  const handleCopyMessage = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleStartNew = () => {
    setLastBooking(null);
    setCustomerName('');
    setCustomerPhone('');
    setNotes('');
    setError('');
    onClearSelectedServices();
  };

  return (
    <section
      id="booking"
      className="w-full border-t border-border-hairline bg-surface-muted/55 py-14 md:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="max-w-2xl pb-8">
          <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-ink text-balance">
            Book Your Appointment
          </h2>
          <p className="mt-2 text-base text-ink-muted">
            Select your services, choose a date and time between{' '}
            <span className="font-medium text-ink">{settings.hoursLabel}</span>, and send your request directly to WhatsApp{' '}
            <span className="font-medium text-ink tabular-nums">{settings.phone}</span>.
          </p>
        </div>

        {lastBooking ? (
          <div className="rounded-xl border border-border-hairline bg-surface p-6 md:p-8 max-w-2xl">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-6 w-6 text-whatsapp shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h3 className="font-display text-2xl md:text-3xl font-semibold text-ink">
                  Booking Request Saved
                </h3>
                <p className="mt-1 text-sm text-ink-muted">
                  Reference{' '}
                  <span className="font-semibold text-ink tabular-nums">
                    {lastBooking.appointment.id}
                  </span>{' '}
                  · {formatDisplayDate(lastBooking.appointment.date)} at{' '}
                  {lastBooking.appointment.timeSlot}
                </p>
              </div>
            </div>

            <div className="mt-6 border-y border-border-hairline py-4 space-y-2">
              {lastBooking.appointment.services.map((s) => (
                <div key={s.id} className="flex items-center justify-between text-sm">
                  <span className="text-ink">{s.name}</span>
                  <span className="font-medium text-ink tabular-nums">
                    {formatINR(s.price)}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between pt-3 border-t border-border-hairline/70 text-base font-semibold">
                <span className="text-ink">Total Estimate</span>
                <span className="text-brand tabular-nums">
                  {formatINR(lastBooking.appointment.totalAmount)}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <a
                href={lastBooking.waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[52px] flex-1 px-5 py-3 rounded-lg bg-whatsapp hover:bg-whatsapp-hover text-white text-sm md:text-base font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Send on WhatsApp ({settings.phone})</span>
              </a>
              <button
                type="button"
                onClick={() => handleCopyMessage(lastBooking.message)}
                className="min-h-[52px] px-5 py-3 rounded-lg border border-border-hairline bg-surface hover:bg-surface-muted text-ink text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-whatsapp" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy Message</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-2">
              <a
                href={`tel:${settings.phone}`}
                className="inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline tabular-nums"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                Call {settings.phone}
              </a>
              <button
                type="button"
                onClick={handleStartNew}
                className="text-sm font-medium text-ink-muted hover:text-ink underline cursor-pointer"
              >
                Book another appointment
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left column: Easy step-by-step selectors */}
            <div className="lg:col-span-7 space-y-8">
              {/* Step 1: Select Services */}
              <div className="rounded-xl border border-border-hairline bg-surface p-5 md:p-6">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <h3 className="font-display text-2xl font-semibold text-ink">
                    1. Choose Services
                  </h3>
                  <span className="text-xs font-medium text-ink-muted tabular-nums">
                    {selectedServices.length} selected
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {availableServices.map((service) => {
                    const checked = selectedServiceIds.includes(service.id);
                    return (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => {
                          setError('');
                          onToggleService(service.id);
                        }}
                        aria-pressed={checked}
                        className={`min-h-[56px] w-full flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                          checked
                            ? 'border-brand bg-brand-soft/80 text-ink'
                            : 'border-border-hairline bg-canvas hover:bg-surface-muted text-ink'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                              checked
                                ? 'border-brand bg-brand text-white'
                                : 'border-ink-muted/40 bg-surface'
                            }`}
                          >
                            {checked && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                          </span>
                          <span className="truncate text-sm font-medium">
                            {service.name}
                          </span>
                        </div>
                        <span className="text-sm font-semibold text-brand tabular-nums shrink-0">
                          {formatINR(service.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Select Date & Time */}
              <div className="rounded-xl border border-border-hairline bg-surface p-5 md:p-6">
                <h3 className="font-display text-2xl font-semibold text-ink mb-4">
                  2. Pick Date &amp; Time
                </h3>

                {/* Mobile-friendly horizontal quick date scroller */}
                <div className="mb-4">
                  <label className="flex items-center gap-2 text-xs font-medium text-ink-muted mb-2.5">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Quick Dates</span>
                  </label>
                  <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                    {quickDates.map((d) => {
                      const active = date === d.iso;
                      return (
                        <button
                          key={d.iso}
                          type="button"
                          onClick={() => {
                            setError('');
                            setDate(d.iso);
                          }}
                          className={`min-h-[64px] min-w-[68px] flex flex-col items-center justify-center rounded-lg border px-2.5 py-2 transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                            active
                              ? 'border-brand bg-brand text-white'
                              : 'border-border-hairline bg-canvas text-ink hover:bg-surface-muted'
                          }`}
                        >
                          <span
                            className={`text-[11px] font-medium ${
                              active ? 'text-white/85' : 'text-ink-muted'
                            }`}
                          >
                            {d.weekday}
                          </span>
                          <span className="text-base font-semibold tabular-nums leading-tight mt-0.5">
                            {d.dayNum}
                          </span>
                          <span
                            className={`text-[11px] ${
                              active ? 'text-white/85' : 'text-ink-muted'
                            }`}
                          >
                            {d.monthShort}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom date input */}
                <div className="mb-6">
                  <label
                    htmlFor="booking-date"
                    className="block text-xs font-medium text-ink-muted mb-1.5"
                  >
                    Or choose any date
                  </label>
                  <input
                    id="booking-date"
                    type="date"
                    min={getTodayISO()}
                    value={date}
                    onChange={(e) => {
                      setError('');
                      setDate(e.target.value);
                    }}
                    className="min-h-[48px] w-full sm:w-auto sm:min-w-[240px] rounded-lg border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink tabular-nums focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                  />
                </div>

                {/* Time Slots (10 AM to 6 PM) */}
                <div>
                  <label className="flex items-center gap-2 text-xs font-medium text-ink-muted mb-2.5">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Available Slots ({settings.hoursLabel})</span>
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {TIME_SLOTS.map((slot) => {
                      const active = timeSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setTimeSlot(slot)}
                          className={`min-h-[48px] px-3 py-2.5 rounded-lg border text-sm font-medium tabular-nums transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                            active
                              ? 'border-brand bg-brand text-white'
                              : 'border-border-hairline bg-canvas text-ink hover:bg-surface-muted'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Step 3: Customer Details */}
              <div className="rounded-xl border border-border-hairline bg-surface p-5 md:p-6">
                <h3 className="font-display text-2xl font-semibold text-ink mb-4">
                  3. Your Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="customer-name"
                      className="block text-sm font-medium text-ink mb-1.5"
                    >
                      Your Name
                    </label>
                    <input
                      id="customer-name"
                      type="text"
                      placeholder="Enter your name"
                      value={customerName}
                      onChange={(e) => {
                        setError('');
                        setCustomerName(e.target.value);
                      }}
                      className="min-h-[48px] w-full rounded-lg border border-border-hairline bg-canvas px-4 py-2.5 text-base text-ink placeholder:text-ink-muted/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="customer-phone"
                      className="block text-sm font-medium text-ink mb-1.5"
                    >
                      Mobile Number
                    </label>
                    <input
                      id="customer-phone"
                      type="tel"
                      inputMode="numeric"
                      placeholder="10-digit mobile number"
                      value={customerPhone}
                      onChange={(e) => {
                        setError('');
                        setCustomerPhone(e.target.value);
                      }}
                      className="min-h-[48px] w-full rounded-lg border border-border-hairline bg-canvas px-4 py-2.5 text-base text-ink tabular-nums placeholder:text-ink-muted/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="booking-notes"
                    className="block text-sm font-medium text-ink mb-1.5"
                  >
                    Notes <span className="font-normal text-ink-muted">(optional)</span>
                  </label>
                  <textarea
                    id="booking-notes"
                    rows={2}
                    placeholder="Saree draping, bridal preference, or any special request"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-lg border border-border-hairline bg-canvas px-4 py-3 text-base text-ink placeholder:text-ink-muted/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Right column: Sticky booking summary */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24">
              <div className="rounded-xl border border-border-hairline bg-surface p-5 md:p-6">
                <h3 className="font-display text-2xl font-semibold text-ink">
                  Booking Summary
                </h3>
                <p className="mt-1 text-xs text-ink-muted tabular-nums">
                  {formatDisplayDate(date)} · {timeSlot}
                </p>

                <div className="mt-5 border-y border-border-hairline py-4">
                  {selectedServices.length === 0 ? (
                    <p className="text-sm text-ink-muted py-2">
                      Select one or more services to see your itemized estimate.
                    </p>
                  ) : (
                    <ul className="space-y-2.5">
                      {selectedServices.map((s) => (
                        <li
                          key={s.id}
                          className="flex items-center justify-between gap-3 text-sm"
                        >
                          <span className="text-ink truncate">{s.name}</span>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="font-medium text-ink tabular-nums">
                              {formatINR(s.price)}
                            </span>
                            <button
                              type="button"
                              onClick={() => onToggleService(s.id)}
                              className="text-xs text-ink-muted hover:text-brand cursor-pointer"
                              aria-label={`Remove ${s.name}`}
                            >
                              Remove
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-ink-muted">
                    <span>Estimated duration</span>
                    <span className="tabular-nums">{totalDuration}</span>
                  </div>
                  <div className="flex items-center justify-between text-lg font-semibold">
                    <span className="text-ink">Total Estimate</span>
                    <span className="text-brand tabular-nums">
                      {formatINR(totalAmount)}
                    </span>
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800"
                  >
                    {error}
                  </p>
                )}

                <div className="mt-6 space-y-3">
                  {/* Primary large WhatsApp booking button */}
                  <a
                    href={isFormValid ? previewWaUrl : '#booking'}
                    target={isFormValid ? '_blank' : undefined}
                    rel={isFormValid ? 'noopener noreferrer' : undefined}
                    onClick={handleConfirmAndSave}
                    className="min-h-[54px] w-full px-5 py-3.5 rounded-lg bg-whatsapp hover:bg-whatsapp-hover text-white text-base font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-whatsapp"
                  >
                    <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>Book via WhatsApp</span>
                  </a>

                  {/* Save request directly in dashboard */}
                  <button
                    type="button"
                    onClick={handleSaveOnly}
                    className="min-h-[48px] w-full px-5 py-3 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                  >
                    Confirm &amp; Get Booking Ref
                  </button>

                  {/* Click-to-call button */}
                  <a
                    href={`tel:${settings.phone}`}
                    className="min-h-[48px] w-full px-5 py-3 rounded-lg border border-border-hairline bg-canvas hover:bg-surface-muted text-ink text-sm font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <Phone className="h-4 w-4 text-brand shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">Call {settings.phone}</span>
                  </a>
                </div>

                <p className="mt-4 text-xs text-ink-muted leading-relaxed">
                  WhatsApp messages go directly to{' '}
                  <span className="font-medium text-ink tabular-nums">
                    {settings.phone}
                  </span>
                  . Pay comfortably at the parlour after your service.
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
