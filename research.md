# PM-Mode Codebase Research Report

## Scope

This report is based on direct inspection of the repository under `/Users/bko/pm-mode`.
No product code was changed during research. The goal here is to understand the current coding-agent template deeply enough to plan a safe migration toward a PM-centered multi-agent product management UI.

## Executive Summary

This codebase is a Next.js App Router application built around a single core concept: a `task` that runs a coding agent against a GitHub repository inside a Vercel Sandbox. The current product experience is a coding-agent workbench:

- create a task against one repo
- provision a sandbox
- run one selected coding CLI
- persist logs, status, and chat messages in Postgres
- optionally keep the sandbox alive for follow-up chat, file editing, terminal access, and preview

The strongest reusable foundations for a PM product are:

- the authenticated app shell
- the task persistence model and async processing pattern
- GitHub/user/session plumbing
- sandbox lifecycle and preview infrastructure
- file browser, file editor, terminal, and chat surfaces
- connectors/MCP integration

The biggest architectural limitation is that almost everything is modeled around one "coding task on one repo" rather than around projects, workstreams, artifacts, or role-based collaborating agents. The current UI already contains a desktop multi-pane workspace, but it is implemented inside one very large component and tied tightly to coding-task semantics.

The safest path is an incremental migration:

1. preserve auth, GitHub, sandbox, and low-level workspace primitives
2. introduce a new product-level data model (`projects`, `work_items`, `agent_runs`, `documents`)
3. extract the current task workspace into reusable pane components
4. add a new PM home/setup flow and a new project workspace route
5. keep the current coding-agent template functional during transition

## Folder Structure Overview

### Top level

- `app/`: Next.js App Router pages and API routes
- `components/`: client UI components and workbench surfaces
- `lib/`: data access, auth/session, sandbox orchestration, utilities, state atoms
- `public/`: icons and template images
- `scripts/`: operational scripts
- `AGENTS.md`: repository-specific agent rules, especially logging/security and post-edit checks
- `README.md`: product overview for the coding-agent template
- `plan.md`, `demo.md`, `annotations.md`: supporting docs
- `research.md`: this report

### App routes

Main route groups:

- `app/page.tsx`: home screen with task creation
- `app/[owner]/[repo]/page.tsx`: home screen preloaded with owner/repo
- `app/new/[owner]/[repo]/page.tsx`: same home screen variant
- `app/tasks/page.tsx`: task list page
- `app/tasks/[taskId]/page.tsx`: task detail/workspace page
- `app/repos/[owner]/[repo]/*`: repository explorer tabs (`commits`, `issues`, `pull-requests`)
- `app/repos/new/page.tsx`: GitHub repository creation screen
- `app/api/**`: all server APIs

### Component groups

Important component clusters:

- shell/layout: `app-layout.tsx`, `app-layout-wrapper.tsx`, `shared-header.tsx`, `task-sidebar.tsx`
- task creation: `home-page-content.tsx`, `task-form.tsx`, `repo-selector.tsx`, `multi-repo-dialog.tsx`
- task workspace: `task-page-client.tsx`, `task-details.tsx`, `task-chat.tsx`, `logs-pane.tsx`
- coding workspace primitives: `file-browser.tsx`, `file-editor.tsx`, `file-diff-viewer.tsx`, `terminal.tsx`
- repo explorer: `repo-layout.tsx`, `repo-commits.tsx`, `repo-issues.tsx`, `repo-pull-requests.tsx`
- auth/profile: `components/auth/*`, `api-keys-dialog.tsx`, `connectors/manage-connectors.tsx`
- UI kit: `components/ui/*`

### Library groups

- `lib/db/*`: Drizzle schema, settings, user persistence
- `lib/session/*`: session cookie/JWE handling
- `lib/github/*`: GitHub token lookup and Octokit helpers
- `lib/sandbox/*`: sandbox creation, agent adapters, git ops, commands
- `lib/atoms/*`: Jotai client state
- `lib/utils/*`: logging, cookies, IDs, rate limits, naming helpers

## Architecture Overview

### High-level architecture

The app is a server-rendered Next.js shell with a client-side application layout and polling-based data refresh.

Core layers:

1. App Router pages render initial shells and pass server-derived props.
2. Client components fetch task/session/repo state from API routes.
3. API routes read/write Postgres via Drizzle.
4. Long-running task execution is launched asynchronously with `after()` in `app/api/tasks/route.ts`.
5. Sandboxes are created via `@vercel/sandbox`.
6. Agent execution is delegated to per-provider adapters in `lib/sandbox/agents/*`.
7. Status, logs, chat messages, PR info, and preview URLs are persisted back to the `tasks` row and related tables.

### Rendering model

- Root layout in `app/layout.tsx` mounts:
  - Jotai provider
  - theme provider
  - session bootstrap component
  - app shell wrapper
  - toaster
  - Vercel analytics/speed insights

- `AppLayoutWrapper` reads cookies and user-agent on the server.
- `AppLayout` is the main client shell:
  - owns the left sidebar
  - polls `/api/tasks` every 5 seconds
  - exposes task refresh and optimistic creation via context
  - wraps the app in `ConnectorsProvider`

### Persistence model

Primary tables in `lib/db/schema.ts`:

- `users`: internal user record plus primary auth provider
- `accounts`: linked GitHub account for non-GitHub-primary users
- `keys`: encrypted user API keys
- `tasks`: main unit of agent execution and workspace state
- `task_messages`: user/agent chat history per task
- `connectors`: MCP server definitions
- `settings`: per-user overrides such as max messages/day and max sandbox duration

The `tasks` table is carrying a lot of responsibility:

- task identity and prompt
- repo and agent selection
- execution status/progress
- logs
- sandbox identity and preview URL
- PR metadata
- connector linkage
- lifecycle timestamps

That is workable for a coding task template but too overloaded for a PM product unless split or augmented.

## How The Current App Works End-to-End

### 1. App boot

Files:

- `app/layout.tsx`
- `components/app-layout-wrapper.tsx`
- `components/app-layout.tsx`
- `components/auth/session-provider.tsx`

Flow:

- server reads cookies and detects mobile/desktop
- client shell mounts
- `SessionProvider` fetches:
  - `/api/auth/info`
  - `/api/auth/github/status`
- sidebar immediately starts polling `/api/tasks`

### 2. Home screen and task creation

Files:

- `app/page.tsx`
- `components/home-page-content.tsx`
- `components/task-form.tsx`
- `components/repo-selector.tsx`

Flow:

- server passes cookie-backed defaults such as selected repo, keep-alive, install deps, max duration
- user selects repo, prompt, agent, model, and options
- client can create:
  - one task
  - multiple tasks for multi-repo mode
  - multiple tasks for "Compare" multi-agent mode
- `AppLayout` inserts an optimistic task into sidebar state
- client posts to `POST /api/tasks`

Notable detail:

- "multi-agent" today is not a true coordinated multi-agent workflow
- it is fan-out: one independent task per selected model/provider

### 3. Task creation API and async orchestration

Primary file:

- `app/api/tasks/route.ts`

`POST /api/tasks` does all of the following:

- authenticates via `getServerSession()`
- rate-limits using `checkRateLimit()`
- validates request with `insertTaskSchema`
- inserts a `tasks` row with `pending` status and empty logs
- schedules non-blocking `after()` jobs to generate:
  - branch name
  - task title
- fetches user API keys, GitHub token, GitHub user, and max sandbox duration
- schedules another `after()` job that calls `processTaskWithTimeout()`

### 4. Task processing pipeline

Primary files:

- `app/api/tasks/route.ts`
- `lib/sandbox/creation.ts`
- `lib/sandbox/agents/index.ts`
- `lib/sandbox/git.ts`

Inside `processTask()` the flow is:

1. set task status to `processing`
2. persist the initial user message into `task_messages`
3. wait briefly for AI-generated branch name
4. detect likely dev port from remote `package.json`
5. create sandbox
6. clone repo into `/vercel/sandbox/project`
7. install dependencies if enabled
8. optionally start a dev server during sandbox setup
9. update `tasks.sandboxId`, `tasks.sandboxUrl`, and branch name
10. fetch connected MCP servers
11. sanitize prompt
12. execute selected agent adapter
13. persist session ID for resumable agents like Cursor
14. save agent response into `task_messages` if returned as a final message
15. generate commit message
16. `git add`, `git commit`, `git push`
17. either keep sandbox alive or shut it down
18. mark task `completed` or `error`

### 5. Agent execution model

Files:

- `lib/sandbox/agents/index.ts`
- `lib/sandbox/agents/claude.ts`
- `lib/sandbox/agents/codex.ts`
- `lib/sandbox/agents/copilot.ts`
- `lib/sandbox/agents/cursor.ts`
- `lib/sandbox/agents/gemini.ts`
- `lib/sandbox/agents/opencode.ts`

Pattern:

- shared dispatcher in `executeAgentInSandbox()`
- temporarily mutates `process.env` with user-specific API keys
- dispatches to adapter by agent type
- restores environment variables afterward

Adapter responsibilities include:

- installing CLI if needed
- preparing auth/config
- configuring MCP servers
- executing non-interactively against the task instruction
- parsing streaming output when possible
- updating `task_messages` incrementally for some agents

Observed streaming behavior:

- `claude`, `copilot`, and `cursor` have explicit streaming update logic into `task_messages`
- streaming is adapter-specific, not unified
- the UI does not use SSE/WebSocket; it polls `GET /api/tasks/[taskId]/messages`

### 6. Follow-up chat and resumed execution

Files:

- `components/task-chat.tsx`
- `app/api/tasks/[taskId]/messages/route.ts`
- `app/api/tasks/[taskId]/continue/route.ts`

Flow:

- task chat polls messages every 3 seconds
- sending a follow-up posts to `POST /api/tasks/[taskId]/continue`
- continuation route:
  - verifies task ownership
  - stores new user message
  - sets task back to `processing`
  - tries to reconnect to an existing sandbox if `keepAlive` and `sandboxId` exist
  - otherwise creates a new sandbox from the existing branch
  - optionally includes recent message history if not resuming an agent session
  - re-runs the selected agent
  - pushes additional changes to the same branch

Important nuance:

- continuation is branch-centric and task-centric, not project-centric
- there is no planner/executor/reviewer role model
- "conversation" is attached to one coding task

### 7. Task detail workspace

Primary files:

- `components/task-page-client.tsx`
- `components/task-details.tsx`
- `components/logs-pane.tsx`

The task page is the current workbench. Desktop mode already behaves like a multi-pane IDE:

- top summary bar
- optional files pane
- optional code pane
- optional preview pane
- optional chat pane
- bottom logs/terminal pane

Important workspace capabilities:

- file browsing against remote GitHub state, local sandbox state, or combined modes
- diff inspection
- in-browser file editing via Monaco
- basic LSP definition support via a sandbox-side helper
- sandbox terminal command execution
- dev server start/stop/restart
- preview iframe backed by sandbox URL or deployment URL
- PR actions
- deployment/checks/comments subviews in chat panel

There is also a separate mobile layout inside the same component that compresses this into tabbed sections.

## Routing Structure

### Main user-facing routes

- `/`: home task creation screen
- `/[owner]/[repo]`: same home screen with repo preselected
- `/new/[owner]/[repo]`: same pattern, different URL alias
- `/tasks`: list view of user tasks
- `/tasks/[taskId]`: task workspace
- `/repos/new`: create GitHub repo
- `/repos/[owner]/[repo]`: redirects to `/commits`
- `/repos/[owner]/[repo]/commits`
- `/repos/[owner]/[repo]/issues`
- `/repos/[owner]/[repo]/pull-requests`

### Important API route families

Auth/session:

- `/api/auth/info`
- `/api/auth/github/status`
- `/api/auth/signin/*`
- `/api/auth/signout`
- `/api/auth/github/disconnect`

Task lifecycle:

- `/api/tasks`
- `/api/tasks/[taskId]`
- `/api/tasks/[taskId]/continue`
- `/api/tasks/[taskId]/messages`
- `/api/tasks/[taskId]/clear-logs`

Workspace/file operations:

- `/api/tasks/[taskId]/files`
- `/api/tasks/[taskId]/file-content`
- `/api/tasks/[taskId]/diff`
- `/api/tasks/[taskId]/save-file`
- `/api/tasks/[taskId]/create-file`
- `/api/tasks/[taskId]/create-folder`
- `/api/tasks/[taskId]/delete-file`
- `/api/tasks/[taskId]/file-operation`
- `/api/tasks/[taskId]/discard-file-changes`
- `/api/tasks/[taskId]/sync-changes`
- `/api/tasks/[taskId]/project-files`
- `/api/tasks/[taskId]/autocomplete`
- `/api/tasks/[taskId]/lsp`

Sandbox/runtime:

- `/api/tasks/[taskId]/terminal`
- `/api/tasks/[taskId]/sandbox-health`
- `/api/tasks/[taskId]/start-sandbox`
- `/api/tasks/[taskId]/stop-sandbox`
- `/api/tasks/[taskId]/restart-dev`
- `/api/sandboxes`

GitHub/PR/deployment:

- `/api/tasks/[taskId]/pr`
- `/api/tasks/[taskId]/close-pr`
- `/api/tasks/[taskId]/reopen-pr`
- `/api/tasks/[taskId]/merge-pr`
- `/api/tasks/[taskId]/sync-pr`
- `/api/tasks/[taskId]/pr-comments`
- `/api/tasks/[taskId]/check-runs`
- `/api/tasks/[taskId]/deployment`

Repo selection:

- `/api/github/user`
- `/api/github/orgs`
- `/api/github/repos`
- `/api/github/user-repos`
- `/api/github/verify-repo`
- `/api/github/repos/create`

Settings/connectors/keys:

- `/api/connectors`
- `/api/api-keys`
- `/api/api-keys/check`
- `/api/auth/rate-limit`

## UI Layer Analysis

### Current app shell

Reusable shell primitives:

- persistent left sidebar with resize and mobile overlay
- header with user menu and global actions
- cookie-backed layout preferences
- shared toaster/theme/session boot

Files:

- `components/app-layout.tsx`
- `components/shared-header.tsx`
- `lib/utils/cookies.ts`

### Current "workspace" surface

`components/task-details.tsx` is the most relevant existing surface for a PM workspace because it already supports:

- multiple panes
- panel visibility toggles
- panel resizing
- desktop/mobile adaptations
- embedded chat
- embedded preview iframe
- file navigation

This is the best existing visual starting point for a 3-panel PM workspace, but only after extraction. In its current form it is too large and too task-specific to extend safely.

### Chat surface

`components/task-chat.tsx` is more than chat. It includes tabbed sub-surfaces for:

- chat
- PR comments
- CI/check runs
- deployments

This shows an existing pattern for a right-side contextual intelligence pane. That pattern is reusable for PM role cards, task threads, document comments, and run telemetry.

### Repo and setup UI

Reusable setup-oriented components:

- `RepoSelector`
- `MultiRepoDialog`
- `OpenRepoUrlDialog`
- `repos/new` screen for creating repos

These are strong building blocks for a future project setup flow that asks for repository scope, connected systems, and initial working context.

## Server/API Layer Analysis

### Auth and session

Files:

- `lib/session/get-server-session.ts`
- `lib/session/create.ts`
- `lib/session/server.ts`
- `lib/github/user-token.ts`

Behavior:

- session lives in an encrypted cookie
- user records are persisted in Postgres
- GitHub access may come from:
  - primary GitHub auth in `users`
  - connected GitHub account in `accounts`

This is a solid base to preserve.

### GitHub access

Files:

- `lib/github/client.ts`
- `/api/github/*`

Behavior:

- Octokit is created per user from decrypted GitHub token
- repo access, repo search, branch lookup, PR creation/merge/status, and deployment/check lookup all depend on this

This is highly reusable for PM features that need repo-level awareness.

### Task and chat persistence

Files:

- `lib/db/schema.ts`
- `app/api/tasks/route.ts`
- `app/api/tasks/[taskId]/messages/route.ts`

Behavior:

- tasks are the main record
- messages are persisted separately
- logs are embedded JSON on the task row

For a PM product, `task_messages` is reusable but probably needs to broaden into discussion threads or run transcripts.

### Sandbox-backed workspace APIs

Files:

- `/api/tasks/[taskId]/files`
- `/api/tasks/[taskId]/file-content`
- `/api/tasks/[taskId]/save-file`
- `/api/tasks/[taskId]/terminal`
- `/api/tasks/[taskId]/sandbox-health`
- `/api/tasks/[taskId]/start-sandbox`
- `/api/tasks/[taskId]/restart-dev`
- `/api/tasks/[taskId]/stop-sandbox`

These APIs are among the most reusable parts of the codebase because they already provide:

- live repo/sandbox inspection
- editable workspace behavior
- preview lifecycle control

## State Management Analysis

The app uses a hybrid model:

- server state fetched by API polling
- small client preferences in Jotai and cookies
- component-local state for complex workspace behavior

### Jotai atoms in use

Files:

- `lib/atoms/task.ts`
- `lib/atoms/session.ts`
- `lib/atoms/github-connection.ts`
- `lib/atoms/agent-selection.ts`
- `lib/atoms/file-browser.ts`
- `lib/atoms/multi-repo.ts`

Current responsibilities:

- prompt persistence
- per-task chat input persistence
- session and GitHub connection bootstrap state
- last selected agent/model
- per-task file browser state
- multi-repo selection

Assessment:

- Jotai is present but not used as the central app model
- complex workspace state still lives in giant local component state
- for a PM workspace, expanding Jotai or introducing a more explicit client state layer would help

## Agent Orchestration Flow

### What exists today

There is no semantic multi-agent orchestration layer such as:

- planner agent
- PM agent
- design agent
- research agent
- engineering agent
- reviewer agent

What exists instead:

- one selected coding CLI per task
- optional MCP connectors for tool augmentation
- a "Compare" mode that fans a prompt out into parallel independent tasks

### Execution lifecycle

Current execution stack:

1. `POST /api/tasks`
2. `processTask()`
3. `createSandbox()`
4. `executeAgentInSandbox()`
5. agent adapter
6. git push
7. optional follow-up via `/continue`

### Tool usage patterns

Tool usage is delegated to external CLIs:

- Claude CLI
- Codex CLI
- Copilot CLI
- Cursor CLI
- Gemini CLI
- opencode CLI

Additional tools enter via connectors/MCP.

This matters for PM-mode because role-based agents should probably be modeled above this layer rather than replacing it immediately. A PM role card could map to:

- a provider/model
- a prompt template
- a connector set
- a workspace context bundle

## Existing Patterns Relevant To PM-Mode

### Agent roles

Current state:

- not implemented as product concepts
- only provider/model selection exists

Closest precursor:

- `task-form.tsx` "Compare" mode
- task sidebar shows provider logo and model

Conclusion:

- role-based agent cards will need a new domain model
- current provider/model picker can be repurposed as low-level execution settings

### Task execution

Current state:

- strong task execution pipeline already exists
- async server-side processing is mature enough to reuse

Best reuse:

- keep task-run execution and add a higher-level project/work-item layer above it

### Streaming

Current state:

- adapter-specific streaming into `task_messages`
- client polls for updates
- logs also poll indirectly through task fetches

Conclusion:

- reusable, but not ideal
- PM-mode can ship on polling first
- later, streaming should be unified behind SSE or WebSockets

### Chat state

Current state:

- persisted in `task_messages`
- chat input persisted locally via atom family
- polled every 3 seconds

Conclusion:

- usable for threaded role conversations
- schema likely needs to expand with message metadata:
  - author role
  - run ID
  - parent thread
  - artifact references

### Workspace layout

Current state:

- desktop: multi-pane resizable workspace
- mobile: tabbed/stacked variant

Conclusion:

- strongest direct UI reuse opportunity for PM-mode
- extraction is required before adding more panels/concepts

## Reusable Parts For A PM-Centered Multi-Agent Product Management UI

### Preserve and reuse with minimal change

1. Authentication/session/GitHub plumbing

- session cookie system
- GitHub token lookup
- user/account/key tables
- provider bootstrap in root layout

2. App shell

- sidebar
- shared header
- mobile/desktop handling
- theme/toast/providers

3. Sandbox lifecycle

- sandbox creation and reconnection
- sandbox health checks
- start/stop/restart preview behavior
- terminal and file access APIs

4. Workspace primitives

- file browser
- Monaco editor
- diff viewer
- terminal
- preview iframe
- right-side contextual pane pattern

5. Connectors/MCP

- connector storage
- connector management
- per-run connector selection behavior

6. Task execution infrastructure

- async `after()` orchestration pattern
- rate limiting
- per-run status/progress/logging persistence

### Reuse with targeted refactoring

1. `tasks` as generic execution runs

The current `tasks` table is a reasonable basis for a lower-level `agent_runs` concept.
For PM-mode it should not remain the top-level product entity.

2. `task_messages` as run transcript/messages

Keep the table pattern, but likely rename or augment it for:

- role attribution
- richer content types
- artifact references

3. `task-details.tsx` as future workspace shell

Refactor into composable panes:

- workspace shell
- left navigator
- center content area
- right context/activity panel
- bottom telemetry/logs drawer

4. Home flow

`home-page-content.tsx` and `task-form.tsx` can be evolved into project setup, but only after splitting:

- project setup concerns
- run configuration concerns
- provider/model advanced settings

## Parts That Should Be Preserved, Refactored, Or Removed

### Preserve

- `lib/session/*`
- `lib/github/*`
- `lib/api-keys/*`
- `lib/actions/connectors.ts`
- `lib/sandbox/creation.ts`
- `lib/sandbox/commands.ts`
- `lib/sandbox/package-manager.ts`
- `lib/sandbox/port-detection.ts`
- workspace APIs under `app/api/tasks/[taskId]/*`
- `components/file-browser.tsx`
- `components/file-editor.tsx`
- `components/terminal.tsx`

### Refactor

1. `components/task-details.tsx`

Why:

- extremely large
- too many responsibilities
- mixes summary, PR actions, pane layout, resize logic, preview, chat, and file state

2. `components/task-chat.tsx`

Why:

- it is both chat and contextual sidecar surface
- would benefit from extraction into:
  - message thread
  - right-pane tabs
  - comment/check/deployment widgets

3. `app/api/tasks/route.ts`

Why:

- task creation, background launch, title generation, branch generation, and processing orchestration all live together
- would be safer as service-layer modules

4. Agent adapter configuration duplication

The same agent/model lists appear in multiple files:

- `task-form.tsx`
- `task-sidebar.tsx`
- `task-details.tsx`
- `tasks-list-client.tsx`

This should become one shared config source before larger changes.

5. Task/run data model

Split product entities:

- project
- board item/work item
- document/artifact
- agent role/profile
- run/execution

### Remove or de-emphasize

1. Template branding

- "Coding Agent Template"
- "Deploy Your Own"
- template-specific copy

2. Repo explorer tabs as primary product surface

- commits/issues/pull requests pages are useful utilities but likely not core PM workspace surfaces

3. The current "Compare" product framing

- useful as an implementation trick
- not the right PM mental model

## Risky Parts And Constraints

### 1. Logging policy violations and security risk

Repository instructions explicitly ban dynamic values in logs, but the current codebase contains many dynamic log statements and `console.log` calls with variable data. Examples observed during research include:

- dynamic `console.log` usage in task orchestration and UI debug code
- interpolated/logged command output in sandbox and git flows

This is both a security and maintenance risk. Any migration work must be careful not to deepen that pattern.

### 2. `executeAgentInSandbox()` mutates global `process.env`

File:

- `lib/sandbox/agents/index.ts`

Risk:

- global mutable process state in a concurrent server environment
- potential cross-request leakage or surprising behavior

### 3. In-memory sandbox registry is not durable

File:

- `lib/sandbox/sandbox-registry.ts`

Risk:

- registry only helps within the same execution context
- reconnect logic must fall back to `Sandbox.get()`
- anything relying on registry continuity is fragile

### 4. `tasks` row is overloaded

Risk:

- hard to evolve into PM concepts
- execution state, workspace state, and product-level state are mixed together

### 5. Polling everywhere

Observed polling:

- sidebar task polling every 5 seconds
- task polling every 5 seconds
- message polling every 3 seconds
- comments/checks/deployments every 30 seconds
- sandbox health every 2 seconds

Risk:

- noisy client/server behavior
- brittle real-time UX as product complexity grows

### 6. Very large components

Most notable:

- `components/task-details.tsx`
- `components/task-chat.tsx`
- `components/file-browser.tsx`

Risk:

- slower iteration
- harder testing
- hidden coupling

### 7. Current model assumes one repo per run

Even with multi-repo mode, the implementation creates one independent task per repo.
There is no shared cross-repo project context or artifact layer.

### 8. Keep-alive is required for rich live workspace behavior

If `keepAlive` is off:

- sandbox shuts down after task completion
- no follow-up continuity
- live preview and terminal are gone

This matters for PM-mode because a persistent collaborative workspace likely wants an explicit "active project workspace" concept rather than a per-run keep-alive toggle.

### 9. Preview behavior is tied to coding/dev-server assumptions

Current preview logic assumes:

- a repo likely has a dev server
- Vite uses 5173
- other apps usually use 3000
- deployment discovery comes from GitHub/Vercel integration

That is useful for product preview, but PM-generated docs or static artifacts may need different preview modes.

## Recommended Extension Points

### 1. Project setup screen

Safest extension point:

- replace or branch off from `app/page.tsx` + `components/home-page-content.tsx`

Recommended approach:

- create a new route such as `/projects/new`
- keep current `/` working during migration
- reuse:
  - `SharedHeader`
  - session state
  - GitHub repo selection
  - connectors/API key status

What to add:

- `projects` table
- project creation API
- setup wizard UI
- initial repo/workspace/document preferences

Why this is safe:

- it avoids destabilizing the current task execution path
- it cleanly introduces a new top-level product concept

### 2. 3-panel workspace

Safest extension point:

- refactor `components/task-details.tsx` into a reusable `WorkspaceShell`

Suggested extraction:

- `WorkspaceShell`
- `WorkspaceLeftPane`
- `WorkspaceCenterPane`
- `WorkspaceRightPane`
- `WorkspaceBottomDrawer`

Recommended PM-mode mapping:

- left: project nav, task board, docs list, agent cards
- center: selected artifact/task/doc
- right: agent chat, run activity, comments, insights

Why this is safe:

- the resizing/toggle patterns already exist
- preview, chat, and file panes already demonstrate the intended mechanics

### 3. Role-based agent cards

Safest extension point:

- introduce a new domain layer rather than reusing provider/model UI directly

Suggested model:

- `agent_roles`
- `project_agent_assignments`
- `agent_runs`

Reuse from current code:

- provider/model lists as implementation settings
- provider logos
- run execution pipeline
- connectors per run

Avoid:

- overloading `selectedAgent` to mean PM roles

### 4. Task board

Safest extension point:

- add a new route like `/projects/[projectId]`
- add board UI as a new left/center workspace surface

New storage likely needed:

- `projects`
- `project_items` or `work_items`
- status/lane/priority/owner fields

Reuse:

- current sidebar selection patterns
- optimistic creation patterns from `AppLayout`

Avoid:

- forcing board semantics into the existing `tasks` table

### 5. Generated documents

Safest extension point:

- add a dedicated artifacts/documents layer

Suggested model:

- `documents`
- `document_versions`
- `document_generations`

Reuse:

- `task_messages` patterns for generation transcripts
- `Streamdown` rendering
- Monaco editor for editable markdown/docs
- preview iframe or markdown preview surface

Important observation:

- there is no current first-class generated-document subsystem
- this will need to be added, not just toggled on

### 6. Live preview area

Safest extension point:

- preserve and wrap current sandbox/deployment preview support

Existing reusable pieces:

- `sandboxUrl`
- `previewUrl`
- `/sandbox-health`
- `/start-sandbox`
- `/stop-sandbox`
- `/restart-dev`
- iframe embedding in `task-details.tsx`

Recommended PM-mode uses:

- product preview
- generated spec preview
- documentation preview
- live app preview from implementation runs

## Implementation Constraints

### Product-model constraints

- current core entity is `task`, not `project`
- current chat is task-scoped
- current file browsing is task/run scoped
- current preview is sandbox scoped

### Technical constraints

- Next.js App Router with server/client split
- current UI depends heavily on polling
- database is Postgres via Drizzle
- sandbox provider is Vercel Sandbox
- GitHub integration is required for most repo-aware flows

### Repository policy constraints from `AGENTS.md`

- no dynamic values in logs
- do not run dev servers locally in this repo during implementation work
- after TS/TSX changes, run:
  - `pnpm format`
  - `pnpm type-check`
  - `pnpm lint`
  - `pnpm build`

### Migration constraints

- do not break current task routes while introducing project routes
- do not rely on in-memory registry for persistent workspace identity
- do not assume true real-time streaming exists today
- do not assume provider/model selection equals PM role selection

## Proposed Migration Path

### Phase 1: Stabilize foundations

Goals:

- reduce risk before new product concepts land

Recommended work:

- extract shared agent/model config into one module
- extract sandbox execution services from `app/api/tasks/route.ts`
- reduce dynamic logging and debug noise
- extract `task-details.tsx` pane layout into reusable shell primitives

### Phase 2: Introduce PM domain model

Add new tables:

- `projects`
- `project_repos`
- `work_items`
- `agent_roles`
- `project_documents`
- `agent_runs`

Mapping:

- current `tasks` become low-level `agent_runs` or remain as legacy execution rows
- current `task_messages` become run transcript messages

### Phase 3: Add new setup flow

Add:

- `/projects/new`
- project setup wizard

Reuse:

- repo selection
- connector setup
- auth/session

Keep:

- existing `/` task creation flow for backward compatibility during transition

### Phase 4: Build the PM workspace shell

Create:

- reusable 3-panel workspace layout
- left nav with board/docs/agents
- center artifact canvas
- right intelligence/activity pane

Reuse:

- pane resize/toggle behavior
- chat surface pattern
- preview iframe pattern

### Phase 5: Introduce role-based agents

Create:

- PM
- Research
- Design
- Engineering
- QA/Review

Each role should reference:

- provider/model defaults
- prompt template
- allowed tools/connectors
- output artifact expectations

Execution should still go through the existing sandbox/agent adapter layer at first.

### Phase 6: Add generated documents and board workflows

Add:

- document generation flows
- task board and item status management
- artifact linking between work items, docs, and runs

Reuse:

- markdown rendering
- editor/preview primitives
- task execution infrastructure for agent-created outputs

### Phase 7: Sunset template-specific surfaces

After PM-mode is stable:

- de-emphasize or hide repo explorer tabs
- retire template branding
- optionally keep legacy coding-task mode as an advanced workspace

## Final Recommendations

If the goal is a PM-centered multi-agent product, the codebase should be treated as:

- a strong execution and workspace substrate
- not as a finished domain model

Best candidates to preserve almost intact:

- auth/session/GitHub
- sandbox lifecycle
- connectors
- file/editor/terminal/preview primitives

Best candidates to redesign:

- home/setup flow
- top-level data model
- task semantics
- semantic agent roles

Best immediate extension point:

- extract the current task workspace into a generic workspace shell, then build the PM experience on top of that shell while leaving the current coding task template operational during migration.
