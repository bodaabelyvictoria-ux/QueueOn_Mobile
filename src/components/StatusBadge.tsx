import { Badge } from '@/components/ui/badge';
import { STATUS, type RequestStatus } from '@/lib/types';

const statusColors: Record<RequestStatus, string> = {
  open: 'bg-blue-100 text-blue-800',
  accepted: 'bg-yellow-100 text-yellow-800',
  in_progress: 'bg-purple-100 text-purple-800',
  awaiting_confirmation: 'bg-orange-100 text-orange-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-gray-100 text-gray-800',
};

export function StatusBadge({ status }: { status: RequestStatus }) {
  return (
    <Badge variant="secondary" className={statusColors[status]}>
      {STATUS.find(s => s.value === status)?.label}
    </Badge>
  );
}
