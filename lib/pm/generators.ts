import { PM_ROLE_LABELS } from '@/lib/pm/roles'
import type {
  PMActivityItem,
  PMBoardItem,
  PMDocument,
  PMExecutionState,
  PMHandoffMessage,
  PMProjectSetup,
  PMRoleCardState,
  PMWorkspaceState,
} from '@/lib/pm/types'

export function createWorkspaceState(setup: PMProjectSetup): PMWorkspaceState {
  const documents: PMDocument[] = [
    {
      id: 'brief',
      type: 'brief',
      title: 'Product Brief',
      summary: 'Working PM brief for the PM Mode operating workspace.',
      status: 'ready',
      ownerRole: 'reviewer',
      content: [
        `Project: ${setup.projectName}`,
        `Framework: ${setup.framework}`,
        `Package manager: ${setup.packageManager}`,
        `App type: ${setup.appType}`,
        '',
        'Vision',
        setup.vision,
        '',
        'Goals',
        setup.goals || 'Ship a clear PM-led coding workspace demo.',
      ].join('\n'),
    },
    {
      id: 'ux',
      type: 'ux',
      title: 'Frontend Spec',
      summary: 'UI spec for the three-column PM workspace and role-based chat collaboration.',
      status: 'updated',
      ownerRole: 'frontend-engineer',
      content: [
        'Frontend scope',
        '- Left Project Context navigator with editable detail overlay',
        '- Center Agents Workspace with role-specific chat panels',
        '- Right Task Manager with explicit delivery states',
        '- Clear PM framing and presentation-ready workspace hierarchy',
      ].join('\n'),
    },
    {
      id: 'engineering',
      type: 'engineering',
      title: 'Backend Spec',
      summary: 'Backend plan for project creation, specialist role chat, and task state updates.',
      status: 'ready',
      ownerRole: 'backend-engineer',
      content: [
        'Backend scope',
        '- Create and persist managed local project workspaces',
        '- Shared role-chat API for all specialist agents',
        '- Local project context and task metadata files',
        '- Safe task status transitions in the delivery rail',
      ].join('\n'),
    },
    {
      id: 'review',
      type: 'review',
      title: 'Decision Log',
      summary: 'Scope locks, review priorities, and release notes for the PM Mode demo.',
      status: 'locked',
      ownerRole: 'qa-engineer',
      content: [
        'Locked decisions',
        '- Keep the MVP focused on project context, specialist chats, and delivery tracking',
        '- Prefer real local workspace creation over simulated project records',
        '- Keep the product feeling like a PM operating system instead of a generic chatbot',
      ].join('\n'),
    },
  ]

  const roles: PMRoleCardState[] = [
    {
      role: 'frontend-engineer',
      status: 'working',
      responsibility: 'Own the visible UI, interaction states, and user-facing implementation path.',
      currentFocus: 'Refining the Project Context rail, role chat surfaces, and task manager clarity.',
      outputTitle: 'Workspace interface plan',
      outputSummary: 'The interface structure is ready for iterative implementation guidance.',
      handoffTo: 'backend-engineer',
    },
    {
      role: 'backend-engineer',
      status: 'ready',
      responsibility: 'Own data flow, API contracts, and minimal persistence for task operations.',
      currentFocus: 'Preparing project creation, shared chat, and task-update contracts for the workspace.',
      outputTitle: 'Workspace backend contract',
      outputSummary: 'Project creation and role-chat APIs are ready for execution guidance.',
      handoffTo: 'qa-engineer',
    },
    {
      role: 'qa-engineer',
      status: 'idle',
      responsibility: 'Own acceptance criteria, edge cases, and regression confidence.',
      currentFocus: 'Standing by to validate panel clarity, task state changes, and role-chat reliability.',
      outputTitle: 'QA validation checklist',
      outputSummary: 'Verification criteria are ready once workspace flows are exercised.',
      handoffTo: 'devops-engineer',
    },
    {
      role: 'devops-engineer',
      status: 'idle',
      responsibility: 'Own local setup, environment consistency, and release-safe delivery steps.',
      currentFocus: 'Ready to advise on managed workspace setup, git initialization, and demo delivery safety.',
      outputTitle: 'Environment readiness notes',
      outputSummary: 'Local setup and delivery guidance is ready when needed.',
      handoffTo: 'reviewer',
    },
    {
      role: 'reviewer',
      status: 'idle',
      responsibility: 'Own final review, scope control, and demo-readiness judgment.',
      currentFocus: 'Ready to review PM framing, workflow credibility, and overall delivery risk.',
      outputTitle: 'PM product review lane',
      outputSummary: 'The product is ready for review once implementation suggestions are in place.',
    },
  ]

  const board: PMBoardItem[] = [
    {
      id: 'workspace-bootstrap',
      title: 'Create project workspace',
      description: 'Create README.md, tasks.json, and project-context.json for the PM Mode workspace.',
      ownerRole: 'devops-engineer',
      assignee: PM_ROLE_LABELS['devops-engineer'],
      status: 'done',
    },
    {
      id: 'context-rail',
      title: 'Implement Project Context rail',
      description: 'Make brief, scope, spec, decisions, and repo context easy to navigate and edit.',
      ownerRole: 'frontend-engineer',
      assignee: PM_ROLE_LABELS['frontend-engineer'],
      status: 'working',
    },
    {
      id: 'role-chat-api',
      title: 'Define shared role-chat API',
      description: 'Support specialist agent conversations through one coding-focused backend route.',
      ownerRole: 'backend-engineer',
      assignee: PM_ROLE_LABELS['backend-engineer'],
      status: 'ready',
    },
    {
      id: 'workspace-acceptance',
      title: 'Validate workspace interactions',
      description: 'Verify context editing, role chats, and task movement across delivery states.',
      ownerRole: 'qa-engineer',
      assignee: PM_ROLE_LABELS['qa-engineer'],
      status: 'ready',
    },
    {
      id: 'release-readiness',
      title: 'Prepare demo environment notes',
      description: 'Capture local setup, git behavior, and safe run instructions for the PM Mode demo.',
      ownerRole: 'devops-engineer',
      assignee: PM_ROLE_LABELS['devops-engineer'],
      status: 'ready',
    },
    {
      id: 'final-review',
      title: 'Approve PM Mode demo scope',
      description: 'Confirm the delivered workspace matches the PM brief and tells a clear product story.',
      ownerRole: 'reviewer',
      assignee: PM_ROLE_LABELS.reviewer,
      status: 'ready',
    },
  ]

  const handoffs: PMHandoffMessage[] = [
    {
      id: 'frontend-to-backend',
      fromRole: 'frontend-engineer',
      toRole: 'backend-engineer',
      title: 'Workspace contract handoff',
      summary: 'Frontend is aligning panel behaviors and agent chat needs with backend workspace APIs.',
      status: 'shared',
      timestampLabel: 'Open',
    },
    {
      id: 'backend-to-qa',
      fromRole: 'backend-engineer',
      toRole: 'qa-engineer',
      title: 'Workspace verification handoff',
      summary: 'Backend is readying project-creation and role-chat behavior for verification.',
      status: 'ready',
      timestampLabel: 'Queued',
    },
    {
      id: 'qa-to-devops',
      fromRole: 'qa-engineer',
      toRole: 'devops-engineer',
      title: 'Release signal',
      summary: 'QA will hand off confidence in the PM workspace flow to DevOps for setup and delivery checks.',
      status: 'ready',
      timestampLabel: 'Queued',
    },
  ]

  const activity: PMActivityItem[] = [
    {
      id: 'workspace-open',
      role: 'reviewer',
      title: 'Workspace ready',
      summary: 'The PM Mode workspace is ready for manual role-by-role collaboration.',
      timestampLabel: 'Now',
    },
  ]

  const execution: PMExecutionState = {
    status: 'complete',
    currentStep: 0,
    totalSteps: 0,
    headline: 'Manual coding workspace',
    detail: 'Use the project context rail, chat with a specialist role, and move delivery tasks directly.',
  }

  return {
    setup,
    documents,
    roles,
    board,
    handoffs,
    activity,
    execution,
    preview: {
      mode: 'placeholder',
      label: 'Preview removed',
      summary: 'Task management is the primary delivery surface.',
      device: 'Workspace',
      lastUpdated: 'Manual mode',
    },
    activeDocumentId: 'brief',
    activeRole: 'frontend-engineer',
  }
}

export function restartWorkspaceExecution(workspace: PMWorkspaceState): PMWorkspaceState {
  return createWorkspaceState(workspace.setup)
}

export function advanceWorkspaceExecution(workspace: PMWorkspaceState): PMWorkspaceState {
  return workspace
}
