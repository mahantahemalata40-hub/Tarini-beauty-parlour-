import { CalendarCheck, MessageCircle, Phone } from 'lucide-react';
import type { SalonSettings } from '../types';
import { buildQuickWhatsAppUrl, formatINR } from '../utils/salon';

interface MobileBottomBarProps {
  settings: SalonSettings;
  selectedCount: number;
  selectedTotal: number;
  onBookClick: () => void;
}

export default function MobileBottomBar({
  settings,
  selectedCount,
  selectedTotal,
  onBookClick,
}: MobileBottomBarProps) {
  const waQuickUrl = buildQuickWhatsAppUrl(settings);

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden h-14 border-t border-border-hairline bg-surface/95 backdrop-blur-md px-3 flex items-center gap-2"
      aria-label="Quick booking bar"
    >
      <a
        href={`tel:${settings.phone}`}
        className="h-10 min-w-[74px] px-3 rounded-lg border border-border-hairline bg-canvas text-ink text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
      >
        <Phone className="h-4 w-4 text-brand shrink-0" aria-hidden="true" />
        <span>Call</span>
      </a>

      <a
        href={waQuickUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="h-10 px-3 rounded-lg border border-whatsapp/25 bg-[#f0f9f3] text-whatsapp text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
      >
        <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>WhatsApp</span>
      </a>

      <button
        type="button"
        onClick={onBookClick}
        className="h-10 flex-1 px-4 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap truncate"
      >
        <CalendarCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="truncate tabular-nums">
          {selectedCount > 0
            ? `Book (${selectedCount}) · ${formatINR(selectedTotal)}`
            : 'Book Now'}
        </span>
      </button>
    </div>
  );
}
