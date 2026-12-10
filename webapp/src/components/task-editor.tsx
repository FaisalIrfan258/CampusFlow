import { Check } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';

import { ChoicePill } from '@/components/choice-pill';
import { DeadlinePicker } from '@/components/deadline-picker';
import type { NewPlannerTask, TaskCategory, TaskPriority } from '@/types/task';
import { formatDeadline, getPresetDeadline } from '@/utils/date';

type DuePreset = 'Custom' | 'Today' | 'Tomorrow' | 'Friday';

interface TaskEditorProps {
  initialValue?: NewPlannerTask;
  onSubmit: (task: NewPlannerTask) => void;
  submitLabel: string;
}

function getInitialPreset(task?: NewPlannerTask): DuePreset {
  if (!task) return 'Today';
  if (task.dueAt) return 'Custom';
  if (task.due.startsWith('Today')) return 'Today';
  if (task.due.startsWith('Tomorrow')) return 'Tomorrow';
  if (task.due.startsWith('Friday')) return 'Friday';
  return 'Custom';
}

export function TaskEditor({
  initialValue,
  onSubmit,
  submitLabel,
}: TaskEditorProps) {
  const [title, setTitle] = useState(initialValue?.title ?? '');
  const [course, setCourse] = useState(initialValue?.course ?? '');
  const [category, setCategory] = useState<TaskCategory>(
    initialValue?.category ?? 'Academic',
  );
  const [priority, setPriority] = useState<TaskPriority>(
    initialValue?.priority ?? 'Medium',
  );
  const [duePreset, setDuePreset] = useState<DuePreset>(() =>
    getInitialPreset(initialValue),
  );
  const [customDue, setCustomDue] = useState(initialValue?.dueAt ?? '');
  const [error, setError] = useState('');

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (title.trim().length < 2) {
      setError('Enter a clear task name.');
      return;
    }
    if (duePreset === 'Custom' && !customDue) {
      setError('Choose a custom date and time.');
      return;
    }

    const dueAt =
      duePreset === 'Custom'
        ? customDue
        : getPresetDeadline(duePreset as Exclude<DuePreset, 'Custom'>);
    const due = duePreset === 'Custom' ? formatDeadline(customDue) : duePreset;

    onSubmit({
      category,
      course: course.trim() || undefined,
      due,
      dueAt,
      priority,
      title: title.trim(),
    });
  };

  return (
    <form className="task-form" onSubmit={submit}>
      <section className="form-section">
        <div className="form-section-heading">
          <div>
            <strong>Essentials</strong>
            <small>Name the outcome and its context.</small>
          </div>
        </div>

        <div className="form-grid">
          <label className="form-field full-span">
            <span>Task name</span>
            <input
              autoFocus={!initialValue}
              maxLength={120}
              onChange={(event) => {
                setTitle(event.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Finish research summary"
              value={title}
            />
          </label>

          <label className="form-field full-span">
            <span>Course or context</span>
            <input
              maxLength={80}
              onChange={(event) => setCourse(event.target.value)}
              placeholder="Optional — e.g. Data Science"
              value={course}
            />
          </label>
        </div>
      </section>

      <section className="form-section">
        <div className="form-section-heading">
          <div>
            <strong>Plan it</strong>
            <small>Choose the signal that helps you act.</small>
          </div>
        </div>

        <div className="form-grid">
          <fieldset className="form-fieldset">
            <legend>Category</legend>
            <div className="choice-row">
              {(['Academic', 'Personal'] as TaskCategory[]).map((option) => (
                <ChoicePill
                  key={option}
                  onSelect={setCategory}
                  selected={category}
                  value={option}
                />
              ))}
            </div>
          </fieldset>

          <fieldset className="form-fieldset">
            <legend>Priority</legend>
            <div className="choice-row">
              {(['High', 'Medium', 'Low'] as TaskPriority[]).map((option) => (
                <ChoicePill
                  key={option}
                  onSelect={setPriority}
                  selected={priority}
                  value={option}
                />
              ))}
            </div>
          </fieldset>

          <fieldset className="form-fieldset full-span">
            <legend>Deadline</legend>
            <div className="choice-row scrollable">
              {(['Today', 'Tomorrow', 'Friday', 'Custom'] as DuePreset[]).map(
                (option) => (
                  <ChoicePill
                    key={option}
                    onSelect={setDuePreset}
                    selected={duePreset}
                    value={option}
                  />
                ),
              )}
            </div>
          </fieldset>

          {duePreset === 'Custom' ? (
            <div className="form-field full-span custom-deadline-field">
              <span>Custom deadline</span>
              <DeadlinePicker onChange={setCustomDue} value={customDue} />
            </div>
          ) : null}
        </div>
      </section>

      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}

      <button className="primary-button submit-button" type="submit">
        <Check aria-hidden="true" size={19} strokeWidth={2.8} />
        {submitLabel}
      </button>
    </form>
  );
}
