import { useState } from "react";
import { format } from "date-fns";
import { CalendarIcon, Clock } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function EditTaskDialog({ task, onSave, onClose }) {
  const existingDeadline = task.deadline ? new Date(task.deadline) : null;

  const [title, setTitle] = useState(task.title);
  const [deadline, setDeadline] = useState(existingDeadline);
  const [deadlineTime, setDeadlineTime] = useState(
    existingDeadline
      ? `${String(existingDeadline.getHours()).padStart(2, "0")}:${String(existingDeadline.getMinutes()).padStart(2, "0")}`
      : "12:00"
  );
  const [duration, setDuration] = useState(String(task.duration || ""));
  const [calendarOpen, setCalendarOpen] = useState(false);

  const handleSave = () => {
    if (!title.trim()) return;

    const payload = { title: title.trim() };

    if (deadline) {
      const [hours, minutes] = deadlineTime.split(":").map(Number);
      const dt = new Date(deadline);
      dt.setHours(hours, minutes, 0, 0);
      payload.deadline = dt.toISOString();
    }

    if (duration && parseInt(duration) > 0) {
      payload.duration = parseInt(duration, 10);
    }

    onSave(task.id, payload);
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="rounded-sm sm:max-w-[460px]" data-testid="edit-task-dialog">
        <DialogHeader>
          <DialogTitle className="font-black tracking-tighter font-[Manrope]">
            Edit Task
          </DialogTitle>
          <DialogDescription>
            Update the task details below.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div>
            <label className="text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground mb-1.5 block">
              Title
            </label>
            <Input
              data-testid="edit-title-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-10 rounded-sm"
              autoFocus
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground mb-1.5 block">
              Deadline
            </label>
            <div className="flex gap-2">
              <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                <PopoverTrigger asChild>
                  <Button
                    data-testid="edit-deadline-picker"
                    variant="outline"
                    type="button"
                    className="h-10 rounded-sm justify-start text-left font-normal flex-1"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
                    {deadline ? format(deadline, "MMM d, yyyy") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 rounded-sm" align="start">
                  <Calendar
                    mode="single"
                    selected={deadline}
                    onSelect={(date) => {
                      setDeadline(date);
                      setCalendarOpen(false);
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>

              <div className="relative">
                <Clock className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  data-testid="edit-time-input"
                  type="time"
                  value={deadlineTime}
                  onChange={(e) => setDeadlineTime(e.target.value)}
                  className="h-10 pl-8 w-[130px] rounded-sm"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground mb-1.5 block">
              Duration (minutes)
            </label>
            <Input
              data-testid="edit-duration-input"
              type="number"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              min="1"
              placeholder="Duration in minutes"
              className="h-10 rounded-sm w-[160px]"
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            data-testid="edit-cancel-btn"
            variant="outline"
            onClick={onClose}
            className="rounded-sm"
          >
            Cancel
          </Button>
          <Button
            data-testid="edit-save-btn"
            onClick={handleSave}
            disabled={!title.trim()}
            className="rounded-sm font-semibold"
          >
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
