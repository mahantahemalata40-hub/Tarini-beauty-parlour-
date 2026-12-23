import { useState } from 'react';
import { Phone, MessageCircle, ArrowDownRight } from 'lucide-react';
import { HERO_IMAGE } from '../data/defaults';
import type { SalonSettings } from '../types';
import { buildQuickWhatsAppUrl, isSalonOpenNow } from '../utils/salon';

interface HeroProps {
  settings: SalonSettings;
  serviceCount: number;
  onBookNow: () => void;
  onExploreServices: () => void;
}

export default function Hero({
  settings,
  serviceCount,
  onBookNow,
  onExploreServices,
}: HeroProps) {
  const [heroError, setHeroError] = useState(false);
  const openNow = isSalonOpenNow(settings.openTime, settings.closeTime);
  const waQuickUrl = buildQuickWhatsAppUrl(settings);

  return (
    <section className="w-full border-b border-border-hairline bg-canvas">
      <div className="w-full border-b border-brand/15 bg-brand-soft px-4 py-2 text-center">
        <p className="mx-auto max-w-6xl text-xs md:text-sm font-medium text-brand">
          All types of makeup items &amp; beauty products are available at the parlour.
        </p>
      </div>
      <div className="mx-auto max-w-6xl px-4 md:px-6 pt-8 pb-10 md:pt-12 md:pb-14">
        {/* Balanced 2-column split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-1 md:py-4">
            <div>
              <p className="text-xs md:text-sm font-medium tracking-wide text-brass mb-4">
                {settings.daysLabel}
                <span className="mx-2 text-border-hairline" aria-hidden="true">·</span>
                {settings.hoursLabel}
                <span className="mx-2 text-border-hairline" aria-hidden="true">·</span>
                <span className={openNow ? 'text-whatsapp' : 'text-ink-muted'}>
                  {openNow ? 'Open now' : 'Opens 10 AM'}
                </span>
              </p>

              <h1 className="font-display text-[clamp(2.35rem,4.6vw,4rem)] font-semibold leading-[1.06] tracking-tight text-ink text-balance">
                Personal beauty care, crafted for your special moments
              </h1>

              <p className="mt-5 max-w-lg text-base leading-relaxed text-ink-muted">
                From crisp haircuts and herbal facials to bridal makeup, party styling, and fine mehndi designs—choose your services and send your booking directly on WhatsApp in seconds.
              </p>
            </div>

            <div className="mt-8 space-y-4">
              {/* Single dominant primary CTA */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={onBookNow}
                  className="min-h-[52px] px-7 py-3.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-base font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  Book Appointment
                </button>
                <button
                  type="button"
                  onClick={onExploreServices}
                  className="min-h-[52px] px-6 py-3.5 rounded-lg border border-border-hairline bg-surface hover:bg-surface-muted text-ink text-base font-medium transition-colors cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  View Prices
                  <ArrowDownRight className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                </button>
              </div>

              {/* Direct mobile-friendly Call & WhatsApp actions */}
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-3 pt-1">
                <a
                  href={`tel:${settings.phone}`}
                  className="min-h-[44px] inline-flex items-center justify-center sm:justify-start gap-2 rounded-lg border border-border-hairline bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink/30 hover:bg-surface-muted whitespace-nowrap shrink-0"
                >
                  <Phone className="h-4 w-4 text-brand shrink-0" aria-hidden="true" />
                  <span className="tabular-nums">Call {settings.phone}</span>
                </a>
                <a
                  href={waQuickUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center justify-center sm:justify-start gap-2 rounded-lg border border-whatsapp/25 bg-[#f0f9f3] px-4 py-2 text-sm font-medium text-whatsapp transition-colors hover:bg-[#e1f4e7] whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>WhatsApp Chat</span>
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[280px] sm:min-h-[360px] lg:min-h-[420px] w-full overflow-hidden rounded-xl border border-border-hairline bg-surface-muted">
              {heroError ? (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#f4eee7] to-[#e9dce0] p-8 text-center">
                  <span className="font-display text-3xl font-semibold text-brand">
                    {settings.name}
                  </span>
                  <span className="mt-2 text-sm text-ink-muted">
                    Bridal Makeup · Hair · Facial · Mehndi
                  </span>
                </div>
              ) : (
                <img
                  src={HERO_IMAGE}
                  alt="Indian bride with refined makeup and gold jewellery at Tarini Beauty Parlour"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroError(true)}
                  className="h-full w-full object-cover object-top"
                />
              )}
            </div>
          </div>
        </div>

        {/* Clean 4-column studio summary strip below hero */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-6 border-t border-border-hairline pt-7">
          <div>
            <p className="text-xs font-medium text-ink-muted">Opening Hours</p>
            <p className="mt-1 text-base md:text-lg font-semibold text-ink tabular-nums">
              {settings.hoursLabel}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-ink-muted">Services Offered</p>
            <p className="mt-1 text-base md:text-lg font-semibold text-ink tabular-nums">
              {serviceCount} Clear Rates
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-ink-muted">Phone &amp; WhatsApp</p>
            <a
              href={`tel:${settings.phone}`}
              className="mt-1 inline-block text-base md:text-lg font-semibold text-brand hover:underline tabular-nums"
            >
              {settings.phone}
            </a>
          </div>
          <div>
            <p className="text-xs font-medium text-ink-muted">Booking Method</p>
            <p className="mt-1 text-base md:text-lg font-semibold text-ink">
              Instant WhatsApp
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
