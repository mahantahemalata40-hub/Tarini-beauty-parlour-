import type { ActiveView } from '../types';

interface HeaderProps {
  salonName: string;
  activeView: ActiveView;
  onNavigateView: (view: ActiveView) => void;
  onBookClick: () => void;
}

export default function Header({
  salonName,
  activeView,
  onNavigateView,
  onBookClick,
}: HeaderProps) {
  const handleSectionLink = (sectionId: string) => {
    if (activeView !== 'storefront') {
      onNavigateView('storefront');
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 h-14 md:h-[68px] w-full border-b border-border-hairline bg-canvas/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 md:gap-8 px-4 md:px-6">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => {
            onNavigateView('storefront');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-xl md:text-2xl font-semibold tracking-tight text-ink whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
        >
          {salonName}
        </button>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-muted"
        >
          <button
            type="button"
            onClick={() => handleSectionLink('services')}
            className="whitespace-nowrap shrink-0 cursor-pointer border-b border-transparent py-1 transition-colors hover:border-brand hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
          >
            Services
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('booking')}
            className="whitespace-nowrap shrink-0 cursor-pointer border-b border-transparent py-1 transition-colors hover:border-brand hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
          >
            Booking
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('hours')}
            className="whitespace-nowrap shrink-0 cursor-pointer border-b border-transparent py-1 transition-colors hover:border-brand hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
          >
            Hours
          </button>
          <button
            type="button"
            onClick={() => {
              onNavigateView(activeView === 'admin' ? 'storefront' : 'admin');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`whitespace-nowrap shrink-0 cursor-pointer border-b py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand ${
              activeView === 'admin'
                ? 'border-brand text-brand font-semibold'
                : 'border-transparent hover:border-brand hover:text-ink'
            }`}
          >
            {activeView === 'admin' ? 'View Site' : 'Admin'}
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {activeView === 'admin' ? (
            <button
              type="button"
              onClick={() => {
                onNavigateView('storefront');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="min-h-[40px] px-4 py-2 text-xs md:text-sm font-medium text-white bg-brand hover:bg-brand-hover rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              Back to Site
            </button>
          ) : (
            <button
              type="button"
              onClick={onBookClick}
              className="min-h-[40px] px-4 md:px-5 py-2 text-xs md:text-sm font-medium text-white bg-brand hover:bg-brand-hover rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              Book Now
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
