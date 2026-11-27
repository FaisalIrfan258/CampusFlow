import { Plus } from 'lucide-react';

interface AddTaskButtonProps {
  className?: string;
  onClick: () => void;
}

export function AddTaskButton({ className = '', onClick }: AddTaskButtonProps) {
  return (
    <button
      className={`primary-button ${className}`}
      onClick={onClick}
      type="button"
    >
      <Plus aria-hidden="true" size={18} strokeWidth={2.6} />
      Add a task
    </button>
  );
}
