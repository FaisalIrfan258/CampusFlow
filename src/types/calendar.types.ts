export type CalendarEventKind = 'assignment' | 'exam' | 'deadline' | 'reminder';

export interface CalendarEvent {
  allDay: boolean;
  endAt: string | null;
  id: string;
  kind: CalendarEventKind;
  startAt: string;
  taskId: string | null;
  title: string;
}
