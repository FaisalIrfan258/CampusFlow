import { Check, Clock3 } from 'lucide-react';

interface WelcomePageProps {
  onEnter: () => void;
}

export function WelcomePage({ onEnter }: WelcomePageProps) {
  return (
    <main className="welcome-page">
      <div className="welcome-orb welcome-orb-one" />
      <div className="welcome-orb welcome-orb-two" />
      <header className="welcome-header">
        <span className="brand-mark">CF</span>
        <span>
          <strong>CampusFlow</strong>
          <small>Study, with direction</small>
        </span>
      </header>

      <section className="welcome-grid">
        <div className="welcome-copy">
          <span className="outline-pill">Your semester companion</span>
          <h1>Your week, without the scramble.</h1>
          <p>
            Keep deadlines visible, priorities honest, and your attention on the
            work in front of you.
          </p>
          <div className="welcome-actions">
            <button
              className="primary-button welcome-primary"
              onClick={onEnter}
              type="button"
            >
              Enter your workspace
            </button>
          </div>
          <span className="team-credit">Designed by Team C</span>
        </div>

        <div className="welcome-preview" aria-label="CampusFlow task preview">
          <div className="preview-topline">
            <span>Today · two priorities</span>
            <Clock3 aria-hidden="true" size={19} />
          </div>
          <div className="preview-task light">
            <span className="preview-check-dot">
              <i />
            </span>
            <span>
              <strong>Finish research summary</strong>
              <small>Research Methods · 17:00</small>
            </span>
          </div>
          <div className="preview-task glass">
            <span className="preview-check-dot complete">
              <Check aria-hidden="true" size={14} strokeWidth={3} />
            </span>
            <span>
              <strong>Review sprint notes</strong>
              <small>Agile Project Management</small>
            </span>
          </div>
          <div className="preview-progress">
            <span>
              <i />
            </span>
            <small>One more and today is clear.</small>
          </div>
        </div>
      </section>
    </main>
  );
}
