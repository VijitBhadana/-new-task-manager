import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, CheckSquare } from "lucide-react";

export function NameEntryModal({ onSubmit }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter your name");
      return;
    }
    onSubmit(name.trim());
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-background overflow-hidden">
      {/* Background image */}
      <div
        className="absolute inset-0 opacity-[0.05] dark:opacity-[0.03]"
        style={{
          backgroundImage: `url('https://images.pexels.com/photos/3637943/pexels-photo-3637943.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />

      {/* Grid overlay */}
      <div className="absolute inset-0 opacity-[0.025]" style={{
        backgroundImage: `linear-gradient(hsl(var(--foreground)) 1px, transparent 1px),
                          linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)`,
        backgroundSize: '60px 60px'
      }} />

      {/* Decorative elements */}
      <div className="absolute top-8 left-8 text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground/40 hidden sm:block">
        Task Manager v1.0
      </div>
      <div className="absolute bottom-8 right-8 text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground/40 hidden sm:block">
        Productivity Dashboard
      </div>

      <div className="relative z-10 w-full max-w-md mx-4">
        <div className="border border-border bg-card p-8 sm:p-10 shadow-2xl shadow-black/5 dark:shadow-black/20">
          {/* Icon */}
          <div className="flex items-center gap-3 mb-6">
            <div className="h-10 w-10 rounded-sm bg-[var(--color-accent-blue)] flex items-center justify-center">
              <CheckSquare className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground" data-testid="welcome-overline">
                Task Manager
              </p>
            </div>
          </div>

          <h1 className="text-4xl sm:text-5xl font-black tracking-tighter leading-none font-[Manrope] mb-3" data-testid="welcome-heading">
            Welcome.
          </h1>

          <p className="text-sm text-muted-foreground mb-8 leading-relaxed max-w-[300px]">
            Enter your name to access your personal task dashboard and start organizing your work.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground mb-1.5 block">
                Your Name
              </label>
              <Input
                data-testid="name-input"
                type="text"
                placeholder="e.g. John Doe"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError("");
                }}
                className="h-12 rounded-sm border-border bg-background text-foreground placeholder:text-muted-foreground/60 focus:ring-1 focus:ring-[var(--color-accent-blue)] focus:border-[var(--color-accent-blue)] text-base"
                autoFocus
              />
              {error && (
                <p className="text-xs mt-2 text-[var(--color-danger)]" data-testid="name-error">
                  {error}
                </p>
              )}
            </div>

            <Button
              data-testid="name-submit-btn"
              type="submit"
              className="w-full h-12 rounded-sm font-semibold text-sm uppercase tracking-wider transition-all hover:translate-y-[-1px] group"
            >
              Get Started
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </form>

          {/* Features hint */}
          <div className="mt-8 pt-6 border-t border-border">
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Track", desc: "Tasks" },
                { label: "Set", desc: "Deadlines" },
                { label: "Get", desc: "Reminders" },
              ].map((item) => (
                <div key={item.label} className="text-center">
                  <p className="text-xs font-bold text-foreground">{item.label}</p>
                  <p className="text-[10px] text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
