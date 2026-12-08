/**
 * Weekly study-time recommendation for a study plan.
 *
 * The page used to read the timeline from component state (the value the
 * setup form was last submitted with). That state is not saved with the
 * plan: open a saved plan from the dashboard, or revisit the page after
 * navigating away, and every plan showed the same 10 hours a week,
 * whatever timeline it was built for. The plan's own totalWeeks is the
 * only timeline evidence that survives saving, so the recommendation is
 * derived from it: a compressed plan needs more hours per week, a long one
 * fewer.
 */
export function weeklyStudyHours(totalWeeks: number): number {
  if (!Number.isFinite(totalWeeks) || totalWeeks <= 0) return 10;
  if (totalWeeks <= 13) return 15; // a ~3 month plan
  if (totalWeeks >= 48) return 6; // a ~1 year plan
  return 10; // a ~6 month plan
}
