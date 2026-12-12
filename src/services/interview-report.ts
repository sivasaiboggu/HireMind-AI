import type { SavedInterview } from '../types';

/**
 * A finished mock interview as a Markdown file.
 *
 * The resume review already downloads a report, but an interview session
 * only existed on screen: leave the page and the only way back was to
 * reopen the saved session. This turns a session into a file a person can
 * keep, reread before the real interview, or show a mentor.
 *
 * Everything here comes from the saved session: the score it recorded, the
 * per-category averages of those same answer scores, the improvement notes
 * the feedback produced, and each answer with its own scores. A part with
 * nothing behind it is left out rather than filled in.
 */

const day = (timestamp: number): string => new Date(timestamp).toISOString().slice(0, 10);

const oneDecimal = (value: number): string => (Math.round(value * 10) / 10).toFixed(1);

export function interviewReportFileName(session: SavedInterview): string {
  const slug = session.config.jobRole
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'interview';
  return `hiremind-interview-report-${slug}-${day(session.timestamp)}.md`;
}

export function buildInterviewReport(session: SavedInterview): string {
  const { config, answers, overallScore } = session;
  const stack = config.techStack.length > 0 ? ` - ${config.techStack.join(', ')}` : '';
  const lines: string[] = [
    `# Mock interview: ${config.jobRole}`,
    '',
    `${day(session.timestamp)} - ${config.difficulty} - ${config.interviewType.replace('-', ' ')}${stack}`,
    '',
    `Overall: ${oneDecimal(overallScore)} / 10 across ${answers.length} answer${answers.length === 1 ? '' : 's'}`,
    '',
  ];

  // Category averages of the same answer scores shown below, alphabetical so
  // the file reads the same on every generation.
  const categories = new Map<string, { total: number; count: number }>();
  for (const { question, feedback } of answers) {
    const previous = categories.get(question.category) ?? { total: 0, count: 0 };
    categories.set(question.category, { total: previous.total + feedback.overallScore, count: previous.count + 1 });
  }
  if (categories.size > 0) {
    lines.push('## Scores by category', '');
    for (const category of [...categories.keys()].sort()) {
      const { total, count } = categories.get(category)!;
      lines.push(`- ${category.replace('-', ' ')}: ${oneDecimal(total / count)} / 10 (${count} answer${count === 1 ? '' : 's'})`);
    }
    lines.push('');
  }

  // The same deduplicated list the screen shows under "For your next
  // interview", in the order the feedback first raised each point.
  const improvements = [...new Set(answers.flatMap(({ feedback }) => feedback.improvements))];
  if (improvements.length > 0) {
    lines.push('## What to work on', '', ...improvements.map((item) => `- ${item}`), '');
  }

  lines.push('## Answers', '');
  if (answers.length === 0) {
    lines.push('This session has no saved answers.', '');
  } else {
    answers.forEach((answer, index) => {
      lines.push(`### ${index + 1}. ${answer.question.text} (${oneDecimal(answer.feedback.overallScore)} / 10)`, '');
      lines.push(`Category: ${answer.question.category.replace('-', ' ')}`, '');
      lines.push('Your answer:', '', answer.userAnswer.trim() || 'No answer was recorded.', '');
      const feedback = answer.feedback;
      lines.push(
        `Scores: accuracy ${oneDecimal(feedback.accuracy)}, clarity ${oneDecimal(feedback.clarity)}, `
        + `depth ${oneDecimal(feedback.depth)}, examples ${oneDecimal(feedback.examples)}`,
        '',
      );
      if (feedback.strengths.length > 0) {
        lines.push('What worked:', '', ...feedback.strengths.map((item) => `- ${item}`), '');
      }
      if (feedback.improvements.length > 0) {
        lines.push('What to work on:', '', ...feedback.improvements.map((item) => `- ${item}`), '');
      }
      if (feedback.modelAnswer.trim()) {
        lines.push('Example answer:', '', feedback.modelAnswer.trim(), '');
      }
    });
  }

  lines.push('---', '', `Saved from HireMind on ${day(Date.now())}.`, '');
  return lines.join('\n');
}
