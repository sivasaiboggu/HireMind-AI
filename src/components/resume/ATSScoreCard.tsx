import { useCountUp } from '../../hooks/useCountUp';
import { Marker } from '../ui/Marker';

const scoreFormat = new Intl.NumberFormat();

interface ATSScoreCardProps {
  atsScore: number;
  contentScore: number;
  formatScore: number;
}

function Score({ label, score, index }: { label: string; score: number; index: number }) {
  const shown = useCountUp(score, 360);
  return (
    <div className="review-score desk-enter" style={{ '--i': index } as React.CSSProperties}>
      <dt>{label}</dt>
      <dd>
        <strong aria-hidden="true" className="numeric">{scoreFormat.format(shown)}<small>/100</small></strong>
        {index === 0 && <Marker />}
        <span className="sr-only">{score} out of 100</span>
        <meter min={0} max={100} value={score} aria-label={label} />
        <span className="muted">{score >= 80 ? 'Strong' : score >= 60 ? 'On track' : 'Needs work'}</span>
      </dd>
    </div>
  );
}

export function ATSScoreCard({ atsScore, contentScore, formatScore }: ATSScoreCardProps) {
  return (
    <dl aria-label="Resume scores" className="review-scores">
      <Score label="Resume score" score={atsScore} index={0} />
      <Score label="Content" score={contentScore} index={1} />
      <Score label="Formatting" score={formatScore} index={2} />
    </dl>
  );
}
