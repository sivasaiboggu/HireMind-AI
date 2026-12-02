import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DuskArch } from './DuskArch';

gsap.registerPlugin(ScrollTrigger);

/**
 * LampStory: the scroll-driven section below the sign-in hero.
 *
 * One scroll moment, in three beats, all driven by one ScrollTrigger
 * scrubbing the section from top to bottom:
 *
 *   1. The camera moves: the lamp-light orb dollies closer as the
 *      reader scrolls, from a wide view of the desk to a close one.
 *   2. The scene parts: the dusk wall behind the orb splits, the sky
 *      lifting away and the desk dropping, so the lamp is left on its
 *      own by the last chapter.
 *   3. A route draws itself: a line runs down the chapters, inking in
 *      with the scroll, a lamp dot riding its tip, each chapter's node
 *      lighting as the dot passes it.
 *
 * The orb still breathes slowly and takes a new shape for each of the
 * four jobs, and the matching words still come in with the scroll.
 *
 * The four shapes, one per job:
 *   1. Hiring pipeline: a round lamp glow, full and still.
 *   2. Resume review: flattened, like a stack of paper on the desk.
 *   3. Mock interviews: tall, like a page stood on end.
 *   4. Coding practice: small and quiet, an ember at the end of the
 *      day.
 *
 * The orb only turns while it changes shape between chapters. At each
 * chapter it rests. On phones there is no scroll choreography: the orb
 * sits at the top of the section and breathes slowly, the route stands
 * drawn in full, and the words stack below it. With reduced motion the
 * orb is one still frame and the words stack in full. If WebGL is
 * unavailable, the canvas hides and the words stay readable.
 */

const CHAPTERS = [
  {
    title: 'Hiring pipeline',
    body: 'Review applications and record interview outcomes. The shortlist stays in one place, so the next step is plain to see.',
  },
  {
    title: 'Resume review',
    body: 'Find missing keywords and bullets to rewrite. Every note points at one line you can fix tonight.',
  },
  {
    title: 'Mock interviews',
    body: 'Answer by voice or text and review your feedback. Practise the answers you will actually give.',
  },
  {
    title: 'Coding practice',
    body: 'Run JavaScript or Python against test cases. Small rounds, steady progress, no surprises on the day.',
  },
];

/** Orb scale per chapter: [x, y, z]. */
const SHAPES: Array<[number, number, number]> = [
  [1, 1, 1],
  [1.25, 0.32, 1.25],
  [0.72, 1.6, 0.72],
  [0.55, 0.55, 0.55],
];

/**
 * Lamp colours. The orb is lamplight itself, so it uses the light gold
 * #D9B36A in both themes, the colour of the lamp in the arch at dusk.
 * The ring around it uses the forest accent (sage in dark). The gold is
 * a light source, not text, so the text contrast tokens do not apply.
 */
const LAMP_WARM = '#D9B36A';
const LAMP_DEEP: Record<string, string> = {
  light: '#1E4D3B',
  dark: '#8FBFA9',
};

function lampColours() {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  return { warm: LAMP_WARM, deep: LAMP_DEEP[theme] };
}

export const LampStory: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chapterRefs = useRef<Array<HTMLDivElement | null>>([]);
  const routeFillRef = useRef<HTMLSpanElement | null>(null);
  const routeDotRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isPhone = window.matchMedia('(max-width: 767px)').matches;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      canvas.style.display = 'none';
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0.4, 6.4);
    camera.lookAt(0, 0, 0);

    const { warm, deep } = lampColours();
    const warmColor = new THREE.Color(warm);
    const deepColor = new THREE.Color(deep);
    const orbMaterial = new THREE.MeshStandardMaterial({
      color: warmColor,
      emissive: warmColor,
      emissiveIntensity: 0.65,
      roughness: 0.4,
      metalness: 0.05,
    });
    const orbGeometry = new THREE.IcosahedronGeometry(1, 5);
    const orb = new THREE.Mesh(orbGeometry, orbMaterial);
    scene.add(orb);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(1.55, 0.012, 8, 96),
      new THREE.MeshBasicMaterial({ color: deepColor, transparent: true, opacity: 0.35 }),
    );
    rim.rotation.x = Math.PI / 2.4;
    scene.add(rim);

    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 0.8);
    key.position.set(3, 4, 4);
    scene.add(key);
    const lamp = new THREE.PointLight(warmColor, 8, 12);
    lamp.position.set(-2.2, 2.4, 2.5);
    scene.add(lamp);

    const state = { chapter: 0, breath: 0, spin: 0, progress: 0 };
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      renderer?.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const applyShape = (floatChapter: number) => {
      const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, floatChapter));
      const index = Math.floor(clamped);
      const next = Math.min(CHAPTERS.length - 1, index + 1);
      const t = clamped - index;
      const ease = t * t * (3 - 2 * t);
      const a = SHAPES[index];
      const b = SHAPES[next];
      const breathe = 1 + Math.sin(state.breath) * 0.025;
      const sx = (a[0] + (b[0] - a[0]) * ease) * breathe;
      const sy = (a[1] + (b[1] - a[1]) * ease) * breathe;
      const sz = (a[2] + (b[2] - a[2]) * ease) * breathe;
      orb.scale.set(sx, sy, sz);
      orbMaterial.emissiveIntensity = 0.65 + Math.sin(state.breath * 0.7) * 0.08;
      // The ring follows the orb's width, so it never dwarfs the small ember.
      rim.scale.setScalar((sx + sz) / 2);
      rim.rotation.z = state.spin * 0.15;
      rim.material.opacity = 0.35 - ease * 0.15;
    };

    /** The camera move: a slow dolly in as the reader scrolls. */
    const applyCamera = (progress: number) => {
      const eased = progress * progress * (3 - 2 * progress);
      camera.position.z = 6.4 - eased * 1.4;
      camera.position.y = 0.4 - eased * 0.25;
      camera.lookAt(0, 0, 0);
    };

    /**
     * The scene parting and the drawn route. Written straight to the
     * DOM from the scroll progress, never through React state, so the
     * page does not re-render while scrolling.
     */
    const applyScroll = (progress: number) => {
      state.progress = progress;
      wrapRef.current?.style.setProperty('--part', String(progress));
      const fill = routeFillRef.current;
      if (fill) fill.style.transform = `scaleY(${progress})`;
      const dot = routeDotRef.current;
      if (dot) dot.style.top = `${progress * 100}%`;
      chapterRefs.current.forEach((el, i) => {
        if (!el) return;
        el.dataset.active = progress >= (i / (CHAPTERS.length - 1)) * 0.92 ? 'true' : 'false';
      });
    };

    const render = () => {
      renderer?.render(scene, camera);
    };

    let raf = 0;
    let running = false;
    const tick = () => {
      if (!running) return;
      state.breath += 0.012;
      if (!reduceMotion) {
        // The orb only turns while it changes shape between chapters.
        // At each chapter it rests.
        const frac = state.chapter - Math.floor(state.chapter);
        const moving = Math.min(frac, 1 - frac) * 2;
        state.spin += (moving - state.spin) * 0.04;
        orb.rotation.y += 0.0016 + state.spin * 0.006;
      }
      applyShape(state.chapter);
      applyCamera(state.progress);
      render();
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const ctx = gsap.context(() => {
      if (reduceMotion) {
        applyShape(0);
        applyCamera(0);
        applyScroll(1);
        render();
        return;
      }

      if (!isPhone) {
        ScrollTrigger.create({
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          onUpdate: (self) => {
            state.chapter = self.progress * (CHAPTERS.length - 1);
            applyScroll(self.progress);
          },
        });
        chapterRefs.current.forEach((el) => {
          if (!el) return;
          gsap.fromTo(
            el,
            { autoAlpha: 0.35, y: 24 },
            {
              autoAlpha: 1,
              y: 0,
              ease: 'none',
              scrollTrigger: { trigger: el, start: 'top 78%', end: 'top 45%', scrub: 0.5 },
            },
          );
        });
      } else {
        state.chapter = 0;
        applyScroll(1);
      }
      start();
    }, section);

    const onVisibility = () => {
      if (document.hidden) stop();
      else if (!reduceMotion) start();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
      ctx.revert();
      resizeObserver.disconnect();
      orbGeometry.dispose();
      orbMaterial.dispose();
      rim.geometry.dispose();
      (rim.material as THREE.Material).dispose();
      renderer?.dispose();
    };
  }, []);

  return (
    <section className="lamp-story" ref={sectionRef} aria-label="How the evening goes">
      <h2>How the evening goes</h2>
      <div className="lamp-story-stage">
        <div className="lamp-story-canvas-wrap" ref={wrapRef}>
          <DuskArch className="lamp-story-backdrop" />
          <canvas ref={canvasRef} className="lamp-story-canvas" aria-hidden="true" />
          <p className="lamp-story-caption">Lamplight, taking the shape of the work</p>
        </div>
        <div className="lamp-story-chapters">
          <div className="lamp-route" aria-hidden="true">
            <span className="lamp-route-fill" ref={routeFillRef} />
            <span className="lamp-route-dot" ref={routeDotRef} />
          </div>
          {CHAPTERS.map((chapter, i) => (
            <div
              key={chapter.title}
              className="lamp-chapter"
              data-active="false"
              ref={(el) => {
                chapterRefs.current[i] = el;
              }}
            >
              <span className="lamp-node" aria-hidden="true" />
              <p className="meta-label">Step {i + 1} of {CHAPTERS.length}</p>
              <h3>{chapter.title}</h3>
              <p>{chapter.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
