import type { PMProjectSetup } from '@/lib/pm/types'

export const demoProjectSetup: PMProjectSetup = {
  projectName: 'PM Mode',
  vision:
    'PM Mode is a structured vibe-coding workspace for builders who want to manage software projects like product managers instead of improvising through one generic AI chat. The product brings together project context, specialist AI collaborators, and execution tracking in a single interface. The goal is to help a user start a new coding project with stronger process from the beginning: define the product clearly, keep important context organized, work through specialized engineering roles, and manage delivery through tasks. PM Mode should feel like a real operating workspace for shipping software with AI teammates, not just another chatbot wrapper.',
  scope:
    'For the hackathon MVP, PM Mode should focus on a clear three-column workspace. The left side should act as Project Context, where the user can access the brief, scope, spec, decisions, and repo-related information. The center should act as the main Agents Workspace, where specialist role panels such as Frontend Engineer, Backend Engineer, QA Engineer, DevOps Engineer, and Reviewer can be expanded into chat-based collaboration areas. The right side should act as Task Management, using a vertically organized kanban-style board with Todo, In Progress, and Complete states. The MVP should support creating a new project, viewing and editing context, chatting with specialist roles, and moving work through tasks in a way that feels like a real product workflow.',
  constraints:
    'This version should remain intentionally lightweight and demo-safe. The UI should be clean, readable, and structured enough to communicate the product clearly within a short demo. The implementation should avoid heavy autonomous orchestration and instead emphasize clarity of workflow, role specialization, and believable project setup. The product should feel functional on a new empty project, with sensible starter context and interactive role chats, while keeping technical scope narrow enough for a hackathon build. The experience should prioritize trust, structure, and usability over complexity.',
  goals:
    'Create a credible PM-led coding workspace demo where project context, specialist AI collaborators, and task execution stay visible and aligned from project setup through delivery.',
  framework: 'Next.js',
  packageManager: 'pnpm',
  appType: 'full-stack',
  projectPath: 'pm-mode',
  initializeGit: true,
  workspacePath: '.pm-workspaces/pm-mode',
}

export function normalizeProjectSetup(input: Partial<PMProjectSetup> | null | undefined): PMProjectSetup {
  return {
    ...demoProjectSetup,
    ...input,
    goals: input?.goals ?? demoProjectSetup.goals,
    workspacePath: input?.workspacePath ?? demoProjectSetup.workspacePath,
    initializeGit: input?.initializeGit ?? demoProjectSetup.initializeGit,
  }
}
