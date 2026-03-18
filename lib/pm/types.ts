export type PMRole = 'frontend-engineer' | 'backend-engineer' | 'qa-engineer' | 'devops-engineer' | 'reviewer'

export type PMRoleStatus = 'ready' | 'working' | 'handoff' | 'done' | 'blocked' | 'idle'

export type PMBoardStatus = 'ready' | 'working' | 'handoff' | 'done'

export type PMDocumentType = 'brief' | 'ux' | 'engineering' | 'review'

export type PMDocumentStatus = 'ready' | 'updated' | 'locked'

export type PMPreviewMode = 'placeholder' | 'launching' | 'live'

export type PMHandoffStatus = 'shared' | 'needs_action' | 'ready'

export type PMExecutionStatus = 'running' | 'complete'

export interface PMProjectSetup {
  projectName: string
  vision: string
  scope: string
  constraints: string
  goals?: string
  framework: string
  packageManager: string
  appType: 'frontend-only' | 'api-only' | 'full-stack'
  projectPath: string
  initializeGit: boolean
  workspacePath?: string
}

export interface PMDocument {
  id: string
  type: PMDocumentType
  title: string
  summary: string
  content: string
  status: PMDocumentStatus
  ownerRole: PMRole
}

export interface PMRoleCardState {
  role: PMRole
  status: PMRoleStatus
  responsibility: string
  currentFocus: string
  outputTitle: string
  outputSummary: string
  handoffTo?: PMRole
}

export interface PMBoardItem {
  id: string
  title: string
  description: string
  ownerRole: PMRole
  assignee: string
  status: PMBoardStatus
}

export interface PMHandoffMessage {
  id: string
  fromRole: PMRole
  toRole: PMRole
  title: string
  summary: string
  status: PMHandoffStatus
  timestampLabel: string
}

export interface PMActivityItem {
  id: string
  role: PMRole
  title: string
  summary: string
  timestampLabel: string
}

export interface PMChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
}

export interface PMExecutionState {
  status: PMExecutionStatus
  currentStep: number
  totalSteps: number
  headline: string
  detail: string
}

export interface PMPreviewState {
  mode: PMPreviewMode
  taskId?: string
  sandboxUrl?: string
  label: string
  summary: string
  device: string
  lastUpdated: string
}

export interface PMWorkspaceState {
  setup: PMProjectSetup
  documents: PMDocument[]
  roles: PMRoleCardState[]
  board: PMBoardItem[]
  handoffs: PMHandoffMessage[]
  activity: PMActivityItem[]
  execution: PMExecutionState
  preview: PMPreviewState
  activeDocumentId: string
  activeRole: PMRole
}
