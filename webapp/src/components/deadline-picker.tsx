import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Minus,
  Plus,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import {
  formatDeadline,
  getLocalDateKey,
  parseLocalDateTime,
} from '@/utils/date';

interface DeadlinePickerProps {
  onChange: (value: string) => void;
  value: string;
}

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const pad = (value: number) => String(value).padStart(2, '0');

function initialSelection(value: string) {
  const parsed = parseLocalDateTime(value);
  if (parsed) return parsed;
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(17, 0, 0, 0);
  return tomorrow;
}

export function DeadlinePicker({ onChange, value }: DeadlinePickerProps) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(() => initialSelection(value));
  const [visibleMonth, setVisibleMonth] = useState(
    () => new Date(selected.getFullYear(), selected.getMonth(), 1),
  );

  const cells = useMemo(() => {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    const leading = (new Date(year, month, 1).getDay() + 6) % 7;
    const days = new Date(year, month + 1, 0).getDate();
    const result: (number | null)[] = Array.from(
      { length: leading },
      () => null,
    );
    for (let day = 1; day <= days; day += 1) result.push(day);
    while (result.length % 7) result.push(null);
    return result;
  }, [visibleMonth]);

  const openPicker = () => {
    const next = initialSelection(value);
    setSelected(next);
    setVisibleMonth(new Date(next.getFullYear(), next.getMonth(), 1));
    setOpen(true);
  };

  const updateTime = (hours: number, minutes: number) => {
    const next = new Date(selected);
    next.setHours((next.getHours() + hours + 24) % 24);
    next.setMinutes((next.getMinutes() + minutes + 60) % 60);
    setSelected(next);
  };

  const confirm = () => {
    onChange(
      `${getLocalDateKey(selected)}T${pad(selected.getHours())}:${pad(selected.getMinutes())}`,
    );
    setOpen(false);
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <>
      <button className="deadline-trigger" onClick={openPicker} type="button">
        <span className="field-icon">
          <CalendarDays aria-hidden="true" size={20} />
        </span>
        <span>
          <small>Date and time</small>
          <strong>{value ? formatDeadline(value) : 'Choose a deadline'}</strong>
        </span>
        <ChevronRight aria-hidden="true" size={19} />
      </button>

      {open ? (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={() => setOpen(false)}
        >
          <section
            aria-label="Set custom deadline"
            aria-modal="true"
            className="deadline-modal"
            onMouseDown={(event) => event.stopPropagation()}
            role="dialog"
          >
            <div className="modal-header">
              <div>
                <span className="eyebrow">Custom deadline</span>
                <h2>Choose the finish line</h2>
              </div>
              <button
                aria-label="Close deadline picker"
                className="icon-button subtle"
                onClick={() => setOpen(false)}
                type="button"
              >
                <X aria-hidden="true" size={20} />
              </button>
            </div>

            <div className="calendar-card">
              <div className="calendar-heading">
                <button
                  aria-label="Previous month"
                  className="icon-button subtle"
                  onClick={() =>
                    setVisibleMonth(
                      new Date(
                        visibleMonth.getFullYear(),
                        visibleMonth.getMonth() - 1,
                        1,
                      ),
                    )
                  }
                  type="button"
                >
                  <ChevronLeft aria-hidden="true" size={20} />
                </button>
                <strong>
                  {visibleMonth.toLocaleDateString(undefined, {
                    month: 'long',
                    year: 'numeric',
                  })}
                </strong>
                <button
                  aria-label="Next month"
                  className="icon-button subtle"
                  onClick={() =>
                    setVisibleMonth(
                      new Date(
                        visibleMonth.getFullYear(),
                        visibleMonth.getMonth() + 1,
                        1,
                      ),
                    )
                  }
                  type="button"
                >
                  <ChevronRight aria-hidden="true" size={20} />
                </button>
              </div>

              <div className="calendar-grid weekday-row">
                {weekdays.map((day) => (
                  <span key={day}>{day}</span>
                ))}
              </div>
              <div className="calendar-grid">
                {cells.map((day, index) => {
                  if (!day) return <span key={`empty-${index}`} />;
                  const date = new Date(
                    visibleMonth.getFullYear(),
                    visibleMonth.getMonth(),
                    day,
                  );
                  const isPast = date < today;
                  const isSelected =
                    getLocalDateKey(date) === getLocalDateKey(selected);
                  return (
                    <button
                      aria-label={date.toLocaleDateString()}
                      aria-pressed={isSelected}
                      className={
                        isSelected ? 'calendar-day selected' : 'calendar-day'
                      }
                      disabled={isPast}
                      key={day}
                      onClick={() => {
                        const next = new Date(date);
                        next.setHours(
                          selected.getHours(),
                          selected.getMinutes(),
                          0,
                          0,
                        );
                        setSelected(next);
                      }}
                      type="button"
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="time-row">
              <span className="time-label">
                <Clock3 aria-hidden="true" size={20} /> Time
              </span>
              <TimeStepper
                label="hour"
                onDecrease={() => updateTime(-1, 0)}
                onIncrease={() => updateTime(1, 0)}
                value={pad(selected.getHours())}
              />
              <strong className="time-colon">:</strong>
              <TimeStepper
                label="minute"
                onDecrease={() => updateTime(0, -15)}
                onIncrease={() => updateTime(0, 15)}
                value={pad(selected.getMinutes())}
              />
            </div>

            <button
              className="primary-button modal-confirm"
              onClick={confirm}
              type="button"
            >
              <Check aria-hidden="true" size={18} strokeWidth={3} />
              Use{' '}
              {formatDeadline(
                `${getLocalDateKey(selected)}T${pad(selected.getHours())}:${pad(selected.getMinutes())}`,
              )}
            </button>
          </section>
        </div>
      ) : null}
    </>
  );
}

interface TimeStepperProps {
  label: string;
  onDecrease: () => void;
  onIncrease: () => void;
  value: string;
}

function TimeStepper({
  label,
  onDecrease,
  onIncrease,
  value,
}: TimeStepperProps) {
  return (
    <div className="time-stepper">
      <button
        aria-label={`Decrease ${label}`}
        onClick={onDecrease}
        type="button"
      >
        <Minus aria-hidden="true" size={14} />
      </button>
      <strong>{value}</strong>
      <button
        aria-label={`Increase ${label}`}
        onClick={onIncrease}
        type="button"
      >
        <Plus aria-hidden="true" size={14} />
      </button>
    </div>
  );
}
