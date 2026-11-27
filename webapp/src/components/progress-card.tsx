interface ProgressCardProps {
  completed: number;
  progress: number;
  total: number;
}

export function ProgressCard({
  completed,
  progress,
  total,
}: ProgressCardProps) {
  return (
    <section className="progress-card">
      <div>
        <strong>A steady week</strong>
        <p>
          {completed} of {total} tasks completed
        </p>
      </div>
      <strong className="progress-value">{progress}%</strong>
      <div className="progress-track">
        <span style={{ width: `${progress}%` }} />
      </div>
    </section>
  );
}
