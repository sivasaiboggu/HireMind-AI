import React from 'react';

/**
 * MarkedSheet: the sign-in hero, drawn in code. A resume sheet marked
 * up in pink: ruled lines for the resume, three marker ticks down the
 * margin, one circled line, and a margin note. The marker strokes draw
 * themselves once on load, then stay still. No numbers: the sheet is
 * an example of the work, not a score.
 */
export const MarkedSheet: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    className={className ?? 'auth-marked'}
    viewBox="0 0 1200 340"
    preserveAspectRatio="xMidYMid meet"
    role="img"
    aria-label="A resume sheet marked up in pink"
  >
    {/* Second sheet behind, offset for depth. */}
    <rect className="mark-sheet" x="396" y="40" width="440" height="284" rx="4"
      fill="var(--bg-elevated)" stroke="var(--border-subtle)" transform="rotate(-2 616 182)" />
    {/* The sheet itself. */}
    <rect className="mark-sheet" x="380" y="24" width="440" height="292" rx="4" />
    {/* Name and role lines. */}
    <line className="mark-rule-strong" x1="430" y1="66" x2="700" y2="66" />
    <line className="mark-rule" x1="430" y1="92" x2="620" y2="92" />
    {/* Body lines. */}
    <line className="mark-rule" x1="430" y1="136" x2="770" y2="136" />
    <line className="mark-rule" x1="430" y1="164" x2="740" y2="164" />
    <line className="mark-rule" x1="430" y1="192" x2="770" y2="192" />
    <line className="mark-rule" x1="430" y1="236" x2="700" y2="236" />
    <line className="mark-rule" x1="430" y1="264" x2="760" y2="264" />
    <line className="mark-rule" x1="430" y1="292" x2="640" y2="292" />
    {/* Marker ticks down the margin. */}
    <path className="mark-tick mark-draw" d="M398 128 l7 7 l12 -14" />
    <path className="mark-tick mark-draw mark-draw-late" d="M398 156 l7 7 l12 -14" />
    <path className="mark-tick mark-draw mark-draw-late" d="M398 184 l7 7 l12 -14" />
    {/* The circled line. */}
    <ellipse className="mark-circle" cx="600" cy="136" rx="58" ry="20" />
    {/* Margin note, hidden on small screens where it would be unreadable. */}
    <g className="mark-note-group">
      <text className="mark-note" x="880" y="146" transform="rotate(-3 880 146)">strong opening</text>
      <line className="mark-tick mark-line mark-draw-late" x1="880" y1="158" x2="990" y2="154" />
    </g>
  </svg>
);
