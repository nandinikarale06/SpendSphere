import React from 'react';

interface SpendSphereLogoProps {
  size?: number;
  className?: string;
  showText?: boolean;
  textClassName?: string;
  subtitle?: string;
}

export default function SpendSphereLogo({
  size = 36,
  className = '',
  showText = false,
  textClassName = '',
  subtitle,
}: SpendSphereLogoProps) {
  const id = React.useId().replace(/:/g, '');

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* Galaxy Orb Logo Symbol */}
      <div
        className="relative shrink-0 flex items-center justify-center transition-transform duration-300 hover:scale-105"
        style={{ width: size, height: size }}
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="overflow-visible drop-shadow-[0_0_15px_rgba(124,92,255,0.45)]"
        >
          <defs>
            {/* Outer squircle cosmic background */}
            <radialGradient id={`logoCosmicBg-${id}`} cx="40%" cy="35%" r="70%">
              <stop offset="0%" stopColor="#251F4D" />
              <stop offset="50%" stopColor="#121829" />
              <stop offset="100%" stopColor="#0B0F1A" />
            </radialGradient>

            {/* Neon Squircle Border Gradient */}
            <linearGradient id={`logoBorderGrad-${id}`} x1="0" y1="0" x2="100" y2="100">
              <stop offset="0%" stopColor="#22D3EE" />
              <stop offset="50%" stopColor="#7C5CFF" />
              <stop offset="100%" stopColor="#F472B6" />
            </linearGradient>

            {/* Glowing Core Radial Gradient (Violet/Magenta) */}
            <radialGradient id={`logoCoreGrad-${id}`} cx="38%" cy="36%" r="65%">
              <stop offset="0%" stopColor="#E879F9" />
              <stop offset="45%" stopColor="#A855F7" />
              <stop offset="85%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor="#4C1D95" />
            </radialGradient>

            {/* Glass Sphere Cyan Radial Glow */}
            <radialGradient id={`logoGlassGrad-${id}`} cx="50%" cy="50%" r="50%">
              <stop offset="60%" stopColor="transparent" />
              <stop offset="85%" stopColor="#22D3EE" stopOpacity="0.25" />
              <stop offset="98%" stopColor="#22D3EE" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#67E8F9" stopOpacity="0.9" />
            </radialGradient>

            {/* Specular curved reflection on glass */}
            <linearGradient id={`logoGlassGloss-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
              <stop offset="50%" stopColor="#67E8F9" stopOpacity="0.2" />
              <stop offset="100%" stopColor="transparent" stopOpacity="0" />
            </linearGradient>

            {/* Core sphere specular dot highlight */}
            <radialGradient id={`logoCoreGloss-${id}`} cx="35%" cy="35%" r="35%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Squircle Housing with Cosmic Border */}
          <rect
            x="4"
            y="4"
            width="92"
            height="92"
            rx="24"
            fill={`url(#logoCosmicBg-${id})`}
            stroke={`url(#logoBorderGrad-${id})`}
            strokeWidth="2"
          />

          {/* Ambient Cosmic Core Back-Glow */}
          <circle cx="50" cy="50" r="30" fill="#7C5CFF" opacity="0.3" filter="blur(6px)" />
          <circle cx="50" cy="50" r="22" fill="#22D3EE" opacity="0.2" filter="blur(4px)" />

          {/* Faint Celestial Orbital Ellipse 1 (Rotated -35 deg) */}
          <ellipse
            cx="50"
            cy="50"
            rx="38"
            ry="14"
            transform="rotate(-35 50 50)"
            stroke="#22D3EE"
            strokeWidth="1.2"
            strokeOpacity="0.5"
            strokeDasharray="1.5 3"
          />

          {/* Faint Celestial Orbital Ellipse 2 (Rotated 40 deg) */}
          <ellipse
            cx="50"
            cy="50"
            rx="36"
            ry="13"
            transform="rotate(40 50 50)"
            stroke="#F472B6"
            strokeWidth="1.2"
            strokeOpacity="0.45"
          />

          {/* Outer Glass Sphere Bubble */}
          <circle
            cx="50"
            cy="50"
            r="31"
            fill={`url(#logoGlassGrad-${id})`}
            stroke="#22D3EE"
            strokeWidth="1.5"
            strokeOpacity="0.8"
          />

          {/* Curved Specular Reflection on Top of Glass Bubble */}
          <ellipse
            cx="50"
            cy="27"
            rx="18"
            ry="7"
            fill={`url(#logoGlassGloss-${id})`}
          />

          {/* Central Luminous Violet Core Sphere */}
          <circle
            cx="50"
            cy="50"
            r="16"
            fill={`url(#logoCoreGrad-${id})`}
            stroke="#C084FC"
            strokeWidth="0.75"
          />

          {/* Specular Highlight On Core Sphere */}
          <ellipse
            cx="45"
            cy="44"
            rx="5"
            ry="3.5"
            fill={`url(#logoCoreGloss-${id})`}
          />

          {/* Orbital Starlight Node 1 (Cyan) */}
          <circle cx="76" cy="38" r="2.5" fill="#22D3EE" />
          <circle cx="76" cy="38" r="5" fill="#22D3EE" opacity="0.4" />

          {/* Orbital Starlight Node 2 (Pink/Violet) */}
          <circle cx="26" cy="64" r="2.2" fill="#F472B6" />
          <circle cx="26" cy="64" r="4.5" fill="#F472B6" opacity="0.4" />

          {/* Orbital Starlight Node 3 (Mint) */}
          <circle cx="34" cy="32" r="1.8" fill="#34D399" />

          {/* Tiny Star Speckles */}
          <circle cx="70" cy="65" r="1" fill="#FFFFFF" opacity="0.8" />
          <circle cx="22" cy="38" r="1" fill="#FFFFFF" opacity="0.7" />
          <circle cx="68" cy="24" r="1.2" fill="#67E8F9" opacity="0.9" />
        </svg>
      </div>

      {/* Brand Wordmark */}
      {showText && (
        <div className="flex flex-col">
          <div className={`flex items-center font-heading font-bold tracking-tight ${textClassName || 'text-base'}`}>
            <span className="text-text-primary">Spend</span>
            <span className="bg-main-gradient bg-clip-text text-transparent">Sphere</span>
          </div>
          {subtitle && (
            <span className="text-[10px] font-mono tracking-wider uppercase text-secondary/90 -mt-0.5">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
