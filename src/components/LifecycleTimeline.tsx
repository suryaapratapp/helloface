import { LifecycleEvent } from "@/types/domain";
import { formatDateTime } from "@/utils/date";

export const LifecycleTimeline = ({ events }: { events: LifecycleEvent[] }) => (
  <div className="space-y-4">
    {events.map((event, index) => (
      <div key={event.id} className="flex gap-4">
        <div className="flex w-4 flex-col items-center">
          <span className="mt-1 h-3 w-3 rounded-full bg-brand-primary" />
          {index < events.length - 1 ? <span className="mt-1 h-full w-px bg-brand-border" /> : null}
        </div>
        <div className="flex-1 space-y-1 pb-4">
          <p className="text-sm font-semibold text-brand-text">{event.title}</p>
          <p className="text-sm text-brand-muted">
            {formatDateTime(event.timestamp)} • {event.actor}
          </p>
          <p className="text-sm leading-6 text-brand-text">{event.description}</p>
        </div>
      </div>
    ))}
  </div>
);
