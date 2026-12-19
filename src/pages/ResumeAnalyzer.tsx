import React, { useState, useRef, useEffect } from 'react';
import { ResumeUploader } from '../components/resume/ResumeUploader';
import { ATSScoreCard } from '../components/resume/ATSScoreCard';
import { ResumeAnalysis } from '../components/resume/ResumeAnalysis';
import { Skeleton } from '../components/ui/Skeleton';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useGemini } from '../hooks/useGemini';
import { gemini } from '../services/gemini';
import { analyzeResumeLocally } from '../services/ats';
import { createJobsIndexCache, searchJobsIndex, SAMPLE_JOBS, type JobSearchHit } from '../services/jobs-index';
import { buildScoreBreakdown } from '../services/score-breakdown';
import { localAuditReason, type LocalAuditReason } from '../services/local-audit';
import { useAppStore, generateId } from '../store/appStore';
import { SavedResumeAnalysis } from '../types';
import { Terminal, Download, Info, Search } from 'lucide-react';
import '../styles/globals.css';
import '../styles/animations.css';
import '../styles/resume-proof.css';

/** Render the audit as a shareable Markdown report for download. */
function toMarkdownReport(analysis: SavedResumeAnalysis): string {
  const breakdown = buildScoreBreakdown(analysis);
  const lines = [
    `# HireMind resume report`,
    ``,
    `Role: ${analysis.jobRole}\nExperience: ${analysis.experienceLevel}\nDate: ${new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(analysis.timestamp)}`,
    analysis.isLocalAudit ? `Method: local check in your browser (full review unavailable)` : `Method: full review`,
    ``,
    `| Metric | Score |`,
    `| --- | ---: |`,
    `| Resume | ${analysis.atsScore}/100 |`,
    `| Content | ${analysis.contentScore}/100 |`,
    `| Format | ${analysis.formatScore}/100 |`,
    `| Overall | ${analysis.overallScore}/100 |`,
    ``,
    `## How the resume score is built`,
    ...breakdown.parts.map((p) => `- ${p.label}: ${p.points}/${p.weight} pts; ${p.detail}`),
    ...(breakdown.nextFix ? [``, `What to fix next: ${breakdown.nextFix.title}; ${breakdown.nextFix.description}`] : []),
    ``,
    `## Matched keywords`,
    analysis.matchedKeywords.length ? analysis.matchedKeywords.join(', ') : 'None',
    ``,
    `## Missing keywords`,
    analysis.missingKeywords.length ? analysis.missingKeywords.join(', ') : 'None',
    ``,
    `## Recommendations`,
    ...analysis.recommendations.map((r) => `- [${r.priority}] ${r.title}; ${r.description}`),
    ``,
    `## Resume checklist`,
    ...analysis.atsChecklist.map((c) => `- [${c.checked ? 'x' : ' '}] ${c.label}`),
    ``,
  ];
  return lines.join('\n');
}

export const ResumeAnalyzer: React.FC = () => {
  const { addResumeAnalysis, activeResume, setActiveResume } = useAppStore();
  const { execute, loading, error, reset } = useGemini(gemini.analyzeResume, 10, { announceError: false }); // cost 10 credits

  // Why the current result is a local audit (null when it is an AI review).
  const [auditReason, setAuditReason] = useState<LocalAuditReason | null>(
    activeResume?.isLocalAudit ? 'unavailable' : null,
  );

  // Jobs-index search: the raw resume text of the last analysis, and the
  // matching roles found in the index. The index is built once (the sample
  // postings are embedded a single time) and reused for later searches.
  // Embeddings are not charged credits - they run on the free Gemini tier.
  const [lastResumeText, setLastResumeText] = useState('');
  const [roleMatches, setRoleMatches] = useState<JobSearchHit[] | null>(null);
  const [rolesLoading, setRolesLoading] = useState(false);
  const [rolesError, setRolesError] = useState<string | null>(null);
  // Note shown when some postings could not be embedded: the search still
  // runs on the postings that did embed, and says which were left out.
  const [rolesNote, setRolesNote] = useState<string | null>(null);
  const [getJobsIndex] = useState(() => createJobsIndexCache(SAMPLE_JOBS, gemini.embedText));
  const reviewVersion = useRef(0);

  const handleFindRoles = async () => {
    if (rolesLoading || submittingRef.current || !lastResumeText.trim()) return;
    const version = reviewVersion.current;
    setRolesLoading(true);
    setRolesError(null);
    setRolesNote(null);
    try {
      const index = await getJobsIndex();
      if (version !== reviewVersion.current) return;
      const hits = await searchJobsIndex(index, lastResumeText, gemini.embedText);
      if (version !== reviewVersion.current) return;
      if (index.skipped.length > 0) {
        const count = index.skipped.length;
        setRolesNote(`${count} sample posting${count === 1 ? '' : 's'} could not be embedded and ${count === 1 ? 'was' : 'were'} left out of this search.`);
      }
      setRoleMatches(hits);
    } catch (err: unknown) {
      if (version !== reviewVersion.current) return;
      setRolesError(err instanceof Error ? err.message : 'The jobs index search failed.');
    } finally {
      setRolesLoading(false);
    }
  };

  // Synchronous in-flight guard. The `loading` state above lags a tick, so
  // two submits in the same tick (double-click, Enter + click) both passed
  // the old check: the second hit useGemini's guard, returned null, and was
  // misread as "AI unavailable", saving a spurious local audit while the
  // real AI call was still running. A ref updates synchronously, so the
  // second submit is dropped before it can do anything.
  const [focusRole, setFocusRole] = useState(false);
  const submittingRef = useRef(false);
  const reportHeading = useRef<HTMLHeadingElement>(null);
  const focusNextReport = useRef(false);
  useEffect(() => {
    if (!activeResume || loading || !focusNextReport.current) return;
    focusNextReport.current = false;
    reportHeading.current?.focus();
  }, [activeResume, loading]);

  const handleAnalyze = async (resumeText: string, jobRole: string, experienceLevel: string, jobDescription?: string) => {
    if (loading || submittingRef.current) return;
    submittingRef.current = true;
    focusNextReport.current = true;
    try {
      await runAnalysis(resumeText, jobRole, experienceLevel, jobDescription);
    } finally {
      submittingRef.current = false;
    }
  };

  const runAnalysis = async (resumeText: string, jobRole: string, experienceLevel: string, jobDescription?: string) => {
    // Keep the resume text for the jobs-index search; a new analysis clears
    // the previous matches so stale roles never show under a new resume.
    reviewVersion.current += 1;
    setLastResumeText(resumeText);
    setRoleMatches(null);
    setRolesError(null);
    setRolesNote(null);

    const creditsBefore = useAppStore.getState().credits;
    const result = await execute(resumeText, jobDescription);
    if (result) {
      setAuditReason(null);
      const savedAnalysis: SavedResumeAnalysis = {
        ...result,
        id: generateId(),
        timestamp: Date.now(),
        jobRole,
        experienceLevel
      };
      // Save in Zustand (which updates localStorage)
      addResumeAnalysis(savedAnalysis);
      return;
    }

    // AI unavailable (no key, quota, network) or out of credits: fall back
    // to the deterministic local audit instead of leaving the user with
    // only an error. The result is labelled as a local audit so nobody
    // mistakes it for AI judgement, and no credits are charged for it.
    // The reason matters: out of credits is not "unavailable", and the
    // banner says which it was so the refill button reads as the fix.
    const reason = localAuditReason(creditsBefore, 10);
    const local = analyzeResumeLocally(resumeText, jobDescription);
    const savedLocal: SavedResumeAnalysis = {
      ...local,
      id: generateId(),
      timestamp: Date.now(),
      jobRole,
      experienceLevel,
      isLocalAudit: true,
    };
    reset();
    setAuditReason(reason);
    addResumeAnalysis(savedLocal);
  };

  const handleDownloadReport = () => {
    if (!displayAnalysis) return;
    const blob = new Blob([toMarkdownReport(displayAnalysis)], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hiremind-resume-report-${displayAnalysis.jobRole.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'resume'}.md`;
    link.click();
    // Revoking synchronously can cancel the download in some browsers
    // (notably Firefox); give the navigation a moment to start first.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleReset = () => {
    setFocusRole(true);
    reset();
    setAuditReason(null);
    setActiveResume(null);
  };

  // Show active analysis from history or newly generated one
  const displayAnalysis = activeResume;

  return (
    <div className="container tool-page resume-page page-enter">
      <header className="proof-heading" data-view={displayAnalysis ? 'report' : 'worksheet'}>
        <div>
          <p className="proof-caption">{displayAnalysis ? 'Review report' : 'Career workspace'}</p>
          <h1 ref={reportHeading} tabIndex={-1}>{displayAnalysis ? 'Resume results' : 'Resume review'}</h1>
          <p className="proof-intro">{displayAnalysis ? displayAnalysis.jobRole : 'Read your resume against the role you want. Start with the text, then see what to revise.'}</p>
        </div>
        {displayAnalysis && !loading && <div className="proof-actions">
          <Button variant="ghost" onClick={handleDownloadReport}><Download size={16} aria-hidden="true" /> Download report</Button>
          <Button onClick={handleReset}>Review another resume</Button>
        </div>}
      </header>

      {loading && (
        <div className="review-loading" role="status">
          <div><span className="busy-mark" aria-hidden="true" /> Reviewing your resume…</div>
          <p className="muted">Checking keywords, sections, and formatting.</p>
          <div className="skeleton-grid-3" aria-hidden="true">
            <Skeleton height={100} />
            <Skeleton height={100} />
            <Skeleton height={100} />
          </div>
        </div>
      )}

      {/* Input Form / Uploader */}
      {!displayAnalysis && (
        <div hidden={loading}>
          <ResumeUploader onAnalyze={handleAnalyze} loading={loading} focusRole={focusRole} />
        </div>
      )}

      {/* Results View */}
      {!loading && displayAnalysis && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {displayAnalysis.isLocalAudit && (
            <Card role="status" hoverable={false} className="local-audit-note proof-method">
              <Info style={{ width: '20px', height: '20px', color: 'var(--accent-warning)', flexShrink: 0, marginTop: '2px' }} />
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                <strong style={{ color: 'var(--text-primary)' }}>Local resume check.</strong>{' '}
                {auditReason === 'credits'
                  ? 'You’re out of credits. This check ran on your own copy, looking at keywords, sections, numbers and formatting. To get rewritten lines and fuller notes, open Account and refill your credits.'
                  : 'This check ran on your own copy, looking at keywords, sections, numbers and formatting. Connect a key if you want rewritten lines and fuller notes.'}
              </p>
            </Card>
          )}
          <ATSScoreCard
            atsScore={displayAnalysis.atsScore}
            contentScore={displayAnalysis.contentScore}
            formatScore={displayAnalysis.formatScore}
          />
          {/* Detailed analysis cards */}
          <ResumeAnalysis key={displayAnalysis.id}
            analysis={displayAnalysis} 
            analysisId={displayAnalysis.id}
          />
          {/* Jobs-index semantic search: which roles in the index match this resume */}
          <section className="matching-roles" aria-labelledby="matching-roles-title">
            <h2 id="matching-roles-title"><Search size={18} aria-hidden="true" /> Matching roles</h2>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
              Compare your resume with sample job postings. Use the results to explore roles.
            </p>
            {!lastResumeText && <p className="muted">Review the resume again to search with its text.</p>}
            {lastResumeText && !roleMatches && (
              <Button onClick={handleFindRoles} disabled={rolesLoading} style={{ width: 'fit-content' }}>
                {rolesLoading ? <span role="status">Searching sample postings…</span> : rolesError ? 'Retry role search' : 'Find matching roles'}
              </Button>
            )}
            {rolesLoading && (
              <div role="status" aria-label="Searching sample postings" style={{ display: 'grid', gap: '12px' }}>
                <Skeleton height={64} />
                <Skeleton height={64} />
                <Skeleton height={64} />
              </div>
            )}
            {rolesError && (
              <p role="alert" style={{ fontSize: 'var(--text-xs)', color: 'var(--accent-danger)', lineHeight: 1.5, margin: 0 }}>
                {rolesError}
              </p>
            )}
            {rolesNote && (
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                {rolesNote}
              </p>
            )}
            {roleMatches && roleMatches.length === 0 && (
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                No roles in the index matched this resume closely.
              </p>
            )}
            {roleMatches && roleMatches.length > 0 && (
              <ol className="matched-role-list">
                {roleMatches.map(({ job, similarity }, index) => (
                  <li key={job.id} className="desk-enter" style={{ '--i': Math.min(index, 5) } as React.CSSProperties}>
                    <div>
                      <h3>{job.title}</h3>
                      <p>{job.company}, {job.location} ({job.source} posting)</p>
                    </div>
                    <strong className="numeric">
                      {new Intl.NumberFormat(undefined, { style: 'percent' }).format(similarity)} match
                    </strong>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      )}
      
      {/* Error state card */}
      {!loading && error && (
        <Card role="alert"
          hoverable={false} 
          style={{ 
            borderColor: 'var(--accent-danger)', 
            display: 'flex', 
            flexDirection: 'column', 
            gap: '16px',
            padding: '24px',
            marginTop: '16px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--accent-danger)' }}>
            <Terminal style={{ width: '24px', height: '24px' }} />
            <h4 style={{ fontSize: 'var(--text-md)', fontWeight: 600 }}>Couldn’t review this resume</h4>
          </div>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', lineHeight: 1.5, whiteSpace: 'pre-line' }}>
            {error.message || 'Check the resume text and try again.'}
          </p>
          <Button variant="danger" onClick={reset} style={{ width: 'fit-content' }}>
            Dismiss
          </Button>
        </Card>
      )}

    </div>
  );
};
export default ResumeAnalyzer;
