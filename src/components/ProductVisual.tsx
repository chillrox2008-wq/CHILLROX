import React from 'react';

interface ProductVisualProps {
  visual: string;
  alt: string;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({ visual, alt, className = '' }) => {
  const [imgError, setImgError] = React.useState(false);

  if (!visual.startsWith('svg:') && !imgError) {
    return (
      <img
        src={visual}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-full h-full object-contain transition-transform duration-300 ${className}`}
      />
    );
  }

  const key = visual.replace('svg:', '');

  switch (key) {
    case 'ps5':
      return (
        <svg viewBox="0 0 260 200" className={`w-full h-full ${className}`} aria-label={alt}>
          <defs>
            <linearGradient id="ps5shell" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E6E7EB" />
            </linearGradient>
            <linearGradient id="ps5core" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1B1E28" />
              <stop offset="100%" stopColor="#0D0F14" />
            </linearGradient>
          </defs>
          <ellipse cx="128" cy="180" rx="68" ry="8" fill="#101010" opacity="0.1" />
          {/* Console body */}
          <path d="M102 24 C108 18, 128 22, 134 32 L134 174 L98 174 Z" fill="url(#ps5core)" />
          <path d="M88 22 C96 18, 108 28, 108 42 L106 175 L84 172 Z" fill="url(#ps5shell)" stroke="#D4D6DC" strokeWidth="1.5" />
          <path d="M138 20 C148 22, 154 34, 150 48 L146 175 L128 175 Z" fill="url(#ps5shell)" stroke="#D4D6DC" strokeWidth="1.5" />
          <line x1="106" y1="34" x2="106" y2="128" stroke="#3B82F6" strokeWidth="2.5" opacity="0.75" />
          <line x1="132" y1="34" x2="132" y2="128" stroke="#3B82F6" strokeWidth="2.5" opacity="0.75" />
          {/* Companion Controller */}
          <g transform="translate(132, 128)">
            <path d="M12 22 C6 22, 0 36, 4 46 C8 54, 16 46, 22 40 L48 40 C54 46, 62 54, 66 46 C70 36, 64 22, 58 22 L48 16 L22 16 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
            <rect x="24" y="16" width="22" height="14" rx="3" fill="#E2E8F0" />
            <circle cx="24" cy="33" r="4.5" fill="#1E293B" />
            <circle cx="46" cy="33" r="4.5" fill="#1E293B" />
          </g>
        </svg>
      );

    case 'airpods':
      return (
        <svg viewBox="0 0 260 200" className={`w-full h-full ${className}`} aria-label={alt}>
          <defs>
            <linearGradient id="caseGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E5E7EB" />
            </linearGradient>
          </defs>
          <ellipse cx="130" cy="176" rx="56" ry="8" fill="#101010" opacity="0.09" />
          <rect x="74" y="74" width="112" height="96" rx="26" fill="url(#caseGrad)" stroke="#D1D5DB" strokeWidth="1.5" />
          <path d="M74 102 L186 102" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="112" y="98" width="36" height="4" rx="2" fill="#94A3B8" />
          <circle cx="130" cy="122" r="2.5" fill="#10B981" />
          {/* Left Bud */}
          <g transform="translate(92, 34)">
            <rect x="10" y="20" width="9" height="42" rx="4.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
            <ellipse cx="14" cy="20" rx="13" ry="11" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
            <ellipse cx="6" cy="20" ry="6" rx="3.5" fill="#1E293B" />
          </g>
          {/* Right Bud */}
          <g transform="translate(138, 34)">
            <rect x="11" y="20" width="9" height="42" rx="4.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
            <ellipse cx="16" cy="20" rx="13" ry="11" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
            <ellipse cx="24" cy="20" ry="6" rx="3.5" fill="#1E293B" />
          </g>
        </svg>
      );

    case 'tv':
      return (
        <svg viewBox="0 0 260 200" className={`w-full h-full ${className}`} aria-label={alt}>
          <defs>
            <linearGradient id="qledScreen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1D4ED8" />
              <stop offset="45%" stopColor="#7C3AED" />
              <stop offset="80%" stopColor="#EC4899" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>
          </defs>
          <ellipse cx="130" cy="176" rx="74" ry="7" fill="#101010" opacity="0.1" />
          <rect x="28" y="30" width="204" height="122" rx="4" fill="#0F172A" stroke="#334155" strokeWidth="3" />
          <rect x="33" y="35" width="194" height="112" rx="2" fill="url(#qledScreen)" />
          {/* Abstract 4K Wave */}
          <path d="M33 105 C75 65, 125 135, 168 82 C192 55, 212 72, 227 62 L227 147 L33 147 Z" fill="#0F172A" opacity="0.32" />
          <circle cx="96" cy="84" r="24" fill="#FDE047" opacity="0.22" />
          {/* Stand */}
          <rect x="116" y="152" width="28" height="16" fill="#334155" />
          <rect x="86" y="167" width="88" height="6" rx="2" fill="#1E293B" />
        </svg>
      );

    case 'sneaker':
      return (
        <svg viewBox="0 0 260 200" className={`w-full h-full ${className}`} aria-label={alt}>
          <defs>
            <linearGradient id="shoeGold" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#C69A45" />
              <stop offset="100%" stopColor="#F4D48A" />
            </linearGradient>
          </defs>
          <ellipse cx="130" cy="166" rx="88" ry="10" fill="#101010" opacity="0.11" />
          {/* Upper */}
          <path d="M46 122 C48 92, 72 64, 96 64 C112 64, 124 88, 146 92 C176 98, 216 106, 220 128 L216 142 L44 142 Z" fill="#18181B" />
          {/* Gold Air Bubble & Heel Accent */}
          <path d="M44 142 L218 142 C222 152, 212 158, 198 158 L54 158 C42 158, 38 148, 44 142 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="52" y="143" width="66" height="12" rx="6" fill="url(#shoeGold)" />
          {/* Laces */}
          <path d="M114 78 L136 90 M124 84 L146 95 M134 90 L156 100" stroke="#E5B653" strokeWidth="3" strokeLinecap="round" />
          <path d="M150 118 C166 112, 184 114, 196 122" stroke="#E5B653" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'laptop':
      return (
        <svg viewBox="0 0 260 200" className={`w-full h-full ${className}`} aria-label={alt}>
          <defs>
            <linearGradient id="macScreen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="50%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <ellipse cx="130" cy="172" rx="92" ry="8" fill="#101010" opacity="0.1" />
          <rect x="46" y="34" width="168" height="104" rx="7" fill="#1E293B" stroke="#475569" strokeWidth="2" />
          <rect x="52" y="40" width="156" height="92" rx="3" fill="url(#macScreen)" />
          <circle cx="130" cy="86" r="28" fill="#38BDF8" opacity="0.3" />
          <polygon points="34,140 226,140 242,164 18,164" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="1.5" />
          <rect x="104" y="149" width="52" height="11" rx="2" fill="#94A3B8" opacity="0.6" />
        </svg>
      );

    case 'controller':
      return (
        <svg viewBox="0 0 260 200" className={`w-full h-full ${className}`} aria-label={alt}>
          <ellipse cx="130" cy="170" rx="72" ry="9" fill="#101010" opacity="0.1" />
          <path
            d="M72 68 C52 68, 36 106, 44 136 C50 156, 70 152, 82 132 L100 120 L160 120 L178 132 C190 152, 210 156, 216 136 C224 106, 208 68, 188 68 L164 60 L96 60 Z"
            fill="#F8FAFC"
            stroke="#CBD5E1"
            strokeWidth="2"
          />
          <path d="M98 60 L162 60 L154 92 L106 92 Z" fill="#1E293B" />
          <circle cx="96" cy="108" r="12" fill="#1E293B" />
          <circle cx="164" cy="108" r="12" fill="#1E293B" />
          <circle cx="192" cy="84" r="4" fill="#C69A45" />
          <circle cx="202" cy="92" r="4" fill="#3B82F6" />
          <circle cx="192" cy="100" r="4" fill="#EF4444" />
          <circle cx="182" cy="92" r="4" fill="#10B981" />
          <rect x="64" y="84" width="16" height="6" rx="2" fill="#1E293B" />
          <rect x="69" y="79" width="6" height="16" rx="2" fill="#1E293B" />
        </svg>
      );

    case 'watch':
      return (
        <svg viewBox="0 0 260 200" className={`w-full h-full ${className}`} aria-label={alt}>
          <ellipse cx="130" cy="178" rx="44" ry="7" fill="#101010" opacity="0.09" />
          <rect x="106" y="18" width="48" height="162" rx="14" fill="#18181B" />
          <rect x="92" y="52" width="76" height="94" rx="20" fill="#27272A" stroke="#C69A45" strokeWidth="2.5" />
          <rect x="99" y="59" width="62" height="80" rx="15" fill="#09090B" />
          <circle cx="130" cy="99" r="22" stroke="#E5B653" strokeWidth="3" fill="none" strokeDasharray="105 35" />
          <text x="130" y="104" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="700">10:09</text>
          <rect x="168" y="82" width="6" height="18" rx="3" fill="#C69A45" />
        </svg>
      );

    case 'perfume':
      return (
        <svg viewBox="0 0 260 200" className={`w-full h-full ${className}`} aria-label={alt}>
          <defs>
            <linearGradient id="amberLiquid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F4D48A" />
              <stop offset="100%" stopColor="#A16207" />
            </linearGradient>
          </defs>
          <ellipse cx="130" cy="176" rx="48" ry="8" fill="#101010" opacity="0.1" />
          <rect x="112" y="28" width="36" height="26" rx="4" fill="#18181B" stroke="#C69A45" strokeWidth="1.5" />
          <rect x="120" y="54" width="20" height="12" fill="#C69A45" />
          <rect x="86" y="66" width="88" height="104" rx="12" fill="url(#amberLiquid)" stroke="#92400E" strokeWidth="1.5" />
          <rect x="102" y="96" width="56" height="40" rx="4" fill="#101010" stroke="#E5B653" strokeWidth="1.2" />
          <text x="130" y="114" textAnchor="middle" fill="#F4D48A" fontSize="9" fontWeight="700">CHILLROX</text>
          <text x="130" y="127" textAnchor="middle" fill="#FFFFFF" fontSize="7">OUD ELIXIR</text>
        </svg>
      );

    case 'chair':
      return (
        <svg viewBox="0 0 260 200" className={`w-full h-full ${className}`} aria-label={alt}>
          <ellipse cx="130" cy="176" rx="64" ry="8" fill="#101010" opacity="0.1" />
          <line x1="88" y1="138" x2="78" y2="172" stroke="#18181B" strokeWidth="5" strokeLinecap="round" />
          <line x1="172" y1="138" x2="182" y2="172" stroke="#18181B" strokeWidth="5" strokeLinecap="round" />
          <path d="M74 62 C74 44, 186 44, 186 62 L180 124 L80 124 Z" fill="#C69A45" />
          <rect x="68" y="114" width="124" height="28" rx="12" fill="#B4832E" />
          <rect x="64" y="88" width="18" height="46" rx="8" fill="#A16F1E" />
          <rect x="178" y="88" width="18" height="46" rx="8" fill="#A16F1E" />
        </svg>
      );

    case 'ball':
    default:
      return (
        <svg viewBox="0 0 260 200" className={`w-full h-full ${className}`} aria-label={alt}>
          <ellipse cx="130" cy="174" rx="52" ry="8" fill="#101010" opacity="0.1" />
          <circle cx="130" cy="100" r="64" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <polygon points="130,78 148,92 141,114 119,114 112,92" fill="#18181B" />
          <polygon points="130,36 146,48 138,60 122,60 114,48" fill="#18181B" />
          <polygon points="74,90 88,82 96,98 84,114 70,106" fill="#18181B" />
          <polygon points="186,90 172,82 164,98 176,114 190,106" fill="#18181B" />
          <polygon points="94,146 108,136 122,148 112,160 98,156" fill="#18181B" />
          <polygon points="166,146 152,136 138,148 148,160 162,156" fill="#18181B" />
        </svg>
      );
  }
};
