import type { Appointment, SalonSettings, ServiceItem } from '../types';

export function formatINR(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `₹${safeAmount.toLocaleString('en-IN')}`;
}

export function cleanDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function normalizeWhatsAppDigits(raw: string): string {
  const digits = cleanDigits(raw);
  if (digits.length === 10) return `91${digits}`;
  return digits || '917735748330';
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export interface QuickDateOption {
  iso: string;
  weekday: string;
  dayNum: string;
  monthShort: string;
  isToday: boolean;
}

export function getUpcomingDates(count = 7): QuickDateOption[] {
  const options: QuickDateOption[] = [];
  const today = new Date();
  for (let i = 0; i < count; i += 1) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    options.push({
      iso,
      weekday: i === 0 ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short' }),
      dayNum: String(d.getDate()),
      monthShort: d.toLocaleDateString('en-IN', { month: 'short' }),
      isToday: i === 0,
    });
  }
  return options;
}

export function formatDisplayDate(iso: string): string {
  if (!iso) return '';
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return iso;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function isSalonOpenNow(openTime = '10:00', closeTime = '18:00'): boolean {
  const now = new Date();
  const minutesNow = now.getHours() * 60 + now.getMinutes();
  const [oh, om] = openTime.split(':').map(Number);
  const [ch, cm] = closeTime.split(':').map(Number);
  if ([oh, om, ch, cm].some((n) => Number.isNaN(n))) return true;
  return minutesNow >= oh * 60 + om && minutesNow < ch * 60 + cm;
}

export function parseDurationMinutes(duration: string): number {
  const lower = duration.toLowerCase();
  const hrMatch = lower.match(/([\d.]+)\s*hr/);
  if (hrMatch) return Math.round(parseFloat(hrMatch[1]) * 60);
  const minMatch = lower.match(/(\d+)\s*min/);
  if (minMatch) return parseInt(minMatch[1], 10);
  return 30;
}

export function formatTotalDuration(services: ServiceItem[]): string {
  const totalMin = services.reduce((acc, s) => acc + parseDurationMinutes(s.duration), 0);
  if (totalMin === 0) return '0 min';
  const hrs = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  if (hrs === 0) return `${mins} min`;
  if (mins === 0) return `${hrs} ${hrs === 1 ? 'hr' : 'hrs'}`;
  return `${hrs}h ${mins}m`;
}

export function buildWhatsAppMessage(params: {
  salonName: string;
  bookingId?: string;
  customerName: string;
  customerPhone: string;
  services: Array<{ name: string; price: number }>;
  date: string;
  timeSlot: string;
  notes?: string;
}): string {
  const total = params.services.reduce((sum, s) => sum + s.price, 0);
  const lines: string[] = [
    `Hello ${params.salonName},`,
    '',
    'I would like to book an appointment:',
  ];

  if (params.bookingId) {
    lines.push(`Booking Ref: ${params.bookingId}`);
  }

  lines.push(`Name: ${params.customerName.trim() || 'Guest'}`);
  if (params.customerPhone.trim()) {
    lines.push(`Phone: ${params.customerPhone.trim()}`);
  }
  lines.push(`Date: ${formatDisplayDate(params.date)}`);
  lines.push(`Time: ${params.timeSlot}`);
  lines.push('');
  lines.push('Selected Services:');
  if (params.services.length > 0) {
    params.services.forEach((s) => {
      lines.push(`- ${s.name} (${formatINR(s.price)})`);
    });
  } else {
    lines.push('- Consultation / To be selected');
  }
  lines.push('');
  lines.push(`Estimated Total: ${formatINR(total)}`);
  if (params.notes?.trim()) {
    lines.push(`Notes: ${params.notes.trim()}`);
  }
  lines.push('');
  lines.push('Please confirm my slot. Thank you!');

  return lines.join('\n');
}

export function buildWhatsAppBookingUrl(
  settings: SalonSettings,
  message: string
): string {
  const waDigits = normalizeWhatsAppDigits(settings.whatsappNumber || settings.phone);
  return `https://wa.me/${waDigits}?text=${encodeURIComponent(message)}`;
}

export function buildQuickWhatsAppUrl(settings: SalonSettings): string {
  const waDigits = normalizeWhatsAppDigits(settings.whatsappNumber || settings.phone);
  const text = `Hello ${settings.name}, I would like to inquire about booking an appointment.`;
  return `https://wa.me/${waDigits}?text=${encodeURIComponent(text)}`;
}

export function buildCustomerReplyUrl(appointment: Appointment, settings: SalonSettings): string {
  const phoneDigits = normalizeWhatsAppDigits(appointment.customerPhone);
  const serviceNames = appointment.services.map((s) => s.name).join(', ');
  const statusText =
    appointment.status === 'Confirmed'
      ? `Your appointment is CONFIRMED for ${formatDisplayDate(appointment.date)} at ${appointment.timeSlot}.`
      : appointment.status === 'Cancelled'
      ? `Your appointment request for ${formatDisplayDate(appointment.date)} at ${appointment.timeSlot} has been cancelled. Please let us know if you would like to reschedule.`
      : appointment.status === 'Completed'
      ? `Thank you for visiting ${settings.name}! We hope to see you again soon.`
      : `We received your booking request for ${formatDisplayDate(appointment.date)} at ${appointment.timeSlot} and will confirm shortly.`;

  const message = [
    `Hello ${appointment.customerName},`,
    '',
    `Greeting from ${settings.name}.`,
    statusText,
    `Services: ${serviceNames}`,
    `Total: ${formatINR(appointment.totalAmount)}`,
    '',
    `Opening hours: ${settings.hoursLabel}`,
    `Call us: ${settings.phone}`,
  ].join('\n');

  return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(message)}`;
}

export function generateBookingId(): string {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `TBP-${rand}`;
}

export function generateServiceId(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `service-${Date.now()}`;
}
