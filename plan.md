# PM-Mode Same-Day Hackathon Plan

## Goal

Deliver a same-day hackathon MVP with exactly 2 screens:

1. Project Setup
2. Project Workspace

The product must clearly feel like PM-led team orchestration for one locked demo scenario:

- building a minimal mobile-friendly task management MVP

The workspace must include exactly 3 roles:

- Designer
- Engineer
- Reviewer

The product must not feel like "multiple chatbots." It must feel like:

- the PM sets direction
- shared project artifacts are generated
- work is handed off role-to-role in sequence
- a task board tracks execution
- a preview area proves implementation progress or clearly shows preview state

## Hard Scope Locks

### Locked screen count

Exactly 2 new screens:

1. `Project Setup`
2. `Project Workspace`

### Locked roles

Exactly 3 roles:

- Designer
- Engineer
- Reviewer

### Locked demo scenario

Exactly one scenario:

- building a minimal mobile-friendly task management MVP

This scenario should be visible in:

- setup seed/default values
- generated documents
- role outputs
- task board items
- preview label/copy

## Core Product Shape

## Screen 1: Project Setup

Purpose:

- capture enough PM direction to generate a clear shared plan

Required inputs:

- Project name
- Repository
- Vision
- Scope
- Constraints

Recommended optional input:

- Goals

Primary CTA:

- `Load Task Manager Demo`
- `Generate Workspace`

The fastest demo path is `Load Task Manager Demo`.

## Screen 2: Project Workspace

Purpose:

- show PM-led orchestration across docs, roles, board, and preview

Layout:

- left panel: docs
- center panel: stacked role cards
- right panel: vertical task board + live preview

This should be one static 3-column layout on desktop.
Do not build draggable panes or advanced layout controls tonight.

## Must-Have / Should-Have / Nice-To-Have / Cut-For-Now

## Must-Have

These are required for the MVP to count as complete.

1. Two routes:
   - `/pm`
   - `/pm/workspace`

2. Setup screen with:
   - project form
   - demo seed action
   - workspace generation

3. Workspace shell with:
   - left docs panel
   - center stacked role panels
   - right vertical task board
   - right live preview area

4. Exactly 4 generated documents:
   - Product Brief
   - UX Plan
   - Engineering Plan
   - Review Checklist

5. Exactly 3 role cards:
   - Designer
   - Engineer
   - Reviewer

6. Structured handoff flow:
   - Designer -> Engineer -> Reviewer

7. Vertical task board with a fixed list of 5 tasks

8. Preview panel with at least 3 states:
   - Not Started
   - Launching
   - Live Preview or Preview Pending

9. Deterministic state transitions:
   - role action updates artifacts
   - role action updates board
   - role action updates role statuses

## Should-Have

These materially improve the demo, but should not block shipping.

1. Persist PM state in localStorage via Jotai
2. Allow selecting a document to expand full content
3. Show one active/expanded role card
4. Real preview integration by launching one existing coding task through `/api/tasks`
5. Basic sandbox status pill in preview panel

## Nice-To-Have

Only do these if the must-have demo is already solid.

1. Hide legacy template branding in PM routes
2. Make `/pm` more discoverable from existing app shell
3. Add slight polish to role card transitions
4. Add a small "last updated" indicator to docs/roles

## Cut-For-Now

Do not build these tonight.

1. New PM API routes:
   - `app/api/pm/generate/route.ts`
   - `app/api/pm/launch-engineer-task/route.ts`

2. Database schema changes

3. Free-form role chat

4. Editable documents

5. Drag-and-drop board

6. Complex board interactions

7. New workspace cookie/preferences system

8. Sidebar/header navigation rework unless trivial

9. Refactor of legacy task workspace files

10. True multi-agent autonomy

## Demo-Critical UI Elements

These must be obvious in the final product.

### 1. Setup summary at top of workspace

Must show:

- project name
- scenario name
- repo name
- short PM framing

### 2. Docs panel

Must show shared artifacts, not generic notes.

Required doc titles:

- Product Brief
- UX Plan
- Engineering Plan
- Review Checklist

### 3. Role orchestration cards

Each role card must show:

- role name
- role status
- latest output summary
- one primary action
- clear handoff dependency

### 4. Vertical task board

Must show the sequence of execution.

Required fixed tasks:

1. Define product direction
2. Finalize mobile UX flow
3. Prepare engineering build plan
4. Build task management MVP
5. Review release readiness

### 5. Preview panel

Must feel tied to Engineer output.

Required states:

- preview not started
- preview launching
- preview live or preview pending

## Product Model For The MVP

### MVP architecture choice

Use local client-side structured state only.

No new DB schema.
No new server APIs unless absolutely unavoidable.

This keeps the implementation fast and safe.

### Setup state

File:

- `lib/pm/types.ts`

```ts
export interface PMProjectSetup {
  projectName: string
  repoOwner: string
  repoName: string
  repoUrl: string
  vision: string
  scope: string
  constraints: string
  goals?: string
}
```

### Document state

```ts
export type PMDocumentType = 'brief' | 'ux' | 'engineering' | 'review'

export interface PMDocument {
  id: string
  type: PMDocumentType
  title: string
  content: string
  summary: string
}
```

### Role state

```ts
export type PMRole = 'designer' | 'engineer' | 'reviewer'

export type PMRoleStatus = 'ready' | 'working' | 'handoff' | 'done' | 'blocked'

export interface PMRoleCardState {
  role: PMRole
  status: PMRoleStatus
  outputTitle: string
  outputSummary: string
  handoffTo?: PMRole
}
```

### Board state

```ts
export type PMBoardStatus = 'ready' | 'working' | 'handoff' | 'done'

export interface PMBoardItem {
  id: string
  title: string
  ownerRole: PMRole
  status: PMBoardStatus
}
```

### Preview state

```ts
export interface PMPreviewState {
  mode: 'placeholder' | 'launching' | 'live'
  taskId?: string
  sandboxUrl?: string
  label: string
}
```

### Workspace state

```ts
export interface PMWorkspaceState {
  setup: PMProjectSetup
  documents: PMDocument[]
  roles: PMRoleCardState[]
  board: PMBoardItem[]
  preview: PMPreviewState
  activeDocumentId: string
  activeRole: PMRole
}
```

## PM-Led Orchestration Rules

This is the most important product rule set.

### Rule 1

Roles do not behave like chats.

They behave like structured delivery stages.

### Rule 2

Each role produces one artifact-oriented outcome.

- Designer -> UX handoff
- Engineer -> build plan
- Reviewer -> review outcome

### Rule 3

Every role action must update shared state in at least 2 places:

- docs
- board
- role statuses

At least 2 of those must visibly change.

### Rule 4

The board must always show who owns the next step.

### Rule 5

The preview must be framed as implementation output owned by Engineer.

## Reuse Plan

## Reuse Directly

App shell and auth:

- `app/layout.tsx`
- `components/app-layout-wrapper.tsx`
- `components/app-layout.tsx`
- `components/shared-header.tsx`
- `components/auth/session-provider.tsx`
- `lib/session/*`
- `lib/github/*`
- `lib/atoms/session.ts`
- `lib/atoms/github-connection.ts`
- `components/auth/*`

Repo selection:

- `components/repo-selector.tsx`

UI primitives:

- `components/ui/*`

Optional real preview infrastructure:

- `app/api/tasks/route.ts`
- `app/api/tasks/[taskId]/route.ts`
- `app/api/tasks/[taskId]/sandbox-health/route.ts`

## Reuse Carefully

- preview iframe pattern from `components/task-details.tsx`
  - copy the approach, do not import the whole component

## Bypass Completely For This MVP

- `components/task-form.tsx`
- `components/home-page-content.tsx`
- `components/task-details.tsx`
- `components/task-chat.tsx`
- `components/file-browser.tsx`
- `components/file-editor.tsx`
- `components/terminal.tsx`
- repo explorer pages
- compare/multi-agent coding mode

## Files To Add

Keep this list intentionally small.

### New routes

- `app/pm/page.tsx`
- `app/pm/workspace/page.tsx`

### New PM logic/state

- `lib/pm/types.ts`
- `lib/pm/demo-scenario.ts`
- `lib/pm/generators.ts`
- `lib/atoms/pm-project.ts`

### New PM UI

- `components/pm/project-setup-page.tsx`
- `components/pm/workspace-page.tsx`
- `components/pm/docs-panel.tsx`
- `components/pm/role-panel.tsx`
- `components/pm/task-board-preview-rail.tsx`

That is the starting target.

Only extract more files after the main flow works.

## Files To Change

### Change only if necessary

- `components/shared-header.tsx`
  - only if PM routes need a minor visual adjustment

- `app/page.tsx`
  - only if we decide to redirect or link to `/pm`

Everything else should stay untouched unless a blocker appears.

## UI Hierarchy

## Screen 1: Project Setup

Route:

- `/pm`

Hierarchy:

- `AppLayout`
- `SharedHeader`
- `ProjectSetupPage`
  - setup intro
  - setup form
  - demo seed button
  - generate workspace button

Form fields:

- Project Name
- Repository
- Vision
- Scope
- Constraints
- Goals (optional)

Primary interactions:

- `Load Task Manager Demo`
- `Generate Workspace`

## Screen 2: Project Workspace

Route:

- `/pm/workspace`

Hierarchy:

- `AppLayout`
- `SharedHeader`
- `WorkspacePage`
  - top project summary bar
  - 3-column main grid
    - left: `DocsPanel`
    - center: stacked `RolePanel` x 3
    - right: `TaskBoardPreviewRail`

### Left: Docs Panel

Content:

- doc list
- selected doc content

### Center: Role Stack

Exactly 3 stacked cards:

1. Designer
2. Engineer
3. Reviewer

Each card shows:

- role name
- current status
- what this role is responsible for
- latest output summary
- one primary action

### Right: Task Board + Preview

Top:

- vertical task board checklist

Bottom:

- live preview card

## Implementation Order

This is the recommended same-day build order.

## Step 1: Create types and seeded generators

Files:

- `lib/pm/types.ts`
- `lib/pm/demo-scenario.ts`
- `lib/pm/generators.ts`

Goal:

- have deterministic setup -> workspace state generation before any complex UI

Output:

- one function that takes setup input and returns a full workspace state

## Step 2: Create Jotai PM state

File:

- `lib/atoms/pm-project.ts`

Goal:

- persist setup + workspace in localStorage

Output:

- one setup atom
- one workspace atom

## Step 3: Create routes

Files:

- `app/pm/page.tsx`
- `app/pm/workspace/page.tsx`

Goal:

- wire route-level entry points early

## Step 4: Build setup screen

File:

- `components/pm/project-setup-page.tsx`

Goal:

- complete the first screen end-to-end

Success:

- user can load demo data
- user can generate workspace
- route navigates to `/pm/workspace`

## Step 5: Build workspace shell

File:

- `components/pm/workspace-page.tsx`

Goal:

- render summary + 3-column structure with placeholders

Success:

- layout is stable
- state reads correctly

## Step 6: Build docs panel

File:

- `components/pm/docs-panel.tsx`

Goal:

- make shared artifacts visible and credible

Success:

- can select and inspect each of the 4 docs

## Step 7: Build one generic role panel and reuse it 3 times

File:

- `components/pm/role-panel.tsx`

Goal:

- keep role UI consistent and low-complexity

Success:

- 3 role panels render
- actions are role-specific

## Step 8: Build board + preview rail

File:

- `components/pm/task-board-preview-rail.tsx`

Goal:

- show execution and proof-of-progress area

Success:

- vertical board visible
- preview card visible

## Step 9: Wire deterministic handoff actions

Files:

- `components/pm/workspace-page.tsx`
- `lib/pm/generators.ts`

Goal:

- make actions update docs/board/roles

Required action sequence:

1. Designer action updates UX doc and advances board
2. Engineer action updates engineering doc and advances board
3. Reviewer action updates review doc and advances board

## Step 10: Optional real preview integration

Only start this after the full mock/structured PM flow is demoable.

Files:

- likely only `components/pm/task-board-preview-rail.tsx`
- possibly `components/pm/workspace-page.tsx`

Approach:

- call existing `POST /api/tasks` directly
- create one real engineer build task
- save `taskId` into PM workspace state
- poll `GET /api/tasks/[taskId]`
- show `sandboxUrl` when ready

If this becomes unstable, stop and keep preview in placeholder mode.

## File / Component Order

Build in this exact order:

1. `lib/pm/types.ts`
2. `lib/pm/demo-scenario.ts`
3. `lib/pm/generators.ts`
4. `lib/atoms/pm-project.ts`
5. `app/pm/page.tsx`
6. `app/pm/workspace/page.tsx`
7. `components/pm/project-setup-page.tsx`
8. `components/pm/workspace-page.tsx`
9. `components/pm/docs-panel.tsx`
10. `components/pm/role-panel.tsx`
11. `components/pm/task-board-preview-rail.tsx`

Do not add more files until those are working.

## Safe Execution Sequence

This is the safest way to avoid getting stuck.

### Sequence A: data before UI polish

1. Generate deterministic workspace state
2. Persist it
3. Route between 2 screens
4. Render all required panels
5. Wire role actions
6. Improve copy and layout
7. Only then consider real preview

### Sequence B: stop-loss rule

If real preview is not working quickly:

- stop integrating it
- ship with a polished preview placeholder
- keep the PM orchestration demo strong

### Sequence C: avoid chatbot drift

Do not add:

- chat inputs
- message composer UI
- chat bubbles for all roles

Use:

- artifact summaries
- role statuses
- handoff actions
- board changes

## Final MVP Recommendation

The best same-day version is:

- `/pm` setup with demo seed
- `/pm/workspace` with 3-column layout
- 4 shared PM docs
- 3 stacked role panels
- 5-step vertical board
- preview panel
- deterministic Designer -> Engineer -> Reviewer handoff flow

This is the version most likely to finish today and still read clearly as:

"A PM-led AI team orchestration product for delivering a minimal mobile-friendly task management MVP."
