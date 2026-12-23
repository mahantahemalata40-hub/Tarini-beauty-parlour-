import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { SERVICE_CATEGORIES } from '../data/defaults';
import type { ServiceItem } from '../types';
import { formatINR } from '../utils/salon';
import ServiceVisual from './ServiceVisual';

interface ServicesSectionProps {
  services: ServiceItem[];
  selectedServiceIds: string[];
  onToggleService: (serviceId: string) => void;
  onQuickBookService: (serviceId: string) => void;
}

export default function ServicesSection({
  services,
  selectedServiceIds,
  onToggleService,
  onQuickBookService,
}: ServicesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const visibleServices = services.filter((service) => {
    if (!service.available) return false;
    if (activeCategory === 'All') return true;
    return service.category === activeCategory;
  });

  const selectedCount = selectedServiceIds.length;

  return (
    <section id="services" className="w-full py-14 md:py-20 bg-canvas">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-border-hairline">
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-ink text-balance">
              Services &amp; Price List
            </h2>
            <p className="mt-2 text-base text-ink-muted max-w-xl">
              Tap any service to add it to your booking request. Prices update live from the parlour menu.
            </p>
          </div>

          {/* Interactive segmented filter tabs */}
          <div
            role="tablist"
            aria-label="Filter services by category"
            className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-lg bg-surface-muted p-1 shrink-0"
          >
            {SERVICE_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`min-h-[40px] px-3.5 py-2 text-xs md:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                    isActive
                      ? 'bg-surface text-ink shadow-sm'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {visibleServices.length === 0 ? (
          <div className="mt-10 rounded-xl border border-border-hairline bg-surface p-10 text-center">
            <p className="text-base font-medium text-ink">
              No services available in this category right now.
            </p>
            <button
              type="button"
              onClick={() => setActiveCategory('All')}
              className="mt-4 min-h-[44px] px-5 py-2 rounded-lg bg-brand text-white text-sm font-medium hover:bg-brand-hover transition-colors cursor-pointer"
            >
              Show All Services
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7">
            {visibleServices.map((service) => {
              const isSelected = selectedServiceIds.includes(service.id);
              return (
                <article
                  key={service.id}
                  className={`group flex flex-col overflow-hidden rounded-xl border bg-surface transition-all duration-200 hover:-translate-y-0.5 ${
                    isSelected
                      ? 'border-brand ring-1 ring-brand/25'
                      : 'border-border-hairline'
                  }`}
                >
                  <ServiceVisual
                    src={service.image}
                    alt={`${service.name} at Tarini Beauty Parlour`}
                    motif={service.motif}
                    title={service.name}
                  />

                  <div className="flex flex-1 flex-col p-5">
                    {/* Clean unboxed metadata */}
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs text-ink-muted">
                        <span>{service.category}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className="tabular-nums">{service.duration}</span>
                      </p>
                      <span className="text-lg font-semibold text-brand tabular-nums shrink-0">
                        {formatINR(service.price)}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-2xl font-semibold leading-snug text-ink">
                      {service.name}
                    </h3>

                    <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">
                      {service.description}
                    </p>

                    {/* Large mobile-friendly booking buttons */}
                    <div className="mt-5 grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => onToggleService(service.id)}
                        className={`min-h-[48px] px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                          isSelected
                            ? 'bg-brand-soft text-brand border border-brand/30'
                            : 'bg-surface-muted text-ink hover:bg-border-hairline/70'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>Select</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onQuickBookService(service.id)}
                        className="min-h-[48px] px-3 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {selectedCount > 0 && (
          <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-brand/25 bg-brand-soft px-5 py-4">
            <p className="text-sm font-medium text-ink">
              <span className="font-semibold text-brand tabular-nums">
                {selectedCount} {selectedCount === 1 ? 'service' : 'services'}
              </span>{' '}
              selected for your appointment.
            </p>
            <button
              type="button"
              onClick={() =>
                document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="min-h-[44px] w-full sm:w-auto px-5 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Continue to Booking
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
