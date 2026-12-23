import { Clock, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import type { SalonSettings } from '../types';
import { buildQuickWhatsAppUrl, isSalonOpenNow } from '../utils/salon';

interface HoursAndFooterProps {
  settings: SalonSettings;
  onOpenAdmin: () => void;
}

export default function HoursAndFooter({
  settings,
  onOpenAdmin,
}: HoursAndFooterProps) {
  const openNow = isSalonOpenNow(settings.openTime, settings.closeTime);
  const waQuickUrl = buildQuickWhatsAppUrl(settings);

  return (
    <>
      <section
        id="hours"
        className="w-full border-t border-border-hairline bg-canvas py-14 md:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-6">
              <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-ink text-balance">
                Opening Hours &amp; Direct Booking
              </h2>
              <p className="mt-3 text-base leading-relaxed text-ink-muted max-w-lg">
                {settings.addressNote}
              </p>

              <div className="mt-7 flex flex-col sm:flex-row gap-3">
                <a
                  href={`tel:${settings.phone}`}
                  className="min-h-[52px] px-6 py-3 rounded-lg bg-brand hover:bg-brand-hover text-white text-base font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Phone className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="tabular-nums">Call {settings.phone}</span>
                </a>
                <a
                  href={waQuickUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[52px] px-6 py-3 rounded-lg bg-whatsapp hover:bg-whatsapp-hover text-white text-base font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>WhatsApp Us</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-xl border border-border-hairline bg-surface p-6">
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-border-hairline">
                  <div className="flex items-center gap-2.5">
                    <Clock className="h-5 w-5 text-brand shrink-0" aria-hidden="true" />
                    <h3 className="font-display text-2xl font-semibold text-ink">
                      Salon Schedule
                    </h3>
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      openNow ? 'text-whatsapp' : 'text-ink-muted'
                    }`}
                  >
                    {openNow ? 'Open right now' : 'Closed · Opens 10 AM'}
                  </span>
                </div>

                <dl className="divide-y divide-border-hairline/70 text-sm">
                  <div className="flex items-center justify-between py-3.5">
                    <dt className="font-medium text-ink">{settings.daysLabel}</dt>
                    <dd className="font-semibold text-brand tabular-nums">
                      {settings.hoursLabel}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-3.5">
                    <dt className="text-ink-muted">Phone &amp; WhatsApp</dt>
                    <dd>
                      <a
                        href={`tel:${settings.phone}`}
                        className="font-semibold text-ink hover:text-brand tabular-nums"
                      >
                        {settings.phone}
                      </a>
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-3.5">
                    <dt className="text-ink-muted">Last Appointment Slot</dt>
                    <dd className="font-medium text-ink tabular-nums">5:00 PM</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="w-full border-t border-border-hairline bg-surface pb-20 md:pb-8 pt-8">
        <div className="mx-auto max-w-6xl px-4 md:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="font-display text-xl font-semibold text-ink">
              {settings.name}
            </p>
            <p className="mt-1 text-xs text-ink-muted tabular-nums">
              © {new Date().getFullYear()} {settings.name} · Open {settings.hoursLabel} · {settings.phone}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              onOpenAdmin();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-border-hairline bg-canvas px-4 py-2 text-sm font-medium text-ink hover:bg-surface-muted transition-colors cursor-pointer whitespace-nowrap"
          >
            <ShieldCheck className="h-4 w-4 text-brand shrink-0" aria-hidden="true" />
            <span>Admin Dashboard</span>
          </button>
        </div>
      </footer>
    </>
  );
}
