import { useEffect, useRef, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { CATEGORY_COLORS } from '@/constants';
import { getOrbMetrics, formatCurrency } from '@/utils/calculations';
import { useAppStore } from '@/store/useAppStore';
import { format } from 'date-fns';
import type { Category } from '@/types';

interface OrbMoon {
  category: Category;
  amount: number;
  color: string;
  size: number;
  orbitRadius: number;
  speed: number;
}

interface BudgetOrbProps {
  simulatorAmount?: number;
  onMoonClick?: (category: Category) => void;
  compact?: boolean;
}

interface OrbColorConfig {
  primary: string;
  secondary: string;
  glow: string;
  crest: string;
  statusLabel: string;
}

function getOrbColors(pctSpent: number): OrbColorConfig {
  if (pctSpent >= 100) {
    return {
      primary: '#FF0040',
      secondary: '#FB7185',
      glow: 'rgba(255, 0, 64, 0.45)',
      crest: '#FFA5BA',
      statusLabel: 'Over Budget',
    };
  }
  if (pctSpent >= 85) {
    return {
      primary: '#FB7185',
      secondary: '#F472B6',
      glow: 'rgba(251, 113, 133, 0.4)',
      crest: '#FED7E2',
      statusLabel: 'Near Limit',
    };
  }
  if (pctSpent >= 60) {
    return {
      primary: '#FBBF24',
      secondary: '#FB923C',
      glow: 'rgba(251, 191, 36, 0.38)',
      crest: '#FEF3C7',
      statusLabel: 'Cautionary Spend',
    };
  }
  return {
    primary: '#34D399',
    secondary: '#22D3EE',
    glow: 'rgba(52, 211, 153, 0.38)',
    crest: '#A7F3D0',
    statusLabel: 'Healthy Pace',
  };
}

function getLiquidLevel(pctSpent: number): number {
  return Math.min(1, Math.max(0, 1 - pctSpent / 100));
}

export default function BudgetOrb({ simulatorAmount = 0, onMoonClick, compact = false }: BudgetOrbProps) {
  const { expenses, budgets, bills, settings } = useAppStore();
  const month = format(new Date(), 'yyyy-MM');
  const budget = budgets[month] ?? null;
  const metrics = getOrbMetrics(budget, expenses, bills, settings);
  const { pctSpent, remaining, daysLeft, safeDaily } = metrics;

  const simPctSpent = simulatorAmount > 0 && metrics.totalLimit > 0
    ? ((metrics.totalSpent + simulatorAmount) / metrics.totalLimit) * 100
    : pctSpent;
  const displayPct = simPctSpent;

  const orbTheme = getOrbColors(displayPct);
  const liquidLevel = getLiquidLevel(displayPct);
  const isOverBudget = displayPct >= 100;

  const SIZE = compact ? 180 : 280;
  const CX = SIZE / 2;
  const CY = SIZE / 2;
  const R = SIZE * 0.38; // Radius of main glass sphere

  // Dual-Layer Liquid Waves Animation
  const liquidY = CY + R - liquidLevel * R * 2;
  const waveOffset1 = useRef(0);
  const waveOffset2 = useRef(SIZE * 0.5);
  const [wavePath1, setWavePath1] = useState('');
  const [wavePath2, setWavePath2] = useState('');
  const [isHovered, setIsHovered] = useState(false);
  const animRef = useRef<number>(0);

  useEffect(() => {
    const draw = () => {
      waveOffset1.current = (waveOffset1.current + 0.7) % (SIZE * 2);
      waveOffset2.current = (waveOffset2.current + 0.45) % (SIZE * 2);

      const y = liquidY;
      const amplitude1 = compact ? 3.5 : 5.5;
      const amplitude2 = compact ? 2.5 : 4;
      const wl = SIZE * 0.72;

      // Primary Foreground Wave
      let d1 = `M ${-waveOffset1.current} ${y}`;
      for (let x = -SIZE; x <= SIZE * 2; x += 3) {
        const wx = x - (-waveOffset1.current);
        const wy = y + amplitude1 * Math.sin((wx / wl) * Math.PI * 2);
        d1 += ` L ${x} ${wy}`;
      }
      d1 += ` L ${SIZE * 2} ${CY + R + 20} L ${-SIZE} ${CY + R + 20} Z`;

      // Secondary Background Wave (Interference effect)
      let d2 = `M ${-waveOffset2.current} ${y + 2}`;
      for (let x = -SIZE; x <= SIZE * 2; x += 3) {
        const wx = x - (-waveOffset2.current);
        const wy = y + 2 + amplitude2 * Math.cos((wx / (wl * 1.15)) * Math.PI * 2);
        d2 += ` L ${x} ${wy}`;
      }
      d2 += ` L ${SIZE * 2} ${CY + R + 20} L ${-SIZE} ${CY + R + 20} Z`;

      setWavePath1(d1);
      setWavePath2(d2);
      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [liquidY, SIZE, CY, R, compact]);

  // Compute category moons based on real current-month expenses
  const moons: OrbMoon[] = useMemo(() => {
    const monthExpenses = expenses.filter(e => e.date.startsWith(month));
    const catTotals: Partial<Record<Category, number>> = {};
    for (const e of monthExpenses) {
      catTotals[e.category] = (catTotals[e.category] || 0) + e.amount;
    }
    const entries = Object.entries(catTotals).sort((a, b) => (b[1] as number) - (a[1] as number)).slice(0, 5);
    const maxAmt = Math.max(...entries.map(e => e[1] as number), 1);
    return entries.map(([cat, amt], i) => ({
      category: cat as Category,
      amount: amt as number,
      color: CATEGORY_COLORS[cat as Category] || '#94A3B8',
      size: compact ? 9 : Math.max(13, Math.min(22, ((amt as number) / maxAmt) * 22)),
      orbitRadius: (compact ? 85 : 128) + i * (compact ? 10 : 15),
      speed: 10 + i * 3.5,
    }));
  }, [expenses, month, compact]);

  const [hoveredMoon, setHoveredMoon] = useState<string | null>(null);
  const [moonAngles, setMoonAngles] = useState<number[]>(moons.map((_, i) => i * (360 / Math.max(moons.length, 1))));
  const moonRef = useRef<number>(0);

  useEffect(() => {
    const tick = () => {
      setMoonAngles(prev => prev.map((a, i) => (a + 360 / (moons[i]?.speed ?? 12) / 60) % 360));
      moonRef.current = requestAnimationFrame(tick);
    };
    moonRef.current = requestAnimationFrame(tick);
    return () => {
      if (moonRef.current) cancelAnimationFrame(moonRef.current);
    };
  }, [moons.length]);

  const sym = settings.currency === 'INR' ? '₹' : settings.currency === 'USD' ? '$' : settings.currency === 'EUR' ? '€' : '£';

  return (
    <div
      className="relative flex flex-col items-center select-none py-3"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <motion.div
        animate={isOverBudget ? { x: [-3, 3, -3, 3, 0] } : {}}
        transition={isOverBudget ? { repeat: Infinity, duration: 0.35 } : {}}
        style={{ width: SIZE, height: SIZE }}
        className="relative"
      >
        <svg
          width={SIZE}
          height={SIZE}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="overflow-visible"
        >
          <defs>
            <clipPath id="orbClip"><circle cx={CX} cy={CY} r={R} /></clipPath>

            {/* Deep Cosmic Background of Glass Sphere */}
            <radialGradient id="orbBgGrad" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#1E284A" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#121829" stopOpacity="0.98" />
              <stop offset="100%" stopColor="#0B0F1A" stopOpacity="1" />
            </radialGradient>

            {/* Outer Multi-Spectral Ambient Bloom */}
            <radialGradient id="orbOuterBloom" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={orbTheme.primary} stopOpacity={isHovered ? 0.45 : 0.3} />
              <stop offset="55%" stopColor={orbTheme.secondary} stopOpacity="0.15" />
              <stop offset="85%" stopColor="#7C5CFF" stopOpacity="0.06" />
              <stop offset="100%" stopColor="transparent" stopOpacity="0" />
            </radialGradient>

            {/* Foreground Liquid Fluid Gradient */}
            <linearGradient id="liquidGradFore" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={orbTheme.crest} stopOpacity="0.95" />
              <stop offset="15%" stopColor={orbTheme.primary} stopOpacity="0.88" />
              <stop offset="65%" stopColor={orbTheme.secondary} stopOpacity="0.8" />
              <stop offset="100%" stopColor="#0B0F1A" stopOpacity="0.95" />
            </linearGradient>

            {/* Background Liquid Fluid Gradient */}
            <linearGradient id="liquidGradBack" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={orbTheme.secondary} stopOpacity="0.45" />
              <stop offset="100%" stopColor="#121829" stopOpacity="0.7" />
            </linearGradient>

            {/* Top Curved Specular Glass Crescent */}
            <linearGradient id="specularCrescent" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
              <stop offset="40%" stopColor="#22D3EE" stopOpacity="0.2" />
              <stop offset="100%" stopColor="transparent" stopOpacity="0" />
            </linearGradient>

            {/* Inner Spherical Rim Shadow (Depth) */}
            <radialGradient id="innerRimShadow" cx="50%" cy="50%" r="50%">
              <stop offset="70%" stopColor="transparent" />
              <stop offset="90%" stopColor="rgba(0, 0, 0, 0.4)" />
              <stop offset="100%" stopColor="rgba(0, 0, 0, 0.75)" />
            </radialGradient>

            {/* Glowing Ring Arc Gradient */}
            <linearGradient id="ringArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7C5CFF" />
              <stop offset="50%" stopColor={orbTheme.primary} />
              <stop offset="100%" stopColor="#22D3EE" />
            </linearGradient>
          </defs>

          {/* 1. FAINT CELESTIAL ORBITAL ARCS IN BACKGROUND */}
          {!compact && (
            <g opacity="0.45">
              <ellipse
                cx={CX}
                cy={CY}
                rx={R * 1.48}
                ry={R * 0.65}
                transform={`rotate(-25 ${CX} ${CY})`}
                fill="none"
                stroke="rgba(124, 92, 255, 0.25)"
                strokeWidth="1"
                strokeDasharray="3 8"
              />
              <ellipse
                cx={CX}
                cy={CY}
                rx={R * 1.55}
                ry={R * 0.72}
                transform={`rotate(35 ${CX} ${CY})`}
                fill="none"
                stroke="rgba(34, 211, 238, 0.2)"
                strokeWidth="0.8"
                strokeDasharray="2 6"
              />
            </g>
          )}

          {/* 2. DUST / ORBIT TRACKS FOR CATEGORY MOONS */}
          {!compact && moons.map((m) => (
            <circle
              key={`track-${m.category}`}
              cx={CX}
              cy={CY}
              r={m.orbitRadius}
              fill="none"
              stroke="rgba(148, 163, 184, 0.09)"
              strokeWidth="1"
              strokeDasharray="4 7"
            />
          ))}

          {/* 3. MULTI-SPECTRAL AMBIENT BLOOM */}
          <circle
            cx={CX}
            cy={CY}
            r={R + (compact ? 22 : 36)}
            fill="url(#orbOuterBloom)"
            className="transition-all duration-500"
          />

          {/* 4. ROTATING CELESTIAL MEASUREMENT RING */}
          <circle
            cx={CX}
            cy={CY}
            r={R + 7}
            fill="none"
            stroke="url(#ringArcGrad)"
            strokeWidth="1.2"
            strokeOpacity="0.45"
            strokeDasharray="1 9"
            style={{ animation: 'spin 60s linear infinite', transformOrigin: `${CX}px ${CY}px` }}
          />

          {/* 5. GLASS SPHERE DEEP BASE */}
          <circle cx={CX} cy={CY} r={R} fill="url(#orbBgGrad)" />

          {/* 6. DUAL ANIMATED LIQUID WAVES */}
          <g clipPath="url(#orbClip)">
            {/* Secondary (Back) Wave */}
            {liquidY < CY + R && (
              <path d={wavePath2} fill="url(#liquidGradBack)" />
            )}

            {/* Primary (Front) Wave */}
            {liquidY < CY + R && (
              <path d={wavePath1} fill="url(#liquidGradFore)" />
            )}

            {/* Internal Spherical Depth Shadow */}
            <circle cx={CX} cy={CY} r={R} fill="url(#innerRimShadow)" pointerEvents="none" />

            {/* Top Specular Curved Reflection (Glass Crescent) */}
            <ellipse
              cx={CX}
              cy={CY - R * 0.52}
              rx={R * 0.62}
              ry={R * 0.26}
              fill="url(#specularCrescent)"
              pointerEvents="none"
            />

            {/* Glass Rim Internal Highlight Arc */}
            <path
              d={`M ${CX - R * 0.7} ${CY - R * 0.4} A ${R} ${R} 0 0 1 ${CX + R * 0.7} ${CY - R * 0.4}`}
              fill="none"
              stroke="rgba(255, 255, 255, 0.35)"
              strokeWidth="1.5"
              strokeLinecap="round"
              pointerEvents="none"
            />
          </g>

          {/* 7. LUMINOUS GLASS RIM */}
          <circle
            cx={CX}
            cy={CY}
            r={R}
            fill="none"
            stroke="rgba(124, 92, 255, 0.45)"
            strokeWidth="1.5"
            style={{ filter: `drop-shadow(0 0 8px ${orbTheme.glow})` }}
          />

          {/* 8. BUDGET PROGRESS RING TRACK & DYNAMIC PROGRESS ARC */}
          <circle
            cx={CX}
            cy={CY}
            r={R - 6}
            fill="none"
            stroke="rgba(148, 163, 184, 0.12)"
            strokeWidth="3.5"
          />
          <circle
            cx={CX}
            cy={CY}
            r={R - 6}
            fill="none"
            stroke={orbTheme.primary}
            strokeWidth="3.5"
            strokeDasharray={`${2 * Math.PI * (R - 6)}`}
            strokeDashoffset={`${(1 - Math.min(displayPct / 100, 1)) * 2 * Math.PI * (R - 6)}`}
            strokeLinecap="round"
            transform={`rotate(-90 ${CX} ${CY})`}
            style={{
              transition: 'stroke-dashoffset 0.8s ease, stroke 0.5s ease',
              filter: `drop-shadow(0 0 6px ${orbTheme.primary})`,
            }}
          />

          {/* 9. CELESTIAL GLINT NODES */}
          <circle cx={CX} cy={CY - R} r="2" fill="#FFFFFF" opacity="0.9" style={{ filter: 'drop-shadow(0 0 4px #22D3EE)' }} />
          <circle cx={CX + R} cy={CY} r="1.8" fill="#22D3EE" opacity="0.8" />
          <circle cx={CX - R} cy={CY} r="1.8" fill="#7C5CFF" opacity="0.8" />

          {/* 10. CENTER FINANCIAL TYPOGRAPHY */}
          {!compact ? (
            <>
              {/* Remaining Budget Amount */}
              <text
                x={CX}
                y={CY - 22}
                textAnchor="middle"
                fill="#F1F5F9"
                fontSize="25"
                fontFamily="Space Grotesk, sans-serif"
                fontWeight="700"
                style={{
                  filter: 'drop-shadow(0 2px 10px rgba(0,0,0,0.9)) drop-shadow(0 0 12px rgba(124,92,255,0.4))',
                }}
              >
                {sym}{Math.abs(remaining).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </text>

              {/* Status Label */}
              <text
                x={CX}
                y={CY - 4}
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="11"
                fontFamily="Inter, sans-serif"
                fontWeight="500"
                letterSpacing="0.03em"
              >
                {remaining < 0 ? 'budget exceeded' : 'remaining to spend'}
              </text>

              {/* Days Left in Month */}
              <text
                x={CX}
                y={CY + 14}
                textAnchor="middle"
                fill="#CBD5E1"
                fontSize="11"
                fontFamily="Inter, sans-serif"
                fontWeight="500"
              >
                {daysLeft} day{daysLeft !== 1 ? 's' : ''} left in month
              </text>

              {/* Safe Daily Spend Pill */}
              <g transform={`translate(${CX - 64}, ${CY + 25})`}>
                <rect
                  width="128"
                  height="22"
                  rx="11"
                  fill="rgba(11, 16, 36, 0.92)"
                  stroke="rgba(56, 189, 248, 0.4)"
                  strokeWidth="1"
                  style={{ backdropFilter: 'blur(10px)' }}
                />
                <circle cx="12" cy="11" r="3" fill="#34D399" style={{ filter: 'drop-shadow(0 0 5px #34D399)' }} />
                <text
                  x="20"
                  y="14.5"
                  fill="#F1F5F9"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                >
                  Safe: {sym}{Math.max(0, safeDaily).toLocaleString('en-IN', { maximumFractionDigits: 0 })}/d
                </text>
              </g>
            </>
          ) : (
            <>
              <text
                x={CX}
                y={CY - 6}
                textAnchor="middle"
                fill="#F1F5F9"
                fontSize="18"
                fontFamily="Space Grotesk, sans-serif"
                fontWeight="700"
                style={{ filter: `drop-shadow(0 0 8px ${orbTheme.primary})` }}
              >
                {Math.round(displayPct)}%
              </text>
              <text
                x={CX}
                y={CY + 12}
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="10"
                fontFamily="Inter, sans-serif"
              >
                spent
              </text>
            </>
          )}
        </svg>

        {/* Orbiting Category Moons with Enhanced Glass Tooltips */}
        {!compact && moons.map((moon, i) => {
          const angle = (moonAngles[i] ?? 0) * (Math.PI / 180);
          const mx = CX + moon.orbitRadius * Math.cos(angle);
          const my = CY + moon.orbitRadius * Math.sin(angle);

          return (
            <div
              key={moon.category}
              style={{
                position: 'absolute',
                left: mx - moon.size / 2,
                top: my - moon.size / 2,
                width: moon.size,
                height: moon.size,
                zIndex: 15,
              }}
            >
              <button
                type="button"
                onMouseEnter={() => setHoveredMoon(moon.category)}
                onMouseLeave={() => setHoveredMoon(null)}
                onClick={() => onMoonClick?.(moon.category)}
                aria-label={moon.category}
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  background: moon.color,
                  boxShadow: `0 0 14px ${moon.color}, 0 0 4px #FFFFFF`,
                  border: '1.5px solid rgba(255,255,255,0.7)',
                  cursor: 'pointer',
                  transition: 'transform 0.15s ease',
                }}
                className="hover:scale-130 transition-transform duration-200"
              />

              {hoveredMoon === moon.category && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: moon.size + 8,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'rgba(18, 24, 41, 0.95)',
                    border: `1px solid ${moon.color}60`,
                    boxShadow: `0 8px 24px rgba(0,0,0,0.6), 0 0 15px ${moon.color}35`,
                    borderRadius: 10,
                    padding: '5px 10px',
                    whiteSpace: 'nowrap',
                    zIndex: 30,
                  }}
                  className="backdrop-blur-md"
                >
                  <p style={{ color: moon.color, fontSize: 11, fontFamily: 'Space Grotesk', fontWeight: 700 }}>
                    {moon.category}
                  </p>
                  <p style={{ color: '#F1F5F9', fontSize: 10, fontFamily: 'JetBrains Mono', fontWeight: 600 }}>
                    {sym}{moon.amount.toLocaleString('en-IN')}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </motion.div>

      {/* Under-Orb Status Badge */}
      {!compact && (
        <div className="mt-4 text-center space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-[rgba(148,163,184,0.14)] text-xs shadow-[0_0_20px_rgba(0,0,0,0.3)]">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: orbTheme.primary, boxShadow: `0 0 8px ${orbTheme.primary}` }}
            />
            <span className="text-text-muted font-medium">{orbTheme.statusLabel}:</span>
            <span className="font-mono font-bold" style={{ color: orbTheme.primary }}>
              {Math.round(displayPct)}%
            </span>
          </div>
          {simulatorAmount > 0 && (
            <p className="text-xs text-accent font-semibold animate-pulse block">
              ⚡ Live Impact Preview Active (+{sym}{simulatorAmount.toLocaleString('en-IN')})
            </p>
          )}
        </div>
      )}
    </div>
  );
}
