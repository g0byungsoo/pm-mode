'use client'

import { useMemo, useState } from 'react'
import { useSetAtom } from 'jotai'
import { useRouter } from 'next/navigation'
import { ArrowRight, FolderCog, GitBranch, Layers3, Package, Sparkles, Wrench } from 'lucide-react'
import { SharedHeader } from '@/components/shared-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { pmProjectSetupAtom, pmWorkspaceAtom } from '@/lib/atoms/pm-project'
import { demoProjectSetup, normalizeProjectSetup } from '@/lib/pm/demo-scenario'
import { PM_ROLE_LABELS, PM_ROLE_ORDER } from '@/lib/pm/roles'
import type { PMProjectSetup, PMWorkspaceState } from '@/lib/pm/types'

interface ProjectSetupPageProps {
  initialStars?: number
}

type CreateProjectResponse = {
  setup: PMProjectSetup
  workspace: PMWorkspaceState
  projectPath: string
  gitInitialized: boolean
}

const frameworks = ['Next.js', 'React + Vite', 'Node + Express']
const packageManagers = ['pnpm', 'npm', 'yarn']
const appTypes: Array<{ value: PMProjectSetup['appType']; label: string }> = [
  { value: 'frontend-only', label: 'Frontend only' },
  { value: 'api-only', label: 'Backend only' },
  { value: 'full-stack', label: 'Full stack' },
]

export function ProjectSetupPage({ initialStars = 1200 }: ProjectSetupPageProps) {
  const router = useRouter()
  const setProjectSetup = useSetAtom(pmProjectSetupAtom)
  const setWorkspace = useSetAtom(pmWorkspaceAtom)
  const [form, setForm] = useState<PMProjectSetup>(normalizeProjectSetup(demoProjectSetup))
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState('')

  const projectSummary = useMemo(() => {
    return [form.projectName, form.framework, form.packageManager, form.appType].filter(Boolean).length
  }, [form.appType, form.framework, form.packageManager, form.projectName])

  const updateField = <K extends keyof PMProjectSetup>(field: K, value: PMProjectSetup[K]) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const createProject = async () => {
    setIsCreating(true)
    setError('')

    try {
      const response = await fetch('/api/pm/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      })

      if (!response.ok) {
        throw new Error('Failed to create project')
      }

      const data: CreateProjectResponse = await response.json()

      setProjectSetup(data.setup)
      setWorkspace(data.workspace)
      router.push('/pm/workspace')
    } catch {
      setError('Project creation failed. Check the form values and try again.')
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-background">
      <div className="border-b px-3 py-2">
        <SharedHeader
          initialStars={initialStars}
          hideStars={true}
          hideDeployButton={true}
          hideUser={true}
          hideMenu={true}
          leftActions={
            <div className="flex min-w-0 items-center gap-2">
              <h1 className="truncate text-lg font-semibold">PM Mode</h1>
              <Badge variant="secondary" className="hidden sm:inline-flex">
                Create Project
              </Badge>
            </div>
          }
        />
      </div>

      <div className="min-h-0 flex-1 overflow-auto px-3 py-4 md:px-5 md:py-5">
        <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <Card className="overflow-hidden border-border/70 bg-gradient-to-br from-background via-background to-primary/5 shadow-sm">
            <CardHeader className="space-y-4 border-b bg-gradient-to-br from-primary/12 via-background to-background p-5 md:p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-primary/10 text-primary shadow-inner ring-1 ring-primary/10">
                  <FolderCog className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-4xl tracking-tight md:text-5xl">PM Mode</CardTitle>
                  <CardDescription className="mt-2 text-lg font-medium text-foreground">
                    Manage AI teammates, not prompts
                  </CardDescription>
                </div>
              </div>
              <div className="max-w-3xl text-[15px] leading-7 text-muted-foreground">
                Create a real coding workspace, load five specialist agents into the middle column, and keep delivery
                moving from context to execution.
              </div>
            </CardHeader>

            <CardContent className="space-y-5 p-5 md:p-6">
              <div className="rounded-[24px] border bg-background/90 p-4 shadow-sm">
                <div className="mb-4">
                  <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">New project</div>
                  <div className="mt-1 text-lg font-semibold">Create a coding workspace</div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="projectName">Project name</Label>
                    <Input
                      id="projectName"
                      value={form.projectName}
                      onChange={(event) => updateField('projectName', event.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="projectPath">Repo path or local project name</Label>
                    <Input
                      id="projectPath"
                      value={form.projectPath}
                      onChange={(event) => updateField('projectPath', event.target.value)}
                    />
                  </div>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Framework</Label>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {frameworks.map((framework) => (
                        <button
                          key={framework}
                          type="button"
                          onClick={() => updateField('framework', framework)}
                          className={`rounded-2xl border px-3 py-3 text-sm font-medium transition-colors ${
                            form.framework === framework
                              ? 'border-primary bg-primary/8 text-foreground'
                              : 'bg-muted/20 text-muted-foreground hover:border-border/70 hover:bg-muted/40'
                          }`}
                        >
                          {framework}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Package manager</Label>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {packageManagers.map((packageManager) => (
                        <button
                          key={packageManager}
                          type="button"
                          onClick={() => updateField('packageManager', packageManager)}
                          className={`rounded-2xl border px-3 py-3 text-sm font-medium transition-colors ${
                            form.packageManager === packageManager
                              ? 'border-primary bg-primary/8 text-foreground'
                              : 'bg-muted/20 text-muted-foreground hover:border-border/70 hover:bg-muted/40'
                          }`}
                        >
                          {packageManager}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <Label>Frontend/backend selection</Label>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {appTypes.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => updateField('appType', option.value)}
                        className={`rounded-2xl border px-3 py-3 text-sm font-medium transition-colors ${
                          form.appType === option.value
                            ? 'border-primary bg-primary/8 text-foreground'
                            : 'bg-muted/20 text-muted-foreground hover:border-border/70 hover:bg-muted/40'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-3 rounded-2xl border bg-muted/15 px-4 py-3">
                  <input
                    id="initializeGit"
                    type="checkbox"
                    checked={form.initializeGit}
                    onChange={(event) => updateField('initializeGit', event.target.checked)}
                    className="h-4 w-4 rounded border-border"
                  />
                  <Label htmlFor="initializeGit" className="text-sm">
                    Initialize git in the managed local project folder when it is safe to do so
                  </Label>
                </div>
              </div>

              <div className="rounded-[24px] border bg-background/90 p-4 shadow-sm">
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="vision">Vision</Label>
                    <Textarea
                      id="vision"
                      rows={4}
                      value={form.vision}
                      onChange={(event) => updateField('vision', event.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="goals">Goals</Label>
                    <Textarea
                      id="goals"
                      rows={3}
                      value={form.goals || ''}
                      onChange={(event) => updateField('goals', event.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="scope">Scope</Label>
                    <Textarea
                      id="scope"
                      rows={4}
                      value={form.scope}
                      onChange={(event) => updateField('scope', event.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="constraints">Constraints</Label>
                    <Textarea
                      id="constraints"
                      rows={4}
                      value={form.constraints}
                      onChange={(event) => updateField('constraints', event.target.value)}
                    />
                  </div>
                </div>
              </div>

              {error ? (
                <div className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                  {error}
                </div>
              ) : null}

              <div className="flex flex-col gap-3 rounded-[24px] border bg-primary/5 p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="text-sm font-semibold">Create the project workspace</div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    {projectSummary > 0
                      ? 'The backend will create a real managed workspace with project files and initial tasks.'
                      : 'Fill in the project fields to create a real coding workspace.'}
                  </div>
                </div>
                <Button
                  onClick={createProject}
                  size="lg"
                  className="h-12 min-w-60 px-6 text-base shadow-sm"
                  disabled={isCreating}
                >
                  {isCreating ? 'Creating Project...' : 'Create Project'}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="border-border/70 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wrench className="h-5 w-5 text-primary" />
                  Five-role coding team
                </CardTitle>
                <CardDescription>The center workspace is now organized around specialist coding roles.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                {PM_ROLE_ORDER.map((role) => (
                  <div key={role} className="rounded-2xl border bg-background/80 p-3 shadow-sm">
                    <div className="text-sm font-medium">{PM_ROLE_LABELS[role]}</div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="border-border/70 bg-gradient-to-br from-primary/5 via-background to-background shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Layers3 className="h-5 w-5 text-primary" />
                  What gets created
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <div className="rounded-xl border bg-background/80 p-3">
                  <div className="flex items-center gap-2 font-medium text-foreground">
                    <Package className="h-4 w-4 text-primary" />
                    Project files
                  </div>
                  <div className="mt-2 leading-6">
                    README.md, tasks.json, and project-context.json are written to a real local project folder.
                  </div>
                </div>
                <div className="rounded-xl border bg-background/80 p-3">
                  <div className="flex items-center gap-2 font-medium text-foreground">
                    <GitBranch className="h-4 w-4 text-primary" />
                    Managed git setup
                  </div>
                  <div className="mt-2 leading-6">
                    If you keep git enabled, the backend will initialize a repository in that managed workspace when
                    possible.
                  </div>
                </div>
                <div className="rounded-xl border bg-background/80 p-3">
                  <div className="flex items-center gap-2 font-medium text-foreground">
                    <Sparkles className="h-4 w-4 text-primary" />
                    Shared agent workspace
                  </div>
                  <div className="mt-2 leading-6">
                    The middle column opens five live role chats connected to one shared backend API route.
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
