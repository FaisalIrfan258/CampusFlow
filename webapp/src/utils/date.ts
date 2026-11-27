const pad = (value: number) => String(value).padStart(2, '0');

export function getLocalDateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function toLocalDateTime(date: Date) {
  return `${getLocalDateKey(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function parseLocalDateTime(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  return new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    Number(match[4]),
    Number(match[5]),
  );
}

export function formatDeadline(value: string) {
  const date = parseLocalDateTime(value);
  if (!date) return 'Choose a deadline';
  return `${date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
  })} · ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function getPresetDeadline(preset: 'Today' | 'Tomorrow' | 'Friday') {
  const date = new Date();
  date.setSeconds(0, 0);
  date.setHours(17, 0, 0, 0);

  if (preset === 'Tomorrow') date.setDate(date.getDate() + 1);
  if (preset === 'Friday') {
    const daysUntilFriday = (5 - date.getDay() + 7) % 7 || 7;
    date.setDate(date.getDate() + daysUntilFriday);
  }

  return toLocalDateTime(date);
}

export function formatToday(date = new Date()) {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}
