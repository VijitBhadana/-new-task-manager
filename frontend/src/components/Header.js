import { useState } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon, Search, User, LogOut, Home, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function Header({ userName, onNameChange, onBackToWelcome, search, onSearchChange }) {
  const { theme, setTheme } = useTheme();
  const [searchVisible, setSearchVisible] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl" data-testid="header">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          {/* Left: Logo + Back */}
          <div className="flex items-center gap-2">
            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    data-testid="back-to-welcome-btn"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-sm hover:bg-muted"
                    onClick={onBackToWelcome}
                  >
                    <Home className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="rounded-sm text-xs">
                  Back to Welcome
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <div className="h-5 w-px bg-border hidden sm:block" />

            <div className="flex items-center gap-1.5">
              <LayoutDashboard className="h-4 w-4 text-[var(--color-accent-blue)]" />
              <h1 className="text-lg sm:text-xl font-black tracking-tighter font-[Manrope]" data-testid="app-title">
                TASKS
              </h1>
            </div>
          </div>

          {/* Center: Search (desktop) */}
          <div className="hidden sm:flex flex-1 max-w-xs mx-6">
            <div className="relative w-full group">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground group-focus-within:text-foreground transition-colors" />
              <Input
                data-testid="search-input"
                type="text"
                placeholder="Search tasks..."
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                className="h-8 pl-8 text-sm rounded-sm border-border bg-muted/40 focus:bg-muted/80 transition-colors"
              />
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-1.5">
            {/* Mobile search toggle */}
            <Button
              data-testid="search-toggle-btn"
              variant="ghost"
              size="icon"
              className="sm:hidden h-8 w-8 rounded-sm"
              onClick={() => setSearchVisible(!searchVisible)}
            >
              <Search className="h-4 w-4" />
            </Button>

            {/* Theme toggle */}
            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    data-testid="theme-toggle-btn"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-sm"
                    onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  >
                    {theme === "dark" ? (
                      <Sun className="h-4 w-4" />
                    ) : (
                      <Moon className="h-4 w-4" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="rounded-sm text-xs">
                  {theme === "dark" ? "Light mode" : "Dark mode"}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <div className="h-5 w-px bg-border" />

            {/* User dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  data-testid="user-menu-btn"
                  variant="ghost"
                  className="h-8 rounded-sm px-2 gap-2 text-sm font-medium hover:bg-muted"
                >
                  <div className="h-6 w-6 rounded-sm bg-[var(--color-accent-blue)] text-white flex items-center justify-center text-xs font-bold">
                    {userName.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden sm:inline max-w-[100px] truncate">{userName}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52 rounded-sm">
                <div className="px-3 py-2 border-b border-border">
                  <p className="text-sm font-semibold">{userName}</p>
                  <p className="text-xs text-muted-foreground">Personal Workspace</p>
                </div>
                <div className="p-1">
                  <DropdownMenuItem
                    data-testid="change-name-btn"
                    className="rounded-sm cursor-pointer"
                    onClick={() => {
                      const newName = prompt("Enter new name:", userName);
                      if (newName && newName.trim()) {
                        onNameChange(newName.trim());
                      }
                    }}
                  >
                    <User className="h-4 w-4 mr-2" />
                    Change name
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    data-testid="back-welcome-menu-btn"
                    className="rounded-sm cursor-pointer"
                    onClick={onBackToWelcome}
                  >
                    <Home className="h-4 w-4 mr-2" />
                    Switch user
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    data-testid="logout-btn"
                    className="rounded-sm cursor-pointer text-[var(--color-danger)] focus:text-[var(--color-danger)]"
                    onClick={onBackToWelcome}
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign out
                  </DropdownMenuItem>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Mobile search bar */}
        {searchVisible && (
          <div className="sm:hidden pb-3">
            <div className="relative group">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                data-testid="mobile-search-input"
                type="text"
                placeholder="Search tasks..."
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                className="h-8 pl-8 text-sm rounded-sm border-border bg-muted/40"
                autoFocus
              />
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
