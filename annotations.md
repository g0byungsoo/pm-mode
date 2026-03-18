# Technical Review Of `plan.md`

## Overall Verdict

The plan is directionally good, but it is still too broad for "finish tonight" unless it is aggressively compressed.

The biggest issue is not that the ideas are wrong. It is that the plan still reads like a proper MVP roadmap, not a hackathon-night execution plan. It names too many files, too many layers, too many optional branches, and too many "nice if time allows" ideas that can quietly eat the whole night.

If built exactly as written, the most likely failure modes are:

- the team spends too long scaffolding structure
- the UI becomes over-segmented and under-polished
- the preview integration derails the schedule
- the end result feels like "three chatbot panels plus a mock board"

The plan should be tightened around one thing:

"The PM sets direction, the system materializes artifacts, roles hand work off in order, and the board + preview prove progress."

That needs to be the whole demo.

## What Is Too Ambitious

### 1. Too many new files for one night

The proposed file list is already large:

- 2 routes
- 14+ PM components
- 5+ PM state/model files
- optional PM API routes

That is a lot of surface area for a product that still needs copy, layout, and behavioral cohesion.

Risk:

- too much time lost on file organization and prop plumbing
- too many tiny components before the experience is real

### 2. The plan still has two MVPs hiding inside it

There are really two projects in the document:

1. a PM orchestration UI with structured mock handoffs
2. a real sandbox-backed engineer preview launcher

Both are good ideas, but trying to fully land both tonight is dangerous.

Risk:

- the real preview path steals time from the product-defining orchestration UX
- the orchestrated product ends up shallow because engineering time went into task-launch plumbing

### 3. The role workspace concept is under-constrained

The plan says:

- center panel
- 3 role workspaces
- structured messages
- actions per role

But unless tightly constrained, this becomes:

- 3 independently scrolling panels
- 3 fake chats
- 3 copies of the same UI

That is too much UI and too little product clarity.

### 4. The document system is still slightly too large

The plan suggests:

- document list
- active document view
- statuses
- multiple generated docs
- possible modal/detail behavior

That is probably fine in principle, but for tonight it should be even simpler:

- 4-5 fixed docs
- one selected doc
- no editing
- no approval flow

Anything beyond that is unnecessary.

### 5. The task board may be too featureful for tonight

The current plan implies:

- status transitions
- role ownership
- linked docs
- highlighted active work item

This is acceptable only if the board stays dead simple.
If it becomes interactive or richly stateful, it will cost too much time relative to demo value.

## What Should Be Cut

### Cut 1: Custom PM API routes unless absolutely necessary

Cut for tonight:

- `app/api/pm/generate/route.ts`
- `app/api/pm/launch-engineer-task/route.ts`

Why:

- both add server complexity
- both are optional in the plan already
- both are easy places to lose an hour debugging data flow or auth

Replacement:

- generate PM outputs entirely client-side from deterministic helpers
- if preview integration is needed, call existing `/api/tasks` directly from the client

### Cut 2: Layout preferences and cookie persistence

Cut for tonight:

- changes to `lib/utils/cookies.ts`
- panel width persistence
- custom PM layout storage beyond one atom/localStorage key

Why:

- low demo value
- hidden complexity

### Cut 3: Sidebar/header discoverability work unless trivial

Cut for tonight:

- `components/task-sidebar.tsx` PM navigation modifications
- non-essential `SharedHeader` generalization

Why:

- not part of core PM demo
- easy to work around by navigating directly to `/pm`

### Cut 4: Multi-component over-decomposition

Do not start with 14 PM components.

Cut the first implementation target down to:

- `project-setup-page.tsx`
- `workspace-page.tsx`
- `docs-panel.tsx`
- `role-panel.tsx`
- `task-board-preview-rail.tsx`

Everything else can be folded into those files first and extracted only if needed.

### Cut 5: Free-form role interaction

Do not add:

- free-form chat
- note inputs
- editable role transcripts

Why:

- it pushes the product toward "chatbots"
- it increases state complexity
- it is not needed for the demo narrative

## What Should Be Simplified

### 1. Simplify the setup screen

Current setup fields are a little too broad.

Tonight's setup form should be:

- Project name
- Repo
- Vision
- Scope
- Constraints

Optional:

- Goals

Cut:

- success metrics as a first-class field unless it materially improves output
- team role focus field, because roles are fixed already

Also add one dominant button:

- `Load Task Manager Demo`

That is the real hackathon path.

### 2. Simplify the center panel

The center should not be three parallel chat columns.

Better structure:

- center column contains 3 stacked role cards
- each role card shows:
  - status
  - latest artifact
  - one primary action
  - compact handoff summary

When a role is selected:

- expand that card or show its details inline

This is much more PM-like than 3 equal chat threads.

### 3. Simplify the docs panel

Keep only 4 documents:

- Product Brief
- UX Plan
- Engineering Plan
- Review Checklist

No editing.
No approval workflow.
No per-doc status logic beyond maybe one simple label.

### 4. Simplify the task board

Make it a vertical execution checklist, not a board system.

Suggested statuses:

- Ready
- Working
- Handoff
- Done

Avoid:

- drag and drop
- inline editing
- filtering
- priority controls

### 5. Simplify preview expectations

The preview panel should support three states only:

1. not started
2. launching
3. live preview

If the real preview path is not stable, fall back to:

- "Engineer preview pending"
- clear explanation that the Engineer has prepared the build handoff

That is acceptable for a hackathon if the rest of the product story is strong.

## Scope Risk

### High-risk areas

#### Real engineer task launch

This is the single biggest scope trap.

Why:

- crosses product layer to execution layer
- depends on repo/task/task polling integration
- may require edge-case handling for sandbox availability
- can fail in ways that are hard to recover from in demo time

Recommendation:

- treat as stretch only
- do not block PM UX on it

#### Too many documents and derived states

If each role updates docs and board items and message timelines independently, state coordination becomes messy fast.

Recommendation:

- make state transitions linear and deterministic
- one action should update:
  - one role status
  - one or two board items
  - one artifact summary

No more.

#### Design system overreach

If time goes into custom cards, microinteractions, complex layout toggles, or responsive behavior, the core product may slip.

Recommendation:

- use a simple but intentional grid
- keep one strong visual hierarchy
- avoid complex motion/layout controls

## UI Complexity Risk

### The current plan risks overcrowding the workspace

Three top-level columns already create complexity:

- docs
- roles
- board + preview

Inside that, the plan adds:

- multiple role messages
- active document state
- board items
- preview state

If not disciplined, this becomes visually noisy and hard to scan.

### Specific UI risk

The right rail includes both:

- task board
- live preview

That can feel cramped.

Recommendation:

- stack them vertically with fixed sections
- make the board compact
- make preview the dominant lower section

### Another UI risk

If the left docs panel shows full document content by default, the layout will feel heavy.

Recommendation:

- show short doc cards
- select one doc to expand in-place
- keep content concise

## Time Risk

### Most time-expensive items

1. Real preview integration
2. Over-componentization
3. Rich role messaging
4. Board interactions
5. Layout polish beyond static grid

### Most likely time sink disguised as "small"

- setting up one more helper API route
- tweaking app shell discoverability
- trying to make role panels feel dynamic with too much local state
- adding persistence beyond one atom

## Architecture Risk

### Good call in plan

Avoiding DB work tonight is the correct choice.

### Remaining architecture risk

The plan still creates too much scaffolding for an MVP that may never need all those boundaries.

For tonight, the architecture should be:

- one setup state atom
- one workspace state atom
- one deterministic generator module
- one main setup page
- one main workspace page

Only extract smaller components where it clearly reduces rendering complexity.

### Another architecture risk

The current plan mentions:

- `mock-data.ts`
- `generators.ts`
- `demo-scenario.ts`

This is probably one file too many for tonight.

Recommendation:

- combine `mock-data.ts` and `demo-scenario.ts`
- keep:
  - `types.ts`
  - `demo-scenario.ts`
  - `generators.ts`

## Demo Risk

### Biggest demo danger

The product could look like:

- a form
- some generated text
- three role cards
- a placeholder preview

That is not enough unless the handoff logic is very explicit.

### What will make judges skeptical

- if all three roles say vaguely smart things but nothing changes structurally
- if the board does not visibly react to role actions
- if the docs feel like filler text
- if preview is empty and unexplained

### What will make the demo land

The PM should feel like they are driving a real delivery machine:

1. setup defines direction
2. docs appear as alignment artifacts
3. Designer turns vision into UX direction
4. Engineer turns UX into build plan
5. Reviewer turns build plan into release confidence
6. board moves along the path
7. preview proves implementation momentum

That story matters more than how many components exist.

## What Would Make The Product Feel Like "Just Multiple Chatbots"

These are the failure patterns to avoid:

- three panels with similar message UIs
- role outputs that are just paragraphs of generic advice
- no artifact ownership
- no visible handoff state
- no board updates after role actions
- no shared project context visible across roles

If the roles mostly "talk" but do not create or change structured artifacts, the product will feel like chatbot theater.

## What Must Exist So It Clearly Feels Like PM-Led Team Orchestration

These are the must-have product signals:

### 1. PM setup as source of truth

The initial project brief must visibly shape everything downstream.

Need:

- setup summary pinned at top of workspace
- same project framing reused across docs, roles, and tasks

### 2. Shared artifacts, not isolated chats

Roles should produce artifacts, not just messages.

Need:

- docs panel clearly tied to role outputs
- design handoff artifact
- engineering plan artifact
- review checklist artifact

### 3. Explicit handoff states

Need visible transitions like:

- Designer ready for handoff
- Engineer in progress
- Reviewer blocked on engineer

This is one of the clearest orchestration signals.

### 4. Board as system-of-record

The board must reflect orchestration state.

Need:

- active task changes after each role action
- ownership shifts by role
- completed work stays visible

### 5. Preview as proof, not decoration

The preview must feel connected to the Engineer role.

Need:

- engineer action associated with preview area
- preview labeled as implementation output
- if mock, clearly framed as the implementation target
- if real, even better

## Revised Priorities

## Priority 0: PM orchestration clarity

Must ship:

- setup flow
- workspace shell
- docs panel
- 3 role cards
- board that reacts to handoffs

This is the product.

## Priority 1: Artifact-driven roles

Must ship:

- each role produces one visible artifact
- artifacts update docs and board
- role statuses reflect progress

This is what keeps it from becoming chatbot UI.

## Priority 2: Preview presence

Must ship at least:

- a clearly designed preview panel

Should ideally ship:

- real engineer task launch to existing `/api/tasks`

But this is not more important than the orchestration story.

## Priority 3: Polish

Ship if time remains:

- better layout spacing
- stronger typography
- improved labels/copy

## Revised Build Recommendation

### Recommended reduced file count

Start with only these new files:

- `app/pm/page.tsx`
- `app/pm/workspace/page.tsx`
- `lib/pm/types.ts`
- `lib/pm/generators.ts`
- `lib/pm/demo-scenario.ts`
- `lib/atoms/pm-project.ts`
- `components/pm/project-setup-page.tsx`
- `components/pm/workspace-page.tsx`
- `components/pm/docs-panel.tsx`
- `components/pm/role-panel.tsx`
- `components/pm/task-board-preview-rail.tsx`

Everything else can wait.

### Recommended center-panel structure

Do this:

- one center column
- three stacked role panels
- each panel has:
  - title
  - status
  - artifact summary
  - one primary action

Do not do this:

- three equal message/chat panels

### Recommended document structure

Only four docs:

- Product Brief
- UX Plan
- Engineering Plan
- Review Checklist

### Recommended board structure

Only five tasks:

1. Define product direction
2. Finalize UX flow
3. Prepare engineering build plan
4. Build task manager MVP
5. Review readiness

### Recommended action model

Use exactly one primary action per role:

- Designer: `Generate UX Handoff`
- Engineer: `Create Build Plan`
- Reviewer: `Run Review`

Optional stretch:

- Engineer: `Launch Preview`

## Final MVP Recommendation

The strongest MVP for tonight is:

- a PM setup screen with demo-prefilled task manager inputs
- a 3-column workspace
- left docs panel with 4 generated artifacts
- center stacked role panels for Designer, Engineer, Reviewer
- right rail with compact vertical task board and preview area
- deterministic handoff actions that visibly update:
  - role status
  - docs
  - board
  - preview state

If time is tight, cut the real preview integration before cutting the orchestration UX.

If time is very tight, the minimum acceptable version is:

- setup
- workspace
- docs
- stacked roles
- board
- preview placeholder
- visible handoff progression

That version can still succeed, because it will read as a PM-led coordination product rather than a generic multi-chat interface.
