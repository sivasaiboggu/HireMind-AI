import { clamp } from './numbers';

/**
 * Career readiness from the two signals the dashboard actually has: the
 * last ATS score (0–100) and the average interview score (0–10, scaled to
 * 0–100). Both signals count equally when both exist; with only one, the
 * readiness is that signal as-is — no invented discount for having done
 * only one kind of work. With neither, readiness is 0 and the dashboard
 * shows an empty state instead of a number.
 */
export function careerReadiness(
  atsScore: number | undefined,
  avgInterviewScore10: number | undefined,
): number {
  const interview = avgInterviewScore10 === undefined ? undefined : avgInterviewScore10 * 10;
  const score = atsScore === undefined || interview === undefined
    ? atsScore ?? interview ?? 0
    : (atsScore + interview) / 2;
  return Math.round(clamp(score, 0, 100));
}
