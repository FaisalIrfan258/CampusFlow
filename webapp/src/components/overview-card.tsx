import { ArrowUpRight, Sparkles } from 'lucide-react';

interface OverviewCardProps {
  completed: number;
  progress: number;
  remaining: number;
  total: number;
}

export function OverviewCard({
  completed,
  progress,
  remaining,
  total,
}: OverviewCardProps) {
  return (
    <section className="overview-card">
      <div className="overview-orb overview-orb-one" />
      <div className="overview-orb overview-orb-two" />
      <div className="overview-topline">
        <span className="live-pill">
          <Sparkles aria-hidden="true" size={15} /> Live overview
        </span>
        <ArrowUpRight aria-hidden="true" size={24} />
      </div>
      <h2>
        {remaining === 0
          ? 'Everything is clear. Enjoy the space.'
          : `${remaining} ${remaining === 1 ? 'task' : 'tasks'} between you and a clear week.`}
      </h2>
      <p>
        {completed} of {total} planned tasks are already handled.
      </p>
      <div
        className="progress-track dark"
        aria-label={`${progress}% weekly progress`}
      >
        <span style={{ width: `${progress}%` }} />
      </div>
      <div className="progress-caption">
        <span>Weekly progress</span>
        <strong>{progress}%</strong>
      </div>
    </section>
  );
}
