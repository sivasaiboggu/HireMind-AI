import { PageHeading, WorkSheet } from '../components/ui/PageHeading';
import React, { useState, useRef } from 'react';
import { ResumeUploader } from '../components/resume/ResumeUploader';
import { ATSScoreCard } from '../components/resume/ATSScoreCard';
import { ResumeAnalysis } from '../components/resume/ResumeAnalysis';
import { Skeleton } from '../components/ui/Skeleton';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useGemini } from '../hooks/useGemini';
import { gemini } from '../services/gemini';
import { analyzeResumeLocally } from '../services/ats';
import { buildJobsIndex, searchJobsIndex, SAMPLE_JOBS, type JobsIndex, type JobSearchHit } from '../services/jobs-index';
import { buildScoreBreakdown } from '../services/score-breakdown';
import { localAuditReason, type LocalAuditReason } from '../services/local-audit';
import { useAppStore, generateId } from '../store/appStore';
import { SavedResumeAnalysis } from '../types';
import { Terminal, Download, Info, Search } from 'lucide-react';
import '../styles/globals.css';
import '../styles/animations.css';

/** Render the audit as a shareable Markdown report for download. */
function toMarkdownReport(analysis: SavedResumeAnalysis): string {
  const breakdown = buildScoreBreakdown(analysis);
  const lines = [
    `# HireMind AI resume ATS report`,
    ``,
    `Role: ${analysis.jobRole}\nExperience: ${analysis.experienceLevel}\nDate: ${new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(analysis.timestamp)}`,
    analysis.isLocalAudit ? `Method: local deterministic audit (AI was unavailable)` : `Method: AI analysis`,
    ``,
    `| Metric | Score |`,
    `| --- | ---: |`,
    `| ATS | ${analysis.atsScore}/100 |`,
    `| Content | ${analysis.contentScore}/100 |`,
    `| Format | ${analysis.formatScore}/100 |`,
    `| Overall | ${analysis.overallScore}/100 |`,
    ``,
    `## How the ATS score is built`,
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
    `## ATS checklist`,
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
  const jobsIndexRef = useRef<JobsIndex | null>(null);

  const handleFindRoles = async () => {
    if (rolesLoading || !lastResumeText.trim()) return;
    setRolesLoading(true);
    setRolesError(null);
    setRolesNote(null);
    try {
      if (!jobsIndexRef.current) {
        jobsIndexRef.current = await buildJobsIndex(SAMPLE_JOBS, (text) => gemini.embedText(text));
        if (jobsIndexRef.current.jobs.length === 0) {
          setRolesError('Couldn’t load the jobs index. Check your Google AI connection and try again.');
          return;
        }
        if (jobsIndexRef.current.skipped.length > 0) {
          const count = jobsIndexRef.current.skipped.length;
          setRolesNote(`${count} sample posting${count === 1 ? '' : 's'} could not be embedded and ${count === 1 ? 'was' : 'were'} left out of this search.`);
        }
      }
      const hits = await searchJobsIndex(jobsIndexRef.current, lastResumeText, (text) => gemini.embedText(text), 5);
      setRoleMatches(hits);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'The jobs index search failed.';
      setRolesError(message);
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
  const submittingRef = useRef(false);

  const handleAnalyze = async (resumeText: string, jobRole: string, experienceLevel: string, jobDescription?: string) => {
    if (loading || submittingRef.current) return;
    submittingRef.current = true;
    try {
      await runAnalysis(resumeText, jobRole, experienceLevel, jobDescription);
    } finally {
      submittingRef.current = false;
    }
  };

  const runAnalysis = async (resumeText: string, jobRole: string, experienceLevel: string, jobDescription?: string) => {
    // Keep the resume text for the jobs-index search; a new analysis clears
    // the previous matches so stale roles never show under a new resume.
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
    link.download = `hiremind-ats-report-${displayAnalysis.jobRole.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'resume'}.md`;
    link.click();
    // Revoking synchronously can cancel the download in some browsers
    // (notably Firefox); give the navigation a moment to start first.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleReset = () => {
    reset();
    setAuditReason(null);
    setActiveResume(null);
  };

  // Show active analysis from history or newly generated one
  const displayAnalysis = activeResume;

  return (
    <div className="container tool-page resume-page">
      <PageHeading
        title={displayAnalysis ? 'Resume results' : 'Resume review'}
        action={displayAnalysis && !loading && (
          <>
            <Button variant="ghost" onClick={handleDownloadReport}>
              <Download size={16} aria-hidden="true" /> Download report
            </Button>
            <Button onClick={handleReset}>Review another resume</Button>
          </>
        )}
      >
        {displayAnalysis ? displayAnalysis.jobRole : 'Check how your resume lines up with the job you want.'}
      </PageHeading>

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
          <WorkSheet note={
            <>
              <h2>What you’ll get</h2>
              <ul>
                <li>An ATS score and missing keywords.</li>
                <li>Checks for section structure and formatting.</li>
                <li>Bullet rewrites when AI review is available.</li>
              </ul>
              <p>Add a job description for a closer keyword match.</p>
            </>
          }>
            <ResumeUploader onAnalyze={handleAnalyze} loading={loading} />
          </WorkSheet>
        </div>
      )}

      {/* Results View */}
      {!loading && displayAnalysis && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          <ATSScoreCard
            atsScore={displayAnalysis.atsScore}
            contentScore={displayAnalysis.contentScore}
            formatScore={displayAnalysis.formatScore}
          />
          {displayAnalysis.isLocalAudit && (
            <Card role="status" hoverable={false} className="local-audit-note">
              <Info style={{ width: '20px', height: '20px', color: 'var(--accent-warning)', flexShrink: 0, marginTop: '2px' }} />
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                <strong style={{ color: 'var(--text-primary)' }}>Local ATS audit.</strong>{' '}
                {auditReason === 'credits'
                  ? 'You’re out of AI credits. This review checked keywords, sections, numbers, and formatting in your browser. To get rewrites and section feedback, open Account and refill your credits.'
                  : 'This review checked keywords, sections, numbers, and formatting in your browser. Connect a Google AI key for rewrites and section feedback.'}
              </p>
            </Card>
          )}
          {/* Detailed analysis cards */}
          <ResumeAnalysis key={displayAnalysis.id}
            analysis={displayAnalysis} 
            analysisId={displayAnalysis.id}
          />
          {/* Jobs-index semantic search: which roles in the index match this resume */}
          <Card hoverable={false} style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '20px 24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Search style={{ width: '20px', height: '20px', color: 'var(--accent-primary)', flexShrink: 0 }} />
              <h3 style={{ fontSize: 'var(--text-md)', fontWeight: 600, margin: 0 }}>Matching roles</h3>
            </div>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
              Compare your resume with sample job postings. Use the results to explore roles.
            </p>
            {!lastResumeText && <p className="muted">Review the resume again to search with its text.</p>}
            {lastResumeText && !roleMatches && (
              <Button onClick={handleFindRoles} disabled={rolesLoading} style={{ width: 'fit-content' }}>
                {rolesLoading ? 'Searching sample postings…' : rolesError ? 'Retry role search' : 'Find matching roles'}
              </Button>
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
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {roleMatches.map((hit) => (
                  <li key={hit.job.id} style={{ display: 'flex', flexDirection: 'column', gap: '2px', borderTop: '1px solid var(--border-subtle)', paddingTop: '12px' }}>
                    <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {hit.job.title} <small className="numeric">{new Intl.NumberFormat(undefined, { style: 'percent' }).format(hit.similarity)} match</small>
                    </span>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                      {hit.job.company}, {hit.job.location} ({hit.job.source} posting)
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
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
