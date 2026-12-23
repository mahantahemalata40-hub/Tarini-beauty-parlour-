import { useState } from 'react';
import type { ServiceMotif } from '../types';

interface ServiceVisualProps {
  src?: string;
  alt: string;
  motif?: ServiceMotif;
  title: string;
}

function EditorialMotifPlate({ motif, title }: { motif?: ServiceMotif; title: string }) {
  if (motif === 'styling') {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-[#f4eee7] overflow-hidden">
        <svg
          viewBox="0 0 360 270"
          className="h-full w-full"
          role="img"
          aria-label={title}
        >
          <rect width="360" height="270" fill="#f4eee7" />
          <circle cx="180" cy="135" r="88" fill="#ebe1d6" opacity="0.7" />
          {/* Graceful arch frame */}
          <path
            d="M110 218 V126 C110 82 141 52 180 52 C219 52 250 82 250 126 V218"
            fill="none"
            stroke="#9a7b4f"
            strokeWidth="1.25"
            opacity="0.75"
          />
          {/* Stylized flowing silk ribbon / curl lines */}
          <path
            d="M148 92 C192 94, 212 126, 174 152 C142 174, 166 206, 206 196"
            fill="none"
            stroke="#7a2438"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M164 82 C212 88, 228 130, 186 160 C154 182, 182 214, 222 198"
            fill="none"
            stroke="#7a2438"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.55"
          />
          <path
            d="M138 112 C164 114, 176 136, 156 154 C140 168, 152 188, 176 188"
            fill="none"
            stroke="#9a7b4f"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          {/* Delicate comb accent */}
          <g transform="translate(216 74) rotate(24)" stroke="#5d5450" strokeWidth="1.4" strokeLinecap="round">
            <line x1="0" y1="0" x2="0" y2="54" />
            <line x1="0" y1="6" x2="10" y2="6" />
            <line x1="0" y1="14" x2="10" y2="14" />
            <line x1="0" y1="22" x2="10" y2="22" />
            <line x1="0" y1="30" x2="10" y2="30" />
            <line x1="0" y1="38" x2="10" y2="38" />
            <line x1="0" y1="46" x2="10" y2="46" />
          </g>
          <text
            x="180"
            y="246"
            textAnchor="middle"
            fill="#5d5450"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontSize="16"
            letterSpacing="0.06em"
          >
            Signature Styling
          </text>
        </svg>
      </div>
    );
  }

  if (motif === 'party') {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-[#f6edf0] overflow-hidden">
        <svg
          viewBox="0 0 360 270"
          className="h-full w-full"
          role="img"
          aria-label={title}
        >
          <rect width="360" height="270" fill="#f6edf0" />
          <circle cx="180" cy="130" r="90" fill="#ecdbe1" opacity="0.7" />
          {/* Hand mirror silhouette */}
          <ellipse
            cx="180"
            cy="112"
            rx="54"
            ry="66"
            fill="#faf9f6"
            stroke="#7a2438"
            strokeWidth="1.75"
          />
          <ellipse
            cx="180"
            cy="112"
            rx="44"
            ry="55"
            fill="none"
            stroke="#9a7b4f"
            strokeWidth="1"
            opacity="0.75"
          />
          <path d="M172 178 L188 178 L184 220 L176 220 Z" fill="#9a7b4f" opacity="0.85" />
          {/* Soft blush & sheen arcs inside mirror */}
          <circle cx="164" cy="96" r="14" fill="#d8a2ae" opacity="0.45" />
          <circle cx="196" cy="124" r="18" fill="#c78192" opacity="0.28" />
          <path
            d="M158 134 C172 122, 188 100, 202 82"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.8"
          />
          {/* Minimal lipstick tube */}
          <g transform="translate(248 118)">
            <rect x="0" y="34" width="22" height="50" rx="2" fill="#1f1b1a" />
            <rect x="2" y="20" width="18" height="14" fill="#9a7b4f" />
            <path d="M4 20 L4 6 L18 0 L18 20 Z" fill="#7a2438" />
          </g>
          <text
            x="180"
            y="246"
            textAnchor="middle"
            fill="#5d5450"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontSize="16"
            letterSpacing="0.06em"
          >
            Event &amp; Reception Glow
          </text>
        </svg>
      </div>
    );
  }

  if (motif === 'eyebrow') {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-[#f4f0ec] overflow-hidden">
        <svg
          viewBox="0 0 360 270"
          className="h-full w-full"
          role="img"
          aria-label={title}
        >
          <rect width="360" height="270" fill="#f4f0ec" />
          <circle cx="180" cy="128" r="88" fill="#eae2d9" opacity="0.7" />
          {/* Balanced minimal eyebrow arches */}
          <path
            d="M108 118 C126 96, 150 92, 168 108"
            fill="none"
            stroke="#1f1b1a"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M252 118 C234 96, 210 92, 192 108"
            fill="none"
            stroke="#1f1b1a"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Soft symmetrical guide arcs beneath brows */}
          <path
            d="M114 140 C130 128, 148 128, 164 140"
            fill="none"
            stroke="#9a7b4f"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M246 140 C230 128, 212 128, 196 140"
            fill="none"
            stroke="#9a7b4f"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle cx="139" cy="144" r="4.5" fill="#7a2438" opacity="0.75" />
          <circle cx="221" cy="144" r="4.5" fill="#7a2438" opacity="0.75" />
          {/* Fine vertical symmetry hairline */}
          <line
            x1="180"
            y1="78"
            x2="180"
            y2="164"
            stroke="#9a7b4f"
            strokeWidth="1"
            strokeDasharray="3 4"
            opacity="0.7"
          />
          {/* Delicate threading cross lines */}
          <line x1="126" y1="184" x2="234" y2="196" stroke="#7a2438" strokeWidth="1.15" opacity="0.6" />
          <line x1="126" y1="196" x2="234" y2="184" stroke="#7a2438" strokeWidth="1.15" opacity="0.6" />
          <text
            x="180"
            y="246"
            textAnchor="middle"
            fill="#5d5450"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontSize="16"
            letterSpacing="0.06em"
          >
            Precision Threading
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center bg-[#f1efe9] overflow-hidden">
      <svg
        viewBox="0 0 360 270"
        className="h-full w-full"
        role="img"
        aria-label={title}
      >
        <rect width="360" height="270" fill="#f1efe9" />
        <circle cx="180" cy="128" r="88" fill="#e5e0d4" opacity="0.7" />
        {/* Botanical lotus-inspired skin ritual lines */}
        <path
          d="M180 60 C198 92, 198 142, 180 174 C162 142, 162 92, 180 60 Z"
          fill="#faf9f6"
          stroke="#7a2438"
          strokeWidth="1.6"
        />
        <path
          d="M180 174 C146 156, 128 118, 134 86 C158 98, 174 134, 180 174 Z"
          fill="#faf9f6"
          stroke="#9a7b4f"
          strokeWidth="1.4"
          opacity="0.9"
        />
        <path
          d="M180 174 C214 156, 232 118, 226 86 C202 98, 186 134, 180 174 Z"
          fill="#faf9f6"
          stroke="#9a7b4f"
          strokeWidth="1.4"
          opacity="0.9"
        />
        <path
          d="M180 174 C132 174, 102 150, 96 122 C126 122, 158 142, 180 174 Z"
          fill="none"
          stroke="#7a2438"
          strokeWidth="1.1"
          opacity="0.55"
        />
        <path
          d="M180 174 C228 174, 258 150, 264 122 C234 122, 202 142, 180 174 Z"
          fill="none"
          stroke="#7a2438"
          strokeWidth="1.1"
          opacity="0.55"
        />
        <line x1="120" y1="196" x2="240" y2="196" stroke="#9a7b4f" strokeWidth="1" opacity="0.65" />
        <text
          x="180"
          y="246"
          textAnchor="middle"
          fill="#5d5450"
          fontFamily="Cormorant Garamond, Georgia, serif"
          fontSize="16"
          letterSpacing="0.06em"
        >
          Herbal Skin Care
        </text>
      </svg>
    </div>
  );
}

export default function ServiceVisual({ src, alt, motif, title }: ServiceVisualProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="aspect-[4/3] w-full overflow-hidden bg-surface-muted">
        <EditorialMotifPlate motif={motif} title={title} />
      </div>
    );
  }

  return (
    <div className="aspect-[4/3] w-full overflow-hidden bg-surface-muted">
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
      />
    </div>
  );
}
