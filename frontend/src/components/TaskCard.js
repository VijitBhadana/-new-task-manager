import { format, formatDistanceToNow, isPast, differenceInHours } from "date-fns";
import { Trash2, Pencil, Clock, AlertTriangle, CheckCircle2, Calendar } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

function getTaskStatus(task) {
  if (task.completed) return "completed";
  const deadline = new Date(task.deadline);
  if (isPast(deadline)) return "overdue";
  if (differenceInHours(deadline, new Date()) <= 24) return "warning";
  return "normal";
}

const statusConfig = {
  normal: {
    leftBorder: "border-l-[var(--color-accent-blue)]",
    badge: "bg-[var(--color-accent-blue)]/10 text-[var(--color-accent-blue)] border-[var(--color-accent-blue)]/20",
    label: "On Track",
    icon: Clock,
  },
  warning: {
    leftBorder: "border-l-[var(--color-warning)]",
    badge: "bg-[var(--color-warning)]/10 text-[var(--color-warning)] border-[var(--color-warning)]/20",
    label: "Due Soon",
    icon: AlertTriangle,
  },
  overdue: {
    leftBorder: "border-l-[var(--color-danger)]",
    badge: "bg-[var(--color-danger)]/10 text-[var(--color-danger)] border-[var(--color-danger)]/20",
    label: "Overdue",
    icon: AlertTriangle,
  },
  completed: {
    leftBorder: "border-l-[var(--color-success)]",
    badge: "bg-[var(--color-success)]/10 text-[var(--color-success)] border-[var(--color-success)]/20",
    label: "Done",
    icon: CheckCircle2,
  },
};

export function TaskCard({ task, index, onToggleComplete, onDelete, onEdit }) {
  const status = getTaskStatus(task);
  const config = statusConfig[status];
  const StatusIcon = config.icon;
  const deadline = new Date(task.deadline);

  return (
    <div
      data-testid={`task-card-${task.id}`}
      className={`task-card-enter group border border-border ${config.leftBorder} border-l-[3px] bg-card transition-all duration-200 hover:bg-muted/40 hover:translate-x-[2px] ${
        task.completed ? "opacity-50" : ""
      }`}
      style={{ animationDelay: `${Math.min(index, 10) * 40}ms` }}
    >
      <div className="flex items-start gap-3 p-4">
        {/* Checkbox */}
        <div className="pt-0.5 shrink-0">
          <Checkbox
            data-testid={`task-checkbox-${task.id}`}
            checked={task.completed}
            onCheckedChange={() => onToggleComplete(task)}
            className="rounded-sm h-[18px] w-[18px]"
          />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <h3
                data-testid={`task-title-${task.id}`}
                className={`text-sm font-medium leading-snug transition-all ${
                  task.completed
                    ? "line-through text-muted-foreground"
                    : "text-foreground"
                }`}
              >
                {task.title}
              </h3>

              {/* Metadata row */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2">
                <Badge
                  data-testid={`task-status-${task.id}`}
                  variant="outline"
                  className={`${config.badge} text-[10px] font-bold uppercase tracking-wider rounded-sm px-1.5 py-0 h-5`}
                >
                  <StatusIcon className="h-3 w-3 mr-1" />
                  {config.label}
                </Badge>

                <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  <span>{format(deadline, "MMM d, h:mm a")}</span>
                </div>

                {!task.completed && !isPast(deadline) && (
                  <span className="text-[11px] text-muted-foreground italic">
                    {formatDistanceToNow(deadline, { addSuffix: true })}
                  </span>
                )}

                {task.duration > 0 && (
                  <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span>
                      {task.duration >= 60
                        ? `${Math.floor(task.duration / 60)}h ${task.duration % 60 > 0 ? `${task.duration % 60}m` : ""}`
                        : `${task.duration}m`}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shrink-0">
              <TooltipProvider delayDuration={300}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      data-testid={`task-edit-${task.id}`}
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 rounded-sm hover:bg-muted"
                      onClick={onEdit}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="rounded-sm text-xs">Edit</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <TooltipProvider delayDuration={300}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      data-testid={`task-delete-${task.id}`}
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 rounded-sm text-[var(--color-danger)] hover:text-[var(--color-danger)] hover:bg-[var(--color-danger)]/10"
                      onClick={() => onDelete(task.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="rounded-sm text-xs">Delete</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
