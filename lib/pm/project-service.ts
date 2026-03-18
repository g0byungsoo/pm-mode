import 'server-only'

import path from 'node:path'
import { promisify } from 'node:util'
import { execFile } from 'node:child_process'
import { mkdir, stat, writeFile } from 'node:fs/promises'
import { createWorkspaceState } from '@/lib/pm/generators'
import { PM_ROLE_ORDER } from '@/lib/pm/roles'
import type { PMProjectSetup } from '@/lib/pm/types'

const execFileAsync = promisify(execFile)
const PM_WORKSPACES_ROOT = path.join(process.cwd(), '.pm-workspaces')

function sanitizePathSegment(segment: string) {
  const cleaned = segment
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

  return cleaned || 'project'
}

function resolveManagedProjectPath(projectPath: string, projectName: string) {
  const base = projectPath.trim() || projectName
  const safeSegments = base
    .split(/[\\/]+/)
    .filter(Boolean)
    .map((segment) => sanitizePathSegment(segment))

  const relativePath = safeSegments.length > 0 ? safeSegments.join(path.sep) : sanitizePathSegment(projectName)
  const absolutePath = path.resolve(PM_WORKSPACES_ROOT, relativePath)
  const rootWithSeparator = `${PM_WORKSPACES_ROOT}${path.sep}`

  if (absolutePath !== PM_WORKSPACES_ROOT && !absolutePath.startsWith(rootWithSeparator)) {
    throw new Error('Invalid project path')
  }

  return {
    relativePath: path.join('.pm-workspaces', relativePath).replaceAll('\\', '/'),
    absolutePath,
  }
}

function createReadme(setup: PMProjectSetup) {
  return [
    `# ${setup.projectName}`,
    '',
    '## Project Setup',
    `- Framework: ${setup.framework}`,
    `- Package manager: ${setup.packageManager}`,
    `- App type: ${setup.appType}`,
    `- Workspace path: ${setup.workspacePath || 'pending'}`,
    '',
    '## Vision',
    setup.vision,
    '',
    '## Goals',
    setup.goals || 'Ship a focused PM-led coding workspace demo.',
    '',
    '## Scope',
    setup.scope,
    '',
    '## Constraints',
    setup.constraints,
    '',
  ].join('\n')
}

async function maybeInitializeGit(projectDir: string) {
  try {
    const gitDir = path.join(projectDir, '.git')
    await stat(gitDir)
    return true
  } catch {
    try {
      await execFileAsync('git', ['init'], { cwd: projectDir })
      return true
    } catch {
      return false
    }
  }
}

export async function createPMProjectWorkspace(setup: PMProjectSetup) {
  await mkdir(PM_WORKSPACES_ROOT, { recursive: true })

  const { absolutePath, relativePath } = resolveManagedProjectPath(setup.projectPath, setup.projectName)
  await mkdir(absolutePath, { recursive: true })

  const nextSetup: PMProjectSetup = {
    ...setup,
    workspacePath: relativePath,
  }

  const workspace = createWorkspaceState(nextSetup)

  await writeFile(path.join(absolutePath, 'README.md'), createReadme(nextSetup), 'utf8')
  await writeFile(
    path.join(absolutePath, 'tasks.json'),
    `${JSON.stringify(
      workspace.board.map((task) => ({
        id: task.id,
        title: task.title,
        assignee: task.assignee,
        status: task.status,
      })),
      null,
      2,
    )}\n`,
    'utf8',
  )
  await writeFile(
    path.join(absolutePath, 'project-context.json'),
    `${JSON.stringify(
      {
        ...nextSetup,
        roles: PM_ROLE_ORDER,
        createdAt: new Date().toISOString(),
      },
      null,
      2,
    )}\n`,
    'utf8',
  )

  const gitInitialized = nextSetup.initializeGit ? await maybeInitializeGit(absolutePath) : false

  return {
    setup: nextSetup,
    workspace,
    absolutePath,
    gitInitialized,
  }
}
