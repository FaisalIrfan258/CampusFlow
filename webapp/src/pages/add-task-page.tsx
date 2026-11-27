import { ArrowLeft, Plus } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';

import { ChoicePill } from '@/components/choice-pill';
import { DeadlinePicker } from '@/components/deadline-picker';
import type { AppRoute } from '@/hooks/use-route';
import { useTaskStore } from '@/store/tasks';
import type { TaskCategory, TaskPriority } from '@/types/task';
import { formatDeadline, getPresetDeadline } from '@/utils/date';

type DuePreset = 'Custom' | 'Today' | 'Tomorrow' | 'Friday';

interface AddTaskPageProps {
  navigate: (route: AppRoute) => void;
}

export function AddTaskPage({ navigate }: AddTaskPageProps) {
  const addTask = useTaskStore((state) => state.addTask);
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState('');
  const [category, setCategory] = useState<TaskCategory>('Academic');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [duePreset, setDuePreset] = useState<DuePreset>('Today');
  const [customDue, setCustomDue] = useState('');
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

    addTask({
      category,
      course: course.trim() || undefined,
      due,
      dueAt,
      priority,
      title: title.trim(),
    });
    navigate('tasks');
  };

  return (
    <div className="page add-task-page">
      <header className="add-page-header">
        <button
          aria-label="Go back to tasks"
          className="icon-button light"
          onClick={() => navigate('tasks')}
          type="button"
        >
          <ArrowLeft aria-hidden="true" size={21} />
        </button>
        <span>New task</span>
        <span className="header-spacer" />
      </header>

      <div className="form-intro">
        <span className="eyebrow">Make it concrete</span>
        <h1>What needs your attention?</h1>
        <p>Keep it specific enough that finishing feels obvious.</p>
      </div>

      <form className="task-form" onSubmit={submit}>
        <div className="form-grid">
          <label className="form-field full-span">
            <span>Task name</span>
            <input
              autoFocus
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
              placeholder="Optional"
              value={course}
            />
          </label>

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
            <legend>Due</legend>
            <div className="choice-row scrollable">
              {(['Custom', 'Today', 'Tomorrow', 'Friday'] as DuePreset[]).map(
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

        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}

        <button className="primary-button submit-button" type="submit">
          <Plus aria-hidden="true" size={19} strokeWidth={2.7} />
          Create task
        </button>
      </form>
    </div>
  );
}
