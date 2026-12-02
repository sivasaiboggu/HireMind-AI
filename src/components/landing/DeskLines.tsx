import React, { useEffect, useRef, useState } from 'react';

/**
 * DeskLines: the generative paper-lines background behind the sign-in hero.
 *
 * Philosophy, "Ruled Light": the ruled lines of the hiring ledger drift
 * across the paper like lamplight, slow and even, bending away from the
 * pointer. One seeded generator draws every line, so the same seed always
 * gives the same sheet. Lines are thin, quiet and low in contrast, so the
 * headline stays easy to read.
 *
 * Plain canvas 2D, no outside library, so the built page works offline.
 * The canvas pauses when it scrolls off screen, draws fewer lines on
 * phones, and draws one still frame when reduced motion is on.
 */

export type LineColour = 'forest' | 'sepia' | 'ink';

export interface DeskLinesSettings {
  seed: number;
  speed: number;
  lines: number;
  colour: LineColour;
}

export const DEFAULT_LINES: DeskLinesSettings = {
  seed: 47,
  speed: 1,
  lines: 90,
  colour: 'forest',
};

const STORAGE_KEY = 'hiremind_lines_v1';

export function loadLineSettings(): DeskLinesSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_LINES;
    const saved = JSON.parse(raw) as Partial<DeskLinesSettings>;
    return {
      seed: Number.isFinite(saved.seed) ? Math.floor(saved.seed as number) : DEFAULT_LINES.seed,
      speed: typeof saved.speed === 'number' ? Math.min(2, Math.max(0.2, saved.speed)) : DEFAULT_LINES.speed,
      lines: typeof saved.lines === 'number' ? Math.min(160, Math.max(20, Math.floor(saved.lines))) : DEFAULT_LINES.lines,
      colour: saved.colour === 'sepia' || saved.colour === 'ink' ? saved.colour : 'forest',
    };
  } catch {
    return DEFAULT_LINES;
  }
}

function saveLineSettings(settings: DeskLinesSettings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Saved lines are a nicety, not a requirement.
  }
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LIGHT_COLOURS: Record<LineColour, string> = {
  forest: '#1E4D3B',
  sepia: '#5C4A2E',
  ink: '#1D1A17',
};

const DARK_COLOURS: Record<LineColour, string> = {
  forest: '#8FBFA9',
  sepia: '#C9B48A',
  ink: '#F4EEE3',
};

interface FlowLine {
  x: number;
  y: number;
  drift: number;
  length: number;
}

export const DeskLinesCanvas: React.FC<{
  settings: DeskLinesSettings;
}> = ({ settings }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const reseedRef = useRef<() => void>(() => {});

  useEffect(() => {
    reseedRef.current();
  }, [settings.seed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isPhone = window.matchMedia('(max-width: 767px)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let width = 0;
    let height = 0;
    let lines: FlowLine[] = [];
    let raf = 0;
    let running = false;
    let visible = true;
    let time = 0;
    const pointer = { x: -9999, y: -9999 };

    const fieldAngle = (x: number, y: number, seedOffset: number, t: number) => {
      const nx = x * 0.0016;
      const ny = y * 0.0016;
      const n =
        Math.sin(nx * 1.7 + seedOffset + t * 0.05) * Math.cos(ny * 1.3 - seedOffset * 0.7) +
        Math.sin((nx + ny) * 0.6 + seedOffset * 1.3) * 0.5;
      return n * Math.PI;
    };

    const seedLines = () => {
      const rng = mulberry32(settingsRef.current.seed * 7919 + 13);
      const count = isPhone
        ? Math.min(settingsRef.current.lines, 36)
        : settingsRef.current.lines;
      lines = Array.from({ length: count }, () => ({
        x: rng() * width,
        y: rng() * height,
        drift: 0.4 + rng() * 0.8,
        length: 22 + Math.floor(rng() * 14),
      }));
    };

    const draw = () => {
      const { seed, speed, colour } = settingsRef.current;
      const dark = document.documentElement.dataset.theme === 'dark';
      const stroke = dark ? DARK_COLOURS[colour] : LIGHT_COLOURS[colour];
      const seedOffset = (seed % 360) * 0.0174533;
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;
      ctx.strokeStyle = stroke;
      ctx.globalAlpha = dark ? 0.16 : 0.1;
      const step = 7;
      for (const line of lines) {
        let x = line.x + Math.sin(time * 0.00012 * speed * line.drift + line.y * 0.002) * 14;
        let y = line.y + Math.cos(time * 0.0001 * speed * line.drift + line.x * 0.002) * 10;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let i = 0; i < line.length; i++) {
          const angle = fieldAngle(x, y, seedOffset, time * 0.001 * speed);
          x += Math.cos(angle) * step;
          y += Math.sin(angle) * step;
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 110 && dist > 0.001) {
            const push = (1 - dist / 110) * 16;
            x += (dx / dist) * push;
            y += (dy / dist) * push;
          }
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      if (!running) return;
      time = now;
      draw();
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running || !visible || reduceMotion) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedLines();
      draw();
    };

    const onPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    };
    const onPointerLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    resize();
    reseedRef.current = () => {
      seedLines();
      draw();
    };
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible) start();
        else stop();
      },
      { threshold: 0 },
    );
    observer.observe(canvas);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else start();
    });
    if (reduceMotion) draw();
    else start();

    return () => {
      stop();
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  useEffect(() => {
    saveLineSettings(settings);
  }, [settings]);

  return (
    <canvas
      ref={canvasRef}
      className="desk-lines"
      aria-hidden="true"
    />
  );
};

/** The small control strip under the arch caption. Plain words only. */
export const DeskLinesControls: React.FC<{
  settings: DeskLinesSettings;
  onChange: (next: DeskLinesSettings) => void;
}> = ({ settings, onChange }) => {
  const [open, setOpen] = useState(false);
  return (
    <details className="lines-control" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>Paper lines</summary>
      <div className="lines-control-body">
        <label>
          Seed
          <span className="lines-seed-row">
            <input
              type="number"
              value={settings.seed}
              min={1}
              max={9999}
              onChange={(e) => onChange({ ...settings, seed: Math.max(1, Math.min(9999, Number(e.target.value) || 1)) })}
            />
            <button type="button" className="button subtle-button" onClick={() => onChange({ ...settings, seed: settings.seed >= 9999 ? 1 : settings.seed + 1 })}>
              Next seed
            </button>
          </span>
        </label>
        <label>
          Speed
          <input
            type="range"
            min={0.2}
            max={2}
            step={0.1}
            value={settings.speed}
            onChange={(e) => onChange({ ...settings, speed: Number(e.target.value) })}
          />
        </label>
        <label>
          Lines
          <input
            type="range"
            min={20}
            max={160}
            step={4}
            value={settings.lines}
            onChange={(e) => onChange({ ...settings, lines: Number(e.target.value) })}
          />
        </label>
        <label>
          Colour
          <select value={settings.colour} onChange={(e) => onChange({ ...settings, colour: e.target.value as LineColour })}>
            <option value="forest">Forest</option>
            <option value="sepia">Sepia</option>
            <option value="ink">Ink</option>
          </select>
        </label>
        <button
          type="button"
          className="text-control"
          onClick={() => onChange(DEFAULT_LINES)}
        >
          Back to the first lines
        </button>
      </div>
    </details>
  );
};
