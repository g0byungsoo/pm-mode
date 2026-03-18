import { NextResponse } from 'next/server'
import { z } from 'zod'
import { normalizeProjectSetup } from '@/lib/pm/demo-scenario'
import { createPMProjectWorkspace } from '@/lib/pm/project-service'

const projectSchema = z.object({
  projectName: z.string().min(1),
  vision: z.string().min(1),
  scope: z.string().min(1),
  constraints: z.string().min(1),
  goals: z.string().optional(),
  framework: z.string().min(1),
  packageManager: z.string().min(1),
  appType: z.enum(['frontend-only', 'api-only', 'full-stack']),
  projectPath: z.string().min(1),
  initializeGit: z.boolean().optional(),
})

export async function POST(request: Request) {
  try {
    const json = await request.json()
    const parsed = projectSchema.parse(json)
    const setup = normalizeProjectSetup(parsed)
    const created = await createPMProjectWorkspace(setup)

    return NextResponse.json({
      setup: created.setup,
      workspace: created.workspace,
      projectPath: created.absolutePath,
      gitInitialized: created.gitInitialized,
    })
  } catch {
    return NextResponse.json({ error: 'Failed to create project workspace.' }, { status: 400 })
  }
}
