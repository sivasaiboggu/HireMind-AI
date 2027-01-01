import type { ResumeAnalysis } from '../types';

/**
 * Explains how the deterministic ATS score is built, in plain language.
 *
 * The weights mirror src/services/ats.ts exactly (keywords 40, sections 25,
 * format 15, content 20), and every rate is derived from the audit result
 * itself — matched/missing keywords, passed sections, format and content
 * scores — so for a local audit the parts add up to the ATS score (±1 from
 * rounding). For an AI analysis the model's own atsScore is its judgement
 * and can differ from this recomputation; callers must not claim the parts
 * sum to it — they show where the points come from, not a second total.
 * Nothing here invents a number: a part with no evidence behind it scores 0.
 */

export interface ScorePart {
  /** What the part measures, e.g. "Job keywords". */
  label: string;
  /** Weight in the ATS score, in points out of 100. */
  weight: number;
  /** Fraction of this part earned, 0–1. */
  rate: number;
  /** Points this part contributes to the ATS score (weight × rate, rounded). */
  points: number;
  /** One concrete line of evidence, e.g. "12 of 30 job keywords found". */
  detail: string;
}

export interface ScoreBreakdown {
  parts: ScorePart[];
  /** Points the four parts add up to. For a local audit this equals the ATS
   * score (±1 from rounding); for an AI analysis it can differ from the
   * model's own atsScore, which is the model's judgement. */
  totalPoints: number;
  /** The single highest-impact fix, or null when every driver is already full. */
  nextFix: { title: string; description: string } | null;
}

export function buildScoreBreakdown(analysis: ResumeAnalysis): ScoreBreakdown {
  const keywordTotal = analysis.matchedKeywords.length + analysis.missingKeywords.length;
  const keywordRate = keywordTotal ? analysis.matchedKeywords.length / keywordTotal : 1;
  // A section that scored below full marks is not the same as one that is
  // absent. Only a section judged absent (score 0) is called missing; a
  // section the analysis could not score carries status 'warn' and is
  // reported as needing work, never as missing, because telling someone to
  // add a section they already wrote is the worse error.
  const atFullMarks = analysis.sections.filter((s) => s.score === 100);
  const absent = (s: { score: number; status?: string }) => s.score === 0 && s.status !== 'warn';
  const missingSections = analysis.sections.filter(absent).map((s) => s.name);
  const shortSections = analysis.sections
    .filter((s) => s.score !== 100 && !absent(s))
    .map((s) => s.name);

  const passedSections = atFullMarks.length;
  const sectionRate = analysis.sections.length ? passedSections / analysis.sections.length : 0;
  const formatRate = analysis.formatScore / 100;
  const contentRate = analysis.contentScore / 100;

  const parts: ScorePart[] = [
    {
      label: 'Job keywords',
      weight: 40,
      rate: keywordRate,
      points: Math.round(40 * keywordRate),
      detail: keywordTotal
        ? `${analysis.matchedKeywords.length} of ${keywordTotal} job keywords found`
        : 'No job description given. Keywords counted as fully covered, so add one for a stricter score',
    },
    {
      label: 'Sections',
      weight: 25,
      rate: sectionRate,
      points: Math.round(25 * sectionRate),
      detail: analysis.sections.length
        ? `${passedSections} of ${analysis.sections.length} expected sections at full marks` +
          (missingSections.length ? `. Missing: ${missingSections.join(', ')}` : '') +
          (shortSections.length ? `. Needs work: ${shortSections.join(', ')}` : '')
        : 'No sections checked',
    },
    {
      label: 'Format',
      weight: 15,
      rate: formatRate,
      points: Math.round(15 * formatRate),
      detail: `Format score ${analysis.formatScore}/100 (contact details, length, symbols)`,
    },
    {
      label: 'Content',
      weight: 20,
      rate: contentRate,
      points: Math.round(20 * contentRate),
      detail: `Content score ${analysis.contentScore}/100 (quantified results, action verbs, bullets)`,
    },
  ];

  const totalPoints = parts.reduce((sum, p) => sum + p.points, 0);

  const remainingGain = (part: ScorePart) => part.weight * (1 - part.rate);
  const weakest = parts.filter((part) => remainingGain(part) > 0)
    .sort((a, b) => remainingGain(b) - remainingGain(a))[0];
  let nextFix: ScoreBreakdown['nextFix'] = null;
  if (weakest) {
    if (weakest.label === 'Job keywords') {
      nextFix = {
        title: `Add missing keywords: ${analysis.missingKeywords.slice(0, 3).join(', ')}`,
        description:
          'Keywords carry the most weight in the score. Add them only where you genuinely have the experience.',
      };
    } else if (weakest.label === 'Sections') {
      nextFix = {
        // Name what is actually wrong: a section nobody wrote needs adding,
        // a section that scored low needs strengthening.
        title: missingSections.length
          ? `Add missing sections: ${missingSections.join(', ')}`
          : `Strengthen sections: ${shortSections.join(', ')}`,
        description:
          'ATS parsers score resumes by recognised headings. A missing section can cost the whole application before a human reads it.',
      };
    } else if (weakest.label === 'Content') {
      nextFix = {
        title: 'Quantify more achievements',
        description:
          'Add numbers (%, users, latency, cost saved) to at least 3 bullet points and lead each bullet with a strong action verb.',
      };
    } else {
      nextFix = {
        title: 'Tidy up the format',
        description:
          'Put a plain-text email and phone number at the top, keep the resume to 250–1200 words, and avoid decorative symbols.',
      };
    }
  }

  return { parts, totalPoints, nextFix };
}
