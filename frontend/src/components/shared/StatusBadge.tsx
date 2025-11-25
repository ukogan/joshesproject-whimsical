import type { ProjectStatus } from '../../types';

const STATUS_STYLES: Record<ProjectStatus, string> = {
  'planning': 'bg-blue-900/30 text-blue-400',
  'in-progress': 'bg-green-900/30 text-green-400',
  'blocked': 'bg-red-900/30 text-red-400',
  'on-hold': 'bg-yellow-900/30 text-yellow-400',
  'completed': 'bg-gray-800/30 text-gray-400',
  'cancelled': 'bg-gray-800/30 text-gray-500',
};

const STATUS_LABELS: Record<ProjectStatus, string> = {
  'planning': 'Planning',
  'in-progress': 'In Progress',
  'blocked': 'Blocked',
  'on-hold': 'On Hold',
  'completed': 'Completed',
  'cancelled': 'Cancelled',
};

interface StatusBadgeProps {
  status: ProjectStatus;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${STATUS_STYLES[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}
