import React, { useState, useRef, useId, useMemo } from 'react';
import { FileText, AlertCircle, ArrowRight, Check } from 'lucide-react';
import { Button } from '../ui/Button';
import { z } from 'zod/mini';

const MIN_RESUME_WORDS = 20;
const wordCount = (text: string) => text.trim().split(/\s+/u).filter(Boolean).length;
const roleInput = z.string().check(z.trim(), z.minLength(1));

interface ResumeUploaderProps {
  onAnalyze: (resumeText: string, jobRole: string, experienceLevel: string, jobDescription?: string) => Promise<void>;
  loading: boolean;
  focusRole?: boolean;
}

export const ResumeUploader: React.FC<ResumeUploaderProps> = ({
  onAnalyze,
  loading,
  focusRole = false
}) => {
  const [jobRole, setJobRole] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('2-5 YEARS');
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState('');
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState('');
  const [textError, setTextError] = useState('');
  const [roleError, setRoleError] = useState('');
  const words = useMemo(() => wordCount(resumeText), [resumeText]);
  const hasRole = Boolean(jobRole.trim());
  const hasText = words >= MIN_RESUME_WORDS;
  const ready = hasRole && hasText && !parsing;
  const fieldId = useId();
  const roleRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  React.useEffect(() => {
    if (focusRole) roleRef.current?.focus();
  }, [focusRole]);
  // Drag-enter/leave fire per child element, so a bare boolean flickers as
  // the pointer crosses the dropzone's children. Count depth instead: the
  // highlight stays on until the drag truly leaves the whole dropzone.
  const dragDepth = useRef(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Extract raw text from PDF blocks using pdfjs-dist in the browser
  const extractTextFromPdf = async (file: File): Promise<string> => {
    // Local audits must not lose PDF input when the network is unavailable.
    // Use the worker shipped with the same locked PDF.js version as the parser.
    const [pdfjs, { default: workerUrl }, arrayBuffer] = await Promise.all([
      import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url'), file.arrayBuffer(),
    ]);
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
    const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';
    
    // Resumes are a few pages; cap the work so a pathological multi-hundred
    // page PDF cannot hang the tab parsing page after page.
    const pages = Math.min(pdf.numPages, MAX_PDF_PAGES);
    for (let i = 1; i <= pages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      // TextMarkedContent items carry no .str - guard so "undefined" never
      // leaks into the extracted text.
      fullText += textContent.items.map((item: any) => item.str ?? '').join(' ') + '\n';
    }
    return fullText;
  };

  const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB - large scans waste parse time
  const MAX_PDF_PAGES = 40;


  const handleFile = async (file: File) => {
    // Some browsers and OS share dialogs report no MIME type (or a generic
    // octet-stream) for PDFs - accept by extension in that case instead of
    // rejecting a valid resume.
    const looksLikePdf = file.type === 'application/pdf' ||
      file.type === '' ||
      file.type === 'application/octet-stream';
    if (!looksLikePdf || !file.name.toLowerCase().endsWith('.pdf')) {
      setParseError('Choose a PDF or paste your resume text.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setParseError(`This PDF is ${new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(file.size / 1024 / 1024)} MB. Choose a PDF up to 5 MB.`);
      return;
    }
    setTextError('');
    setParsing(true);
    setParseError('');
    try {
      const text = await extractTextFromPdf(file);
      if (wordCount(text) < MIN_RESUME_WORDS) {
        setParseError('This PDF has too little readable text. Paste the full resume below.');
        setResumeText('');
        setFileName('');
        return;
      }
      // Only claim success once the text is actually extracted - previously
      // the name was shown as "loaded successfully" even when parsing failed.
      setFileName(file.name);
      setResumeText(text);
    } catch {
      setParseError('Couldn’t read this PDF. Choose it again or paste your resume text.');
      setFileName('');
    } finally {
      setParsing(false);
    }
  };

  const onDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    dragDepth.current += 1;
    setIsDragging(true);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const onDragLeave = () => {
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    dragDepth.current = 0;
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  // Keyboard users cannot click the dropzone: Enter/Space opens the file
  // picker, and the focus ring comes from the global :focus-visible rule.
  const handleSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Clear the input so picking the same file again still fires onChange.
    // Without this, re-selecting a file that failed to parse did nothing -
    // the value never changed, so no event fired and the user was stuck.
    e.target.value = '';
    if (file) handleFile(file);
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const role = roleInput.safeParse(jobRole);
    if (!role.success) {
      setRoleError('Enter the target role.');
      roleRef.current?.focus();
      return;
    }
    if (!resumeText.trim()) {
      setTextError('Choose a PDF or paste your resume text.');
      textRef.current?.focus();
      return;
    }
    if (!hasText) {
      setTextError('Paste the full resume. The review needs at least 20 words.');
      textRef.current?.focus();
      return;
    }
    void onAnalyze(resumeText, role.data, experienceLevel, jobDescription);
  };

  return (
    <form onSubmit={handleSubmit} className="proof-layout" noValidate>
      <div className="proof-sheet">
        <div className="proof-section">
          <h2 className="proof-section-heading"><span aria-hidden="true">01</span> The role</h2>
          <div className="control-pair">
            <label className="form-field"><span id={`${fieldId}-role-label`}>Target role</span>
              <input ref={roleRef} aria-labelledby={`${fieldId}-role-label`} required placeholder="Frontend engineer" value={jobRole}
                aria-invalid={!!roleError} aria-describedby={roleError ? `${fieldId}-role` : undefined}
                onChange={(event) => { setJobRole(event.target.value); setRoleError(''); }} />
              {roleError && <span id={`${fieldId}-role`} className="form-error" role="alert">{roleError}</span>}
            </label>
            <label className="form-field">Experience level
              <select value={experienceLevel} onChange={(event) => setExperienceLevel(event.target.value)}>
                <option value="0-2 YEARS">Junior (0–2 years)</option>
                <option value="2-5 YEARS">Experienced (2–5 years)</option>
                <option value="5+ YEARS">Senior or staff (5+ years)</option>
                <option value="10+ YEARS">Principal or executive (10+ years)</option>
              </select>
            </label>
          </div>

        </div>
        <div className="proof-section">
          <h2 className="proof-section-heading"><span aria-hidden="true">02</span> The resume</h2>
          <div className="resume-upload">
            <input type="file" ref={fileInputRef} hidden accept=".pdf" onChange={handleSelectFile} />
            <button
              type="button"
              className="upload-field"
              data-dragging={isDragging}
              onDragEnter={onDragEnter}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              onClick={triggerFileSelect}
              disabled={parsing}
              aria-busy={parsing}
              aria-describedby={parseError ? `${fieldId}-pdf` : undefined}
            >
              {parsing ? <span className="busy-mark" aria-hidden="true" /> : <FileText size={18} strokeWidth={1.5} aria-hidden="true" />}
              <span>
                <strong>{parsing ? 'Reading your PDF…' : fileName || 'Choose a resume PDF'}</strong>
                <small>{parsing ? 'Extracting text' : fileName ? 'Replace PDF' : 'Or drop a PDF up to 5 MB.'}</small>
              </span>
            </button>

            {parseError && <p id={`${fieldId}-pdf`} className="form-error" role="alert"><AlertCircle size={16} aria-hidden="true" />{parseError}</p>}
            <p className="sr-only" role="status">{parsing ? 'Reading your PDF…' : fileName ? 'Resume text is ready to review.' : ''}</p>
          </div>

          <label className="form-field"><span id={`${fieldId}-text-label`}>Resume text</span>
            <textarea ref={textRef} aria-labelledby={`${fieldId}-text-label`} rows={4} placeholder="Paste your resume or check the text from your PDF." value={resumeText}
              aria-invalid={!!textError} aria-describedby={[`${fieldId}-minimum`, textError && `${fieldId}-text`].filter(Boolean).join(' ')}
              onChange={(event) => { setResumeText(event.target.value); setTextError(''); }} />
            {textError && <span id={`${fieldId}-text`} className="form-error" role="alert">{textError}</span>}
          </label>
          <div className="proof-wordline">
            <span id={`${fieldId}-minimum`}>At least {MIN_RESUME_WORDS} words.</span>
            <span aria-hidden="true" className="numeric">{words === 1 ? '1 word' : `${words.toLocaleString()} words`}</span>
          </div>
        </div>
        <details className="resume-job-description">
          <summary>{jobDescription ? 'Job description added' : 'Add a job description (optional)'}</summary>
          <label className="form-field">Job description
            <textarea rows={4} placeholder="Paste the job description to check its keywords." value={jobDescription} onChange={(event) => setJobDescription(event.target.value)} />
          </label>
        </details>
        <div className="proof-submit">
          <Button type="submit" loading={loading} disabled={parsing}>Review resume <ArrowRight size={16} aria-hidden="true" /></Button>
          <span role="status" className="proof-status" data-ready={ready}>
            <Check size={16} strokeWidth={2} aria-hidden="true" />
            {parsing ? 'Reading your PDF…' : ready ? 'Ready to review' : hasRole ? 'Resume needs 20 words' : hasText ? 'Add the target role' : 'Role and resume required'}
          </span>
        </div>
      </div>
      <aside className="proof-margin" aria-labelledby={`${fieldId}-notes`}>
        <h2 id={`${fieldId}-notes`}>Reading notes</h2>
        <dl>
          <div>
            <dt>Target</dt>
            <dd data-filled={hasRole}>{hasRole ? jobRole.trim() : 'Add the role you want.'}</dd>
          </div>
          <div>
            <dt>Source</dt>
            <dd data-filled={hasText}>{parsing ? 'Reading the PDF…' : fileName || (words ? 'Pasted text' : 'PDF or pasted text.')}</dd>
          </div>
          <div>
            <dt>Comparison</dt>
            <dd>{jobDescription.trim() ? 'Your job description' : 'General resume checks'}</dd>
          </div>
        </dl>
        <p className="proof-note">No AI connection? The check runs in your browser. With a connection, a full review sends the resume text to Gemini.</p>
      </aside>
    </form>
  );
};
