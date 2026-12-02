import { useEffect, useRef } from 'react';

interface DataGrain {
  x: number;
  y: number;
  vx: number;
  vy: number;
  dirty: string;
  clean: string;
  r: number;
}

interface Props {
  hostRef: React.RefObject<HTMLElement | null>;
}

const PAIRS = [
  ['ي / ك', 'ی / ک'],
  ['0912-***', '[MOBILE]'],
  ['6037-***', '[CARD]'],
  ['IR120...', '[SHEBA]'],
  ['۱۲۳۴', '1234'],
];

export function PurifyPrismCanvas({ hostRef }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const grainsRef = useRef<DataGrain[]>([]);
  const flashRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let last = performance.now();
    let visible = true;

    const makeGrain = (x?: number, y?: number, boost = 1): DataGrain => {
      const pair = PAIRS[Math.floor(Math.random() * PAIRS.length)];
      return {
        x: x ?? -20 - Math.random() * (w * 0.25),
        y: y ?? 18 + Math.random() * Math.max(40, h - 36),
        vx: (48 + Math.random() * 54) * boost,
        vy: (Math.random() - 0.5) * 14,
        dirty: pair[0],
        clean: pair[1],
        r: 2 + Math.random() * 1.6,
      };
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };

    const draw = (dt: number) => {
      const dark = document.documentElement.getAttribute('data-theme') === 'dark';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const prismX = w * 0.5;
      flashRef.current *= Math.pow(0.16, dt);

      // Central vertical purification prism beam
      const grad = ctx.createLinearGradient(prismX - 60, 0, prismX + 60, 0);
      grad.addColorStop(0, 'rgba(34, 211, 238, 0)');
      grad.addColorStop(0.5, dark ? `rgba(34, 211, 238, ${0.18 + flashRef.current * 0.2})` : `rgba(29, 78, 216, ${0.12 + flashRef.current * 0.16})`);
      grad.addColorStop(1, 'rgba(109, 40, 217, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(prismX - 60, 0, 120, h);

      ctx.strokeStyle = dark ? 'rgba(34, 211, 238, 0.35)' : 'rgba(29, 78, 216, 0.28)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(prismX, 0);
      ctx.lineTo(prismX, h);
      ctx.stroke();
      ctx.setLineDash([]);

      const want = w < 720 ? 20 : 38;
      while (grainsRef.current.length < want) {
        const g = makeGrain();
        g.x = Math.random() * w;
        grainsRef.current.push(g);
      }

      for (let i = grainsRef.current.length - 1; i >= 0; i -= 1) {
        const g = grainsRef.current[i];
        if (!rm) {
          g.x += g.vx * dt;
          g.y += g.vy * dt;
          if (g.y < 14 || g.y > h - 14) g.vy *= -1;
        }
        if (g.x > w + 40) {
          if (grainsRef.current.length > want) {
            grainsRef.current.splice(i, 1);
          } else {
            grainsRef.current[i] = makeGrain();
          }
          continue;
        }
        const cleaned = g.x >= prismX;
        const col = cleaned
          ? dark ? '#22d3ee' : '#1d4ed8'
          : dark ? '#fbbf24' : '#b45309';

        ctx.globalAlpha = dark ? 0.65 : 0.5;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
        ctx.fill();

        if (w > 640 && i % 2 === 0) {
          ctx.font = '600 10px ui-monospace, SFMono-Regular, monospace';
          ctx.textAlign = 'left';
          ctx.fillStyle = col;
          ctx.globalAlpha = dark ? 0.52 : 0.42;
          ctx.fillText(cleaned ? g.clean : g.dirty, g.x + 6, g.y + 3);
        }
        ctx.globalAlpha = 1;
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      if (!document.hidden && visible) draw(dt);
      if (!rm) raf = requestAnimationFrame(tick);
    };

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement)?.closest('a, button, input, select, textarea')) return;
      const hr = host.getBoundingClientRect();
      const x = e.clientX - hr.left;
      const y = e.clientY - hr.top;
      for (let i = 0; i < 16; i += 1) {
        grainsRef.current.push(makeGrain(x, y + (Math.random() - 0.5) * 32, 2.2));
      }
      flashRef.current = 1;
    };

    resize();
    draw(0);
    if (!rm) raf = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);
    host.addEventListener('pointerdown', onPointerDown);

    const io =
      'IntersectionObserver' in window
        ? new IntersectionObserver((entries) => {
            visible = entries[0]?.isIntersecting ?? true;
          })
        : null;
    io?.observe(host);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      host.removeEventListener('pointerdown', onPointerDown);
      io?.disconnect();
    };
  }, [hostRef]);

  return <canvas ref={canvasRef} className="dp-hero-canvas" aria-hidden="true" />;
}
