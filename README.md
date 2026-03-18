# PM Mode

PM Mode is a PM-led vibe-coding workspace for starting and managing software projects with AI teammates instead of one generic chatbot.

It combines three core surfaces in one app:

- `Project Context` on the left for the brief, scope, spec, decisions, and repo notes
- `Agents Workspace` in the center for specialist role chats
- `Task Manager` on the right for delivery tracking

## Current Product Shape

PM Mode currently includes:

- a project creation flow for creating a managed local workspace
- five specialist coding roles:
  - Frontend Engineer
  - Backend Engineer
  - QA Engineer
  - DevOps Engineer
  - Reviewer
- a shared backend chat route for all role panels
- a right-side kanban-style task rail with draggable task movement
- generated project files for each created workspace:
  - `README.md`
  - `tasks.json`
  - `project-context.json`

## Demo Flow

1. Open `/`
2. Create a project using the default PM Mode seed content
3. Enter `/pm/workspace`
4. Open project context from the left rail
5. Chat with the specialist roles in the center
6. Move work through the task manager on the right

## Tech Stack

- Next.js
- React
- Tailwind CSS
- shadcn/ui
- Jotai
- OpenAI Responses API

## Role Chat

All five specialist roles use the same reusable chat UI and are powered by:

- `app/api/pm/chat/route.ts`

The chat route uses:

- `gpt-5.2-codex`

If `OPENAI_API_KEY` is not configured, the route falls back to local role-specific responses so the app stays demo-safe.

## Project Creation

The create-project flow is real.

It creates a managed local workspace under:

- `.pm-workspaces/`

For each new project, the backend writes:

- `README.md`
- `tasks.json`
- `project-context.json`

If enabled, it also attempts to initialize git in that managed workspace.

## Local Setup

```bash
pnpm install
pnpm build
```

If you want live role chat responses from OpenAI, set:

```bash
OPENAI_API_KEY=your_key_here
```

## Repository

GitHub repository:

- [https://github.com/g0byungsoo/pm-mode](https://github.com/g0byungsoo/pm-mode)
