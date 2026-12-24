import { ResumeAnalysis, Question, AnswerFeedback, Roadmap } from '../types';

/**
 * A keyword list from a model response: trimmed, non-empty, and de-duplicated
 * without regard to case, in the order the model gave them.
 */
function cleanKeywordList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const entry of value) {
    const text = String(entry ?? '').trim();
    if (!text) continue;
    const key = text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(text);
  }
  return out;
}

/** Reject absent/malformed ratings instead of inventing a passing score. */
function requiredScore(value: unknown, maximum: number): number {
  if ((typeof value !== 'number' && typeof value !== 'string') ||
      (typeof value === 'string' && !value.trim())) {
    throw new Error('The assessment did not return valid scores. Please retry.');
  }
  const score = Number(value);
  if (!Number.isFinite(score) || score < 0 || score > maximum) {
    throw new Error('The assessment did not return valid scores. Please retry.');
  }
  return score;
}

/**
 * Strips markdown code blocks (e.g., ```json ... ```) from the LLM's raw text response
 * and parses the clean string as JSON. Invalid responses produce a safe error
 * without logging resume content or other personal data.
 */
export function parseGeminiJson<T>(rawText: string): T {
  let cleaned = rawText.trim();
  
  // E.g., if the LLM output is wrapped inside markdown tags, we need to extract the raw JSON
  if (cleaned.startsWith('```')) {
    cleaned = cleaned
      .replace(/^```json\s*/i, '') // Remove opening json codeblock tag
      .replace(/^```\s*/, '')     // Remove generic opening codeblock tag
      .replace(/\s*```$/, '');    // Remove closing codeblock tag
  }
  
  cleaned = cleaned.trim();
  
  try {
    return JSON.parse(cleaned) as T;
  } catch (error) {
    // Models sometimes wrap the payload in prose or a mid-text fence. Try the
    // first fenced block, then the outermost top-level {..} or [..] span, before
    // giving up. Responses may contain resumes and other personal data, so none
    // of these paths ever log the content.
    const fenced = /```(?:json)?\s*([\s\S]*?)\s*```/i.exec(cleaned);
    const candidates = [];
    if (fenced) candidates.push(fenced[1]);
    const openers = ['{', '['].map(c => cleaned.indexOf(c)).filter(i => i >= 0);
    if (openers.length) {
      const start = Math.min(...openers);
      const closer = cleaned[start] === '{' ? '}' : ']';
      const end = cleaned.lastIndexOf(closer);
      if (end > start) candidates.push(cleaned.slice(start, end + 1));
    }
    for (const candidate of candidates) {
      try {
        return JSON.parse(candidate) as T;
      } catch { /* try the next candidate */ }
    }
    throw new Error('API returned an invalid JSON response structure. Please retry.');
  }
}

/**
 * Normalizes and validates the raw resume audit data returned from the LLM.
 * This guarantees that even if the AI misses properties or formats scores as strings,
 * the UI will receive a clean, predictable object matching the ResumeAnalysis type.
 */
export function sanitizeResumeAnalysis(data: any): ResumeAnalysis {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Invalid resume analysis response: expected an object.');
  }

  const getScore = (value: unknown): number => requiredScore(value, 100);

  const atsScore = getScore(data.atsScore ?? data.ats_score ?? data.atsScoreCard);
  const contentScore = getScore(data.contentScore ?? data.content_score);
  const formatScore = getScore(data.formatScore ?? data.format_score);
  const overallScore = getScore(data.overallScore ?? data.overall_score ?? data.overall);

  // Normalize checklist guidelines and pass/warn/fail indicators. A single
  // section with a missing or out-of-range score degrades to unscored
  // instead of discarding the whole AI analysis, the rest of the audit is
  // still usable, and the gap is labelled rather than hidden.
  const sections = Array.isArray(data.sections)
    ? data.sections.map((s: any) => {
        const name = String(s?.name || 'Section');
        let score: number;
        try {
          score = getScore(s?.score);
        } catch {
          return {
            name,
            score: 0,
            status: 'warn' as const,
            feedback: ['This section could not be scored, the AI response was incomplete.'],
          };
        }
        return {
          name,
          score,
          status: ['pass', 'warn', 'fail'].includes(s?.status) ? s.status : 'warn',
          feedback: Array.isArray(s?.feedback) ? s.feedback.map(String) : []
        };
      })
    : [];

  // Parse recommendations and assign priority levels
  const recommendations = Array.isArray(data.recommendations)
    ? data.recommendations.map((r: any, idx: number) => ({
        id: String(r?.id || `rec-${idx}`),
        priority: ['HIGH', 'MED', 'LOW'].includes(r?.priority) ? r.priority : 'MED',
        title: String(r?.title || 'Recommendation'),
        description: String(r?.description || '')
      }))
    : [];

  // Keywords are trimmed, de-duplicated case-insensitively and never listed as
  // both present and missing. A model that returns the same word in both lists
  // would otherwise tell the reader to add a keyword the resume already has,
  // and the score breakdown would count that word twice. The claim of presence
  // wins: telling someone to add what they already wrote is the worse error.
  const matchedKeywords = cleanKeywordList(data.matchedKeywords ?? data.matched_keywords);
  const matchedKeys = new Set(matchedKeywords.map((keyword) => keyword.toLowerCase()));
  const missingKeywords = cleanKeywordList(data.missingKeywords ?? data.missing_keywords)
    .filter((keyword) => !matchedKeys.has(keyword.toLowerCase()));

  // Validate ATS checklist items and flags
  const atsChecklist = Array.isArray(data.atsChecklist ?? data.ats_checklist)
    ? (data.atsChecklist ?? data.ats_checklist).map((c: any) => ({
        label: String(c?.label || 'ATS Guideline'),
        checked: Boolean(c?.checked === true || c?.checked === 'true' || c?.status === 'pass')
      }))
    : [];

  // Parse suggested sentence-level rewrites
  const rewrites = Array.isArray(data.rewrites)
    ? data.rewrites.map((rw: any) => ({
        original: String(rw?.original || ''),
        improved: String(rw?.improved || rw?.star_improved || rw?.starImproved || '')
      }))
    : [];

  return {
    atsScore,
    contentScore,
    formatScore,
    overallScore,
    sections,
    recommendations,
    matchedKeywords,
    missingKeywords,
    atsChecklist,
    rewrites
  };
}

/**
 * Standardizes questions returned by the AI mock generator.
 * Maps category fields to standard types including DSA rounds.
 */
export function sanitizeInterviewQuestions(data: any): Question[] {
  const arr = Array.isArray(data) ? data : (Array.isArray(data?.questions) ? data.questions : []);
  return arr.map((q: any, idx: number) => ({
    id: String(q?.id || `q-${idx}`),
    text: String(q?.text || q?.question || 'No question text provided'),
    category: ['technical', 'behavioral', 'system-design', 'hr', 'dsa'].includes(q?.category) ? q.category : 'technical',
    difficulty: ['easy', 'medium', 'hard'].includes(q?.difficulty) ? q.difficulty : 'medium',
    expectedTopics: Array.isArray(q?.expectedTopics ?? q?.expected_topics) 
      ? (q.expectedTopics ?? q.expected_topics).map(String) 
      : []
  }));
}

/**
 * Validates evaluation scorecards for individual mock interview answers.
 * Scores are validated on a standard 1 to 10 rating scale.
 */
export function sanitizeAnswerFeedback(data: any): AnswerFeedback {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Invalid answer feedback response.');
  }

  const getScore = (value: unknown): number => requiredScore(value, 10);

  return {
    overallScore: getScore(data.overallScore ?? data.overall_score ?? data.overall),
    accuracy: getScore(data.accuracy),
    clarity: getScore(data.clarity),
    depth: getScore(data.depth),
    examples: getScore(data.examples),
    strengths: Array.isArray(data.strengths) ? data.strengths.map(String) : [],
    improvements: Array.isArray(data.improvements) ? data.improvements.map(String) : [],
    modelAnswer: String(data.modelAnswer ?? data.model_answer ?? 'N/A')
  };
}

/**
 * Sanitizes the structured learning path curriculum generated by the AI model.
 * Maps out stages, weekly outlines, recommended resource URLs, and skill deficits.
 */
function resourceUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return null;
    return url.href;
  } catch { return null; }
}

function finiteNumber(value: unknown, fallback: number, min: number, max: number): number {
  if (value === null || value === '' || typeof value === 'boolean') return fallback;
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
}

export function sanitizeRoadmap(data: any): Roadmap {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Invalid roadmap response.');
  }

  const role = String(data.role || 'Target Role');
  const totalWeeks = Math.round(finiteNumber(data.totalWeeks ?? data.total_weeks, 12, 1, 104));

  // Build the learning roadmap stages recursively
  const phases = Array.isArray(data.phases)
    ? data.phases.map((p: any, pIdx: number) => ({
        id: String(p?.id || `phase-${pIdx}`),
        title: String(p?.title || `Phase ${pIdx + 1}`),
        weeks: String(p?.weeks || ''),
        color: String(p?.color || '#A30D57'),
        topics: Array.isArray(p?.topics)
          ? p.topics.map((t: any, tIdx: number) => ({
              id: String(t?.id || `topic-${pIdx}-${tIdx}`),
              name: String(t?.name || 'Topic'),
              level: ['Beginner', 'Intermediate', 'Advanced'].includes(t?.level) ? t.level : 'Intermediate',
              description: String(t?.description || ''),
              whyItMatters: String(t?.whyItMatters ?? t?.why_it_matters ?? ''),
              resources: Array.isArray(t?.resources)
                ? t.resources.flatMap((r: any) => {
                    const url = resourceUrl(r?.url);
                    return url ? [{
                      type: ['video', 'article', 'project', 'quiz'].includes(r?.type) ? r.type : 'article',
                      title: String(r?.title || 'Resource Link'), url
                    }] : [];
                  })
                : []
            }))
          : []
      }))
    : [];

  // Parse user skill gap recommendations
  const skillGaps = Array.isArray(data.skillGaps ?? data.skill_gaps)
    ? (data.skillGaps ?? data.skill_gaps).map((g: any) => ({
        name: String(g?.name || 'Skill'),
        demandPercentage: finiteNumber(g?.demandPercentage ?? g?.demand_percentage, 50, 0, 100),
        gapPercentage: finiteNumber(g?.gapPercentage ?? g?.gap_percentage, 30, 0, 100)
      }))
    : [];

  return {
    role,
    totalWeeks,
    phases,
    skillGaps
  };
}
