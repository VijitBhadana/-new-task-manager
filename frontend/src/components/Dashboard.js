import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Header } from "@/components/Header";
import { TaskForm } from "@/components/TaskForm";
import { TaskCard } from "@/components/TaskCard";
import { EditTaskDialog } from "@/components/EditTaskDialog";
import { Progress } from "@/components/ui/progress";
import { ListChecks, Clock, AlertTriangle, CheckCircle2, Inbox } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export function Dashboard({ userName, onNameChange, onBackToWelcome }) {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [sortByDeadline, setSortByDeadline] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/tasks`, { params: { user_name: userName } });
      setTasks(res.data);
    } catch (err) {
      toast.error("Failed to fetch tasks");
    } finally {
      setLoading(false);
    }
  }, [userName]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Reminder system: check deadlines every 60s
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const reminderWindow = 10 * 60 * 1000; // 10 minutes

      tasks.forEach((task) => {
        if (task.completed) return;
        const deadline = new Date(task.deadline);
        const timeLeft = deadline.getTime() - now.getTime();

        if (timeLeft > 0 && timeLeft <= reminderWindow) {
          const mins = Math.ceil(timeLeft / 60000);
          toast.warning(`"${task.title}" is due in ${mins} minute${mins !== 1 ? "s" : ""}!`, {
            id: `reminder-${task.id}`,
            duration: 8000,
          });
        }
      });
    };

    checkReminders();
    const interval = setInterval(checkReminders, 60000);
    return () => clearInterval(interval);
  }, [tasks]);

  const handleAddTask = async (taskData) => {
    try {
      const res = await axios.post(`${API}/tasks`, { ...taskData, user_name: userName });
      setTasks((prev) => [res.data, ...prev]);
      toast.success("Task created");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to create task");
    }
  };

  const handleToggleComplete = async (task) => {
    try {
      const res = await axios.put(`${API}/tasks/${task.id}`, {
        completed: !task.completed,
      });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? res.data : t)));
    } catch (err) {
      toast.error("Failed to update task");
    }
  };

  const handleDelete = async (taskId) => {
    try {
      await axios.delete(`${API}/tasks/${taskId}`);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      toast.success("Task deleted");
    } catch (err) {
      toast.error("Failed to delete task");
    }
  };

  const handleEdit = async (taskId, data) => {
    try {
      const res = await axios.put(`${API}/tasks/${taskId}`, data);
      setTasks((prev) => prev.map((t) => (t.id === taskId ? res.data : t)));
      setEditingTask(null);
      toast.success("Task updated");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to update task");
    }
  };

  // Filter + search + sort
  let filteredTasks = tasks.filter((task) => {
    if (filter === "completed") return task.completed;
    if (filter === "pending") return !task.completed;
    return true;
  });

  if (search.trim()) {
    const q = search.toLowerCase();
    filteredTasks = filteredTasks.filter((t) =>
      t.title.toLowerCase().includes(q)
    );
  }

  if (sortByDeadline) {
    filteredTasks = [...filteredTasks].sort(
      (a, b) => new Date(a.deadline) - new Date(b.deadline)
    );
  }

  // Stats
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const pendingTasks = tasks.filter((t) => !t.completed).length;
  const overdueTasks = tasks.filter(
    (t) => !t.completed && new Date(t.deadline) < new Date()
  ).length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="min-h-screen bg-background" data-testid="dashboard">
      {/* Subtle grid background */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.02]" style={{
        backgroundImage: `linear-gradient(hsl(var(--foreground)) 1px, transparent 1px),
                          linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)`,
        backgroundSize: '48px 48px'
      }} />

      <Header
        userName={userName}
        onNameChange={onNameChange}
        onBackToWelcome={onBackToWelcome}
        search={search}
        onSearchChange={setSearch}
      />

      <main className="relative max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Greeting */}
        <div className="mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight font-[Manrope]" data-testid="greeting">
            {getGreeting()}, <span className="text-[var(--color-accent-blue)]">{userName}</span>
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {totalTasks === 0
              ? "Start by adding your first task below."
              : `You have ${pendingTasks} pending task${pendingTasks !== 1 ? "s" : ""} today.`}
          </p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6" data-testid="stats-row">
          <StatCard label="Total" value={totalTasks} icon={ListChecks} />
          <StatCard label="Completed" value={completedTasks} color="success" icon={CheckCircle2} />
          <StatCard label="Pending" value={pendingTasks} color="accent" icon={Clock} />
          <StatCard label="Overdue" value={overdueTasks} color="danger" icon={AlertTriangle} />
        </div>

        {/* Progress Bar */}
        {totalTasks > 0 && (
          <div className="mb-6 border border-border p-4" data-testid="progress-section">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground">
                Completion Progress
              </span>
              <span className="text-sm font-bold font-[Manrope] text-foreground">
                {completionRate}%
              </span>
            </div>
            <Progress value={completionRate} className="h-2 rounded-sm" data-testid="progress-bar" />
          </div>
        )}

        {/* Task Form */}
        <TaskForm onSubmit={handleAddTask} />

        {/* Filters & Sort */}
        <div className="flex flex-wrap items-center gap-2 mt-6 mb-4">
          <div className="flex border border-border rounded-sm overflow-hidden">
            {[
              { key: "all", label: "All", count: totalTasks },
              { key: "pending", label: "Pending", count: pendingTasks },
              { key: "completed", label: "Completed", count: completedTasks },
            ].map((f) => (
              <button
                key={f.key}
                data-testid={`filter-${f.key}-btn`}
                onClick={() => setFilter(f.key)}
                className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all ${
                  filter === f.key
                    ? "bg-primary text-primary-foreground"
                    : "bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {f.label}
                <span className="ml-1.5 opacity-70">{f.count}</span>
              </button>
            ))}
          </div>

          <button
            data-testid="sort-deadline-btn"
            onClick={() => setSortByDeadline(!sortByDeadline)}
            className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wider border rounded-sm transition-all ${
              sortByDeadline
                ? "border-[var(--color-accent-blue)] bg-[var(--color-accent-blue)]/10 text-[var(--color-accent-blue)]"
                : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
            }`}
          >
            Sort by deadline
          </button>

          {search && (
            <span className="text-xs text-muted-foreground ml-auto">
              {filteredTasks.length} result{filteredTasks.length !== 1 ? "s" : ""}
            </span>
          )}
        </div>

        {/* Task List */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground" data-testid="loading-indicator">
            <div className="h-8 w-8 border-2 border-muted-foreground/30 border-t-foreground rounded-full animate-spin mb-3" />
            <p className="text-sm">Loading tasks...</p>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 border border-dashed border-border" data-testid="empty-state">
            <div className="h-12 w-12 rounded-sm bg-muted flex items-center justify-center mb-4">
              <Inbox className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-foreground mb-1">
              {tasks.length === 0 ? "No tasks yet" : "No matching tasks"}
            </p>
            <p className="text-xs text-muted-foreground">
              {tasks.length === 0
                ? "Create your first task using the form above."
                : "Try adjusting your search or filters."}
            </p>
          </div>
        ) : (
          <div className="space-y-2" data-testid="task-list">
            {filteredTasks.map((task, idx) => (
              <TaskCard
                key={task.id}
                task={task}
                index={idx}
                onToggleComplete={handleToggleComplete}
                onDelete={handleDelete}
                onEdit={() => setEditingTask(task)}
              />
            ))}
          </div>
        )}
      </main>

      {editingTask && (
        <EditTaskDialog
          task={editingTask}
          onSave={handleEdit}
          onClose={() => setEditingTask(null)}
        />
      )}
    </div>
  );
}

function StatCard({ label, value, color, icon: Icon }) {
  const colorClasses = {
    success: "text-[var(--color-success)] border-[var(--color-success)]/20",
    accent: "text-[var(--color-accent-blue)] border-[var(--color-accent-blue)]/20",
    danger: "text-[var(--color-danger)] border-[var(--color-danger)]/20",
  };

  const iconBg = {
    success: "bg-[var(--color-success)]/10 text-[var(--color-success)]",
    accent: "bg-[var(--color-accent-blue)]/10 text-[var(--color-accent-blue)]",
    danger: "bg-[var(--color-danger)]/10 text-[var(--color-danger)]",
  };

  return (
    <div
      className={`border p-3 sm:p-4 transition-colors hover:bg-muted/30 ${
        colorClasses[color] || "border-border"
      }`}
      data-testid={`stat-${label.toLowerCase()}`}
    >
      <div className="flex items-center justify-between mb-2">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
          {label}
        </p>
        <div className={`h-7 w-7 rounded-sm flex items-center justify-center ${
          iconBg[color] || "bg-muted text-muted-foreground"
        }`}>
          <Icon className="h-3.5 w-3.5" />
        </div>
      </div>
      <p className={`text-3xl sm:text-4xl font-black font-[Manrope] tracking-tighter leading-none ${
        colorClasses[color]?.split(" ")[0] || "text-foreground"
      }`}>
        {value}
      </p>
    </div>
  );
}
