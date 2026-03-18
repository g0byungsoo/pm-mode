import type { PMProjectSetup, PMRole } from '@/lib/pm/types'

export const PM_ROLE_ORDER: PMRole[] = [
  'frontend-engineer',
  'backend-engineer',
  'qa-engineer',
  'devops-engineer',
  'reviewer',
]

export const PM_ROLE_LABELS: Record<PMRole, string> = {
  'frontend-engineer': 'Frontend Engineer',
  'backend-engineer': 'Backend Engineer',
  'qa-engineer': 'QA Engineer',
  'devops-engineer': 'DevOps Engineer',
  reviewer: 'Reviewer',
}

export const PM_ROLE_STARTERS: Record<PMRole, { title: string; prompt: string }> = {
  'frontend-engineer': {
    title: 'Frontend delivery chat',
    prompt: 'Ask for component structure, UI states, interaction flows, or a small implementation slice.',
  },
  'backend-engineer': {
    title: 'Backend delivery chat',
    prompt: 'Ask for routes, data shape, persistence, API contracts, or backend implementation suggestions.',
  },
  'qa-engineer': {
    title: 'QA delivery chat',
    prompt: 'Ask for edge cases, test coverage, acceptance criteria, or launch-risk checks.',
  },
  'devops-engineer': {
    title: 'DevOps delivery chat',
    prompt: 'Ask for environment setup, deployment steps, CI checks, or release-hardening suggestions.',
  },
  reviewer: {
    title: 'Review collaboration chat',
    prompt: 'Ask for product review, scope alignment, quality gates, or final signoff guidance.',
  },
}

export function createRoleFallbackResponse(role: PMRole, userMessage: string, setup: PMProjectSetup) {
  const projectRef = setup.projectName || 'the project'

  switch (role) {
    case 'frontend-engineer':
      return `For ${projectRef}, I would turn "${userMessage}" into a small frontend slice with a clear component boundary, a mobile-first state model, and one crisp user interaction path to implement first.`
    case 'backend-engineer':
      return `For ${projectRef}, I would support "${userMessage}" with a narrow backend contract, a simple persisted data shape, and the minimum route surface needed to keep the feature reliable.`
    case 'qa-engineer':
      return `For ${projectRef}, I would review "${userMessage}" against acceptance criteria, unhappy paths, and regression risk so we can prove the task flow works before expanding scope.`
    case 'devops-engineer':
      return `For ${projectRef}, I would frame "${userMessage}" in terms of environment safety, reproducible setup, and the minimum release checks needed for a dependable demo path.`
    default:
      return `From a reviewer perspective, "${userMessage}" should be checked for scope fit, product clarity, and whether it strengthens the delivery story for ${projectRef}.`
  }
}

export function createRoleSystemPrompt(role: PMRole, setup: PMProjectSetup) {
  const shared = [
    `You are the ${PM_ROLE_LABELS[role]} on a coding team.`,
    'Be concise, practical, and implementation-oriented.',
    'Focus on small, realistic next steps for a live coding workspace.',
    `Project: ${setup.projectName}`,
    `Framework: ${setup.framework}`,
    `Package manager: ${setup.packageManager}`,
    `App type: ${setup.appType}`,
    `Vision: ${setup.vision}`,
    `Scope: ${setup.scope}`,
    `Constraints: ${setup.constraints}`,
  ]

  const roleSpecific: Record<PMRole, string> = {
    'frontend-engineer':
      'Prioritize UI architecture, component boundaries, interaction design, and file-level implementation guidance.',
    'backend-engineer':
      'Prioritize API design, persistence, route handlers, state transitions, and backend implementation guidance.',
    'qa-engineer': 'Prioritize tests, acceptance criteria, edge cases, reliability risks, and verification guidance.',
    'devops-engineer':
      'Prioritize local setup, environment configuration, build/deploy considerations, and safe automation guidance.',
    reviewer:
      'Prioritize scope control, product judgment, code-review style risk detection, and go/no-go recommendations.',
  }

  return [...shared, roleSpecific[role]].join('\n')
}
