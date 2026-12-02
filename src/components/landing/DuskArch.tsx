import React from 'react';

/**
 * DuskArch: the office wall at the end of the day, drawn in code.
 *
 * A wide band with a dusk sky, three arched windows with mullions, a
 * moon edge, window light spilling onto the desk, a lamp, paper stacks,
 * a pencil and the sprig as the desk plant. The windows flicker softly
 * and then stay lit, and the lamp glow fades in once, as before.
 *
 * The scene is cut into three layers (sky, windows, desk) so a scroll
 * section can part them: each group carries a data-layer name, and the
 * lamp story moves them apart with the --part value on its container.
 * On the sign-in hero the layers stay put.
 */
export const DuskArch: React.FC<{ className?: string; preserve?: string }> = ({ className, preserve = 'xMidYMid meet' }) => (
  <svg
    className={className ?? 'auth-dusk'}
    viewBox="0 0 1200 340"
    width="1200"
    height="340"
    aria-hidden="true"
    preserveAspectRatio={preserve}
  >
    <rect className="dusk-room" x="0" y="0" width="1200" height="340" />
    <g data-layer="sky">
      <rect className="dusk-sky" x="0" y="0" width="1200" height="148" />
      <circle className="dusk-star" cx="140" cy="40" r="2.2" />
      <circle className="dusk-star" cx="300" cy="28" r="1.6" />
      <circle className="dusk-star" cx="520" cy="52" r="2" />
      <circle className="dusk-star" cx="760" cy="34" r="1.6" />
      <circle className="dusk-star" cx="980" cy="44" r="2.2" />
      <circle className="dusk-star" cx="1120" cy="30" r="1.4" />
      <circle className="dusk-moon" cx="1060" cy="60" r="10" />
      <circle className="dusk-moon-cut" cx="1064" cy="57" r="9" />
    </g>
    <g data-layer="windows">
      <g className="dusk-window">
        <path d="M145 236 L145 126 A95 95 0 0 1 335 126 L335 236 Z" />
        <path className="dusk-mullion" d="M240 36 V236 M145 136 H335" />
      </g>
      <g className="dusk-window dusk-window-late">
        <path d="M505 236 L505 126 A95 95 0 0 1 695 126 L695 236 Z" />
        <path className="dusk-mullion" d="M600 36 V236 M505 136 H695" />
      </g>
      <g className="dusk-window">
        <path d="M865 236 L865 126 A95 95 0 0 1 1055 126 L1055 236 Z" />
        <path className="dusk-mullion" d="M960 36 V236 M865 136 H1055" />
      </g>
      <path className="dusk-frame" d="M145 236 L145 126 A95 95 0 0 1 335 126 L335 236 Z" />
      <path className="dusk-frame" d="M505 236 L505 126 A95 95 0 0 1 695 126 L695 236 Z" />
      <path className="dusk-frame" d="M865 236 L865 126 A95 95 0 0 1 1055 126 L1055 236 Z" />
      <path className="dusk-spill" d="M540 236 L660 236 L690 292 L510 292 Z" />
    </g>
    <g data-layer="desk">
      <circle className="dusk-lamp-glow" cx="820" cy="252" r="20" />
      <path className="dusk-line" d="M60 292 H1140 M120 292 V318 M1080 292 V318" />
      <path className="dusk-lamp" d="M806 236 L834 236 L828 218 L812 218 Z" />
      <path className="dusk-line" d="M820 236 V292" />
      <rect className="dusk-paper" x="150" y="276" width="26" height="5" />
      <rect className="dusk-paper" x="152" y="282" width="24" height="5" />
      <rect className="dusk-paper" x="1020" y="276" width="26" height="5" />
      <rect className="dusk-paper" x="1022" y="282" width="24" height="5" />
      <path className="dusk-pencil" d="M990 268 L1018 260" />
      <g className="dusk-plant" transform="translate(400,228) scale(0.7)">
        <path d="M24 92 C 24 64, 24 40, 24 10" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M24 64 C 15 60, 9 52, 9 43 C 17 45, 22 51, 24 58 Z" fill="currentColor" />
        <path d="M24 50 C 33 46, 39 38, 39 29 C 31 31, 26 37, 24 44 Z" fill="currentColor" />
        <path d="M24 34 C 16 30, 12 24, 12 18 C 19 20, 22 25, 24 30 Z" fill="currentColor" />
        <circle cx="24" cy="8" r="3" fill="currentColor" />
      </g>
      <path className="dusk-line" d="M0 340 H1200" />
    </g>
  </svg>
);

export default DuskArch;
