import type { SavedRoadmap } from '../types';
import { weeklyStudyHours } from './study-pace';

/**
 * A saved study plan as a Markdown file.
 *
 * A plan lived only on screen: leave the page and the checklist of topics,
 * their resources and the phase progress were gone until the plan was
 * reopened. This turns the saved plan into a file a person can work through
 * offline or print. Everything comes from the saved plan; a field the plan
 * does not have is left out rather than filled with placeholder text.
 */

const day = (timestamp: number): string => new Date(timestamp).toISOString().slice(0, 10);

export function roadmapReportFileName(plan: SavedRoadmap): string {
  const slug = plan.role
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'study-plan';
  return `hiremind-study-plan-${slug}-${day(plan.timestamp)}.md`;
}

export function buildRoadmapReport(plan: SavedRoadmap): string {
  const topicCount = plan.phases.reduce((total, phase) => total + phase.topics.length, 0);
  const completed = new Set(plan.completedPhases ?? []);
  const lines: string[] = [
    `# Study plan: ${plan.role}`,
    '',
    `${day(plan.timestamp)} - ${plan.totalWeeks} weeks - ${topicCount} topic${topicCount === 1 ? '' : 's'}`
    + ` - about ${weeklyStudyHours(plan.totalWeeks)} hours a week`,
    '',
  ];
  if (plan.experienceLevel) lines.push(`Level: ${plan.experienceLevel}`, '');
  if (plan.currentSkills.length > 0) lines.push(`Already known: ${plan.currentSkills.join(', ')}`, '');

  if (plan.skillGaps.length > 0) {
    lines.push('## Skills to work on', '');
    for (const gap of plan.skillGaps) {
      lines.push(`- ${gap.name}: ${gap.demandPercentage}% demand, your gap ${gap.gapPercentage}%`);
    }
    lines.push('');
  }

  lines.push('## Phases', '');
  if (plan.phases.length === 0) {
    lines.push('This plan has no phases.', '');
  }
  plan.phases.forEach((phase, index) => {
    const weeks = phase.weeks ? ` (${phase.weeks})` : '';
    const state = completed.has(phase.id) ? ' - done' : '';
    lines.push(`### ${index + 1}. ${phase.title}${weeks}${state}`, '');
    if (phase.topics.length === 0) {
      lines.push('No topics listed for this phase.', '');
      return;
    }
    for (const topic of phase.topics) {
      lines.push(`- [ ] ${topic.name} - ${topic.level}`);
      if (topic.description) lines.push(`  ${topic.description}`);
      if (topic.whyItMatters) lines.push(`  Why it matters: ${topic.whyItMatters}`);
      for (const resource of topic.resources) {
        lines.push(`  - [${resource.title}](${resource.url}) (${resource.type})`);
      }
    }
    lines.push('');
  });

  lines.push('---', '', `Saved from HireMind on ${day(Date.now())}.`, '');
  return lines.join('\n');
}
