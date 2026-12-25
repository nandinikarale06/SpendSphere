import { useEffect, useRef } from 'react';
import { useAppStore } from '@/store/useAppStore';

interface Particle {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  alpha: number;
  speedY: number;
  speedX: number;
  twinkleSpeed: number;
  color: string;
}

export default function GalaxyBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useAppStore();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Starlight palette: electric cyan, blue, violet, pink, and diamond white
    const starColors = ['#FFFFFF', '#38BDF8', '#22D3EE', '#A855F7', '#F472B6', '#E2E8F0', '#34D399'];
    const particleCount = Math.min(65, Math.floor((width * height) / 22000));

    const particles: Particle[] = Array.from({ length: particleCount }, () => {
      const baseAlpha = 0.2 + Math.random() * 0.55;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() < 0.25 ? 1.7 : 0.8 + Math.random() * 0.9,
        baseAlpha,
        alpha: baseAlpha,
        speedX: (Math.random() - 0.5) * 0.12,
        speedY: -0.06 - Math.random() * 0.14, // gentle upward cosmic drift
        twinkleSpeed: 0.009 + Math.random() * 0.018,
        color: starColors[Math.floor(Math.random() * starColors.length)],
      };
    });

    let time = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Only render cosmic stars in dark mode
      if (theme !== 'light') {
        time += 0.02;
        particles.forEach((p) => {
          p.x += p.speedX;
          p.y += p.speedY;

          // Wrap edges
          if (p.y < 0) {
            p.y = height;
            p.x = Math.random() * width;
          }
          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;

          // Smooth sine twinkle
          p.alpha = p.baseAlpha + Math.sin(time * p.twinkleSpeed * 100) * 0.22;
          const currentAlpha = Math.max(0.08, Math.min(0.85, p.alpha));

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = currentAlpha;
          ctx.fill();

          // Soft stellar halo on brighter stars
          if (p.radius > 1.3) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius * 2.8, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = currentAlpha * 0.25;
            ctx.fill();
          }
        });
        ctx.globalAlpha = 1;
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [theme]);

  return (
    <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden select-none">
      {/* 1. Slow Organic Aurora Nebulae Layers */}
      <div className="absolute -top-48 -left-48 w-[780px] h-[780px] rounded-full bg-radial-violet filter blur-[130px] opacity-80 animate-float pointer-events-none" />
      <div
        className="absolute -bottom-48 -right-40 w-[720px] h-[720px] rounded-full bg-radial-cyan filter blur-[130px] opacity-75 pointer-events-none"
        style={{ animation: 'float 14s ease-in-out infinite alternate-reverse' }}
      />
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-radial-blue filter blur-[140px] opacity-45 pointer-events-none"
        style={{ animation: 'pulse_glow 10s ease-in-out infinite' }}
      />
      <div
        className="absolute bottom-1/4 left-1/4 w-[480px] h-[480px] rounded-full bg-radial-pink filter blur-[150px] opacity-30 pointer-events-none"
      />

      {/* 2. Faint Celestial Coordinates & Planetary Orbital Arcs */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.08] pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="cosmicArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A855F7" />
            <stop offset="35%" stopColor="#38BDF8" />
            <stop offset="70%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#F472B6" />
          </linearGradient>
        </defs>
        <ellipse cx="28%" cy="28%" rx="640" ry="260" fill="none" stroke="url(#cosmicArcGrad)" strokeWidth="1.2" strokeDasharray="6 12" />
        <ellipse cx="82%" cy="72%" rx="780" ry="340" fill="none" stroke="url(#cosmicArcGrad)" strokeWidth="1" strokeDasharray="4 14" />
        <circle cx="50%" cy="50%" r="580" fill="none" stroke="url(#cosmicArcGrad)" strokeWidth="0.8" strokeDasharray="3 18" />
      </svg>

      {/* 3. Canvas Stardust System */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
    </div>
  );
}
