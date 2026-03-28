import { useState } from "react";
import { format } from "date-fns";
import { CalendarIcon, Clock, Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function TaskForm({ onSubmit }) {
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState(null);
  const [deadlineTime, setDeadlineTime] = useState("12:00");
  const [duration, setDuration] = useState("");
  const [mode, setMode] = useState("deadline"); // "deadline" or "duration"
  const [calendarOpen, setCalendarOpen] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const payload = { title: title.trim() };

    if (mode === "deadline" && deadline) {
      const [hours, minutes] = deadlineTime.split(":").map(Number);
      const dt = new Date(deadline);
      dt.setHours(hours, minutes, 0, 0);
      payload.deadline = dt.toISOString();
    } else if (mode === "duration" && duration) {
      payload.duration = parseInt(duration, 10);
    } else {
      return;
    }

    onSubmit(payload);
    setTitle("");
    setDeadline(null);
    setDeadlineTime("12:00");
    setDuration("");
  };

  const isValid =
    title.trim() &&
    ((mode === "deadline" && deadline) ||
      (mode === "duration" && duration && parseInt(duration) > 0));

  return (
    <div className="border border-border bg-card p-4 sm:p-6 transition-colors" data-testid="task-form">
      <div className="flex items-center gap-2 mb-4">
        <div className="h-6 w-6 rounded-sm bg-[var(--color-accent-blue)]/10 flex items-center justify-center">
          <Plus className="h-3.5 w-3.5 text-[var(--color-accent-blue)]" />
        </div>
        <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
          New Task
        </h2>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Title */}
        <div className="relative mb-4">
          <Sparkles className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
          <Input
            data-testid="task-title-input"
            type="text"
            placeholder="What needs to be done?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="h-11 pl-10 rounded-sm border-border text-base focus:border-[var(--color-accent-blue)] focus:ring-1 focus:ring-[var(--color-accent-blue)]"
            autoComplete="off"
          />
        </div>

        {/* Mode toggle + inputs row */}
        <div className="flex flex-wrap items-end gap-3">
          {/* Mode toggle */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-1.5 block">
              Set by
            </label>
            <div className="flex border border-border rounded-sm overflow-hidden">
              <button
                type="button"
                data-testid="mode-deadline-btn"
                onClick={() => setMode("deadline")}
                className={`px-3 py-2 text-xs font-semibold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                  mode === "deadline"
                    ? "bg-primary text-primary-foreground"
                    : "bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <CalendarIcon className="h-3 w-3" />
                Date
              </button>
              <button
                type="button"
                data-testid="mode-duration-btn"
                onClick={() => setMode("duration")}
                className={`px-3 py-2 text-xs font-semibold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                  mode === "duration"
                    ? "bg-primary text-primary-foreground"
                    : "bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Clock className="h-3 w-3" />
                Duration
              </button>
            </div>
          </div>

          {/* Deadline or Duration input */}
          {mode === "deadline" ? (
            <>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-1.5 block">
                  Date
                </label>
                <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      data-testid="deadline-date-picker"
                      variant="outline"
                      type="button"
                      className={`h-10 rounded-sm justify-start text-left font-normal min-w-[170px] ${
                        deadline ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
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
                      disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-1.5 block">
                  Time
                </label>
                <div className="relative">
                  <Clock className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    data-testid="deadline-time-input"
                    type="time"
                    value={deadlineTime}
                    onChange={(e) => setDeadlineTime(e.target.value)}
                    className="h-10 pl-8 w-[130px] rounded-sm border-border"
                  />
                </div>
              </div>
            </>
          ) : (
            <div>
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-1.5 block">
                Minutes
              </label>
              <div className="relative">
                <Clock className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  data-testid="duration-input"
                  type="number"
                  placeholder="e.g. 60"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  min="1"
                  className="h-10 pl-8 w-[140px] rounded-sm border-border"
                />
              </div>
            </div>
          )}

          <Button
            data-testid="add-task-btn"
            type="submit"
            disabled={!isValid}
            className="h-10 rounded-sm px-6 font-semibold text-xs uppercase tracking-wider transition-all hover:translate-y-[-1px] disabled:opacity-30 group"
          >
            <Plus className="h-4 w-4 mr-1.5 transition-transform group-hover:rotate-90" />
            Add Task
          </Button>
        </div>
      </form>
    </div>
  );
}
