import { CheckCircle2, CircleDashed, Wrench } from 'lucide-react';
import { TicketPriority, TicketStatus } from '../types/campus';

export function getStatusLabel(status: TicketStatus): string {
  switch (status) {
    case 'not_started':
      return 'Not Started Yet';
    case 'in_progress':
      return 'Work Going On';
    case 'completed':
      return 'Completed';
  }
}

export function StatusLabel({ status }: { status: TicketStatus }) {
  if (status === 'completed') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap shrink-0">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
        <span>Completed</span>
      </span>
    );
  }
  if (status === 'in_progress') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap shrink-0">
        <Wrench className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
        <span>Work Going On</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 whitespace-nowrap shrink-0">
      <CircleDashed className="w-3.5 h-3.5 text-red-600 shrink-0" aria-hidden="true" />
      <span>Not Started Yet</span>
    </span>
  );
}

export function PriorityText({ priority }: { priority: TicketPriority }) {
  const colorClass =
    priority === 'Urgent'
      ? 'text-red-700 font-semibold'
      : priority === 'High'
      ? 'text-amber-700 font-semibold'
      : priority === 'Medium'
      ? 'text-slate-700 font-medium'
      : 'text-slate-500 font-medium';

  return <span className={`text-xs whitespace-nowrap ${colorClass}`}>{priority} Priority</span>;
}

const STEPS: { key: TicketStatus; label: string; description: string }[] = [
  {
    key: 'not_started',
    label: 'Not Started Yet',
    description: 'Ticket logged & auto-routed',
  },
  {
    key: 'in_progress',
    label: 'Work Going On',
    description: 'Technician dispatched on-site',
  },
  {
    key: 'completed',
    label: 'Completed',
    description: 'Verified & closed',
  },
];

export function OfficialTrackerStepper({ status }: { status: TicketStatus }) {
  const currentIndex = status === 'not_started' ? 0 : status === 'in_progress' ? 1 : 2;

  return (
    <div aria-label="Official Repair Tracker" className="w-full">
      <div className="grid grid-cols-3 gap-3">
        {STEPS.map((step, index) => {
          const isCompleted = index < currentIndex || (status === 'completed' && index === 2);
          const isCurrent = index === currentIndex && status !== 'completed';
          const isPending = index > currentIndex;

          const barColor = isCompleted
            ? 'bg-emerald-600'
            : isCurrent
            ? status === 'not_started'
              ? 'bg-red-600'
              : 'bg-amber-500'
            : 'bg-slate-200';

          const titleColor = isCompleted
            ? 'text-emerald-800'
            : isCurrent
            ? 'text-slate-900'
            : 'text-slate-400';

          return (
            <div key={step.key} className="flex flex-col gap-2">
              <div className={`h-1.5 w-full rounded-sm ${barColor}`} />
              <div>
                <div className={`text-xs font-semibold flex items-center gap-1.5 ${titleColor}`}>
                  {isCompleted && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                  {isCurrent && status === 'in_progress' && (
                    <Wrench className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  )}
                  {isCurrent && status === 'not_started' && (
                    <CircleDashed className="w-3.5 h-3.5 text-red-600 shrink-0" />
                  )}
                  {isPending && <span className="w-3.5 h-3.5 inline-block border border-slate-300 rounded-full shrink-0" />}
                  <span>{step.label}</span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 leading-snug">{step.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
