# Task Manager PRD

## Original Problem Statement
Build a full-stack Task Manager web application with modern UI, task CRUD, deadline/reminder system, filters, search, sort, dark/light mode toggle, and back-to-welcome navigation.

## Architecture
- **Backend**: FastAPI + MongoDB (MONGO_URL from .env)
- **Frontend**: React + Tailwind CSS + Shadcn UI
- **Database**: MongoDB (tasks collection)
- **API**: RESTful endpoints prefixed with /api

## User Personas
- Individual productivity users who need task tracking with deadline awareness

## Core Requirements
- Name-based entry (localStorage)
- Task CRUD (add, delete, toggle complete, edit)
- Task fields: id, title, completed, created_at, deadline, duration
- Deadline visual indicators (On Track / Due Soon / Overdue / Done)
- Toast reminders when deadline within 10 minutes
- Filters: All / Pending / Completed
- Search by title
- Sort by deadline
- Dark/Light mode toggle
- Back to welcome page button

## What's Been Implemented (March 2026)
- Full backend API with validation (GET/POST/PUT/DELETE /api/tasks)
- Name entry modal with Swiss high-contrast design
- Dashboard with greeting, stats, progress bar
- Task form with deadline (calendar popover) and duration modes
- Task cards with color-coded left borders and status badges
- Filter tabs with counts, search, sort by deadline
- Edit task dialog
- Dark/light mode toggle (next-themes)
- Back to welcome button (home icon in header + user dropdown)
- Reminder system (checks every 60s, toasts at 10min before deadline)
- Tooltip hints on action buttons

## Prioritized Backlog
- P0: All core features implemented
- P1: Drag-and-drop task reordering
- P2: Task categories/tags
- P2: Recurring tasks
- P2: Export tasks to CSV

## Next Tasks
- Consider adding task categories/labels
- Add drag-and-drop reordering
- Add task priority levels (high/medium/low)
