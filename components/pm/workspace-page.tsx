'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useAtom } from 'jotai'
import { X } from 'lucide-react'
import { SharedHeader } from '@/components/shared-header'
import { DocsPanel, type PMContextSection } from '@/components/pm/docs-panel'
import { RolePanel } from '@/components/pm/role-panel'
import { TaskBoardPreviewRail } from '@/components/pm/task-board-preview-rail'
import { PM_ROLE_ORDER } from '@/lib/pm/roles'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { pmProjectSetupAtom, pmWorkspaceAtom } from '@/lib/atoms/pm-project'
import { demoProjectSetup, normalizeProjectSetup } from '@/lib/pm/demo-scenario'
import { createWorkspaceState } from '@/lib/pm/generators'
import type { PMBoardStatus, PMChatMessage, PMRole } from '@/lib/pm/types'

interface WorkspacePageProps {
  initialStars?: number
}

type RoleChatState = {
  messages: PMChatMessage[]
  draft: string
  isLoading: boolean
}

function createInitialChats(): Record<PMRole, RoleChatState> {
  return {
    'frontend-engineer': { messages: [], draft: '', isLoading: false },
    'backend-engineer': { messages: [], draft: '', isLoading: false },
    'qa-engineer': { messages: [], draft: '', isLoading: false },
    'devops-engineer': { messages: [], draft: '', isLoading: false },
    reviewer: { messages: [], draft: '', isLoading: false },
  }
}

function getContextPayload(section: PMContextSection, workspace: NonNullable<ReturnType<typeof createWorkspaceState>>) {
  if (section === 'brief') {
    return {
      title: 'Brief',
      content: [
        `Project: ${workspace.setup.projectName}`,
        `Framework: ${workspace.setup.framework}`,
        `Package manager: ${workspace.setup.packageManager}`,
        `App type: ${workspace.setup.appType}`,
        '',
        'Vision',
        workspace.setup.vision,
        '',
        'Goals',
        workspace.setup.goals || 'Ship a crisp PM-led coding workspace demo.',
      ].join('\n'),
    }
  }

  if (section === 'scope') {
    return {
      title: 'Scope',
      content: ['In Scope', workspace.setup.scope, '', 'Constraints', workspace.setup.constraints].join('\n'),
    }
  }

  if (section === 'spec') {
    const frontend = workspace.documents.find((document) => document.id === 'ux')
    const backend = workspace.documents.find((document) => document.id === 'engineering')

    return {
      title: 'Spec',
      content: [frontend?.content, '', backend?.content].filter(Boolean).join('\n'),
    }
  }

  if (section === 'decisions') {
    const decisions = workspace.documents.find((document) => document.id === 'review')

    return {
      title: 'Decisions',
      content: decisions?.content || 'No decisions recorded.',
    }
  }

  return {
    title: 'Repos',
    content: [
      `Managed workspace: ${workspace.setup.workspacePath || workspace.setup.projectPath}`,
      '',
      'Repo Notes',
      '- Local PM Mode workspace created from the setup flow',
      '- README.md, tasks.json, and project-context.json are written on project creation',
      '- Git is initialized only when the managed workspace allows it',
    ].join('\n'),
  }
}

function getBoardStatusFromLane(lane: 'todo' | 'in-progress' | 'complete'): PMBoardStatus {
  if (lane === 'todo') {
    return 'ready'
  }

  if (lane === 'complete') {
    return 'done'
  }

  return 'working'
}

export function WorkspacePage({ initialStars = 1200 }: WorkspacePageProps) {
  const [projectSetup, setProjectSetup] = useAtom(pmProjectSetupAtom)
  const [workspace, setWorkspace] = useAtom(pmWorkspaceAtom)
  const [selectedSection, setSelectedSection] = useState<PMContextSection | null>(null)
  const [contextDraft, setContextDraft] = useState('')
  const [roleChats, setRoleChats] = useState<Record<PMRole, RoleChatState>>(() => createInitialChats())
  const messageCounterRef = useRef(0)

  useEffect(() => {
    const normalizedSetup = normalizeProjectSetup(projectSetup ?? demoProjectSetup)

    if (!projectSetup) {
      setProjectSetup(normalizedSetup)
    }

    if (!workspace || workspace.roles.length !== PM_ROLE_ORDER.length) {
      setWorkspace(createWorkspaceState(normalizedSetup))
    }
  }, [projectSetup, setProjectSetup, setWorkspace, workspace])

  const contextPayload = useMemo(() => {
    if (!workspace || !selectedSection) {
      return null
    }

    return getContextPayload(selectedSection, workspace)
  }, [selectedSection, workspace])

  if (!workspace) {
    return null
  }

  const sendRoleMessage = async (role: PMRole) => {
    const draft = roleChats[role].draft.trim()
    if (!draft) {
      return
    }

    messageCounterRef.current += 1

    const userMessage: PMChatMessage = {
      id: `${role}-user-${messageCounterRef.current}`,
      role: 'user',
      content: draft,
    }

    const nextMessages = [...roleChats[role].messages, userMessage]

    setRoleChats((current) => ({
      ...current,
      [role]: {
        ...current[role],
        draft: '',
        isLoading: true,
        messages: nextMessages,
      },
    }))

    try {
      const response = await fetch('/api/pm/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          role,
          messages: nextMessages,
          project: workspace.setup,
        }),
      })

      const data = await response.json()
      const content = response.ok && typeof data.message === 'string' ? data.message : 'The role could not respond.'

      messageCounterRef.current += 1

      const assistantMessage: PMChatMessage = {
        id: `${role}-assistant-${messageCounterRef.current}`,
        role: 'assistant',
        content,
      }

      setRoleChats((current) => ({
        ...current,
        [role]: {
          ...current[role],
          isLoading: false,
          messages: [...current[role].messages, assistantMessage],
        },
      }))
    } catch {
      messageCounterRef.current += 1

      const assistantMessage: PMChatMessage = {
        id: `${role}-assistant-${messageCounterRef.current}`,
        role: 'assistant',
        content: 'The role could not respond.',
      }

      setRoleChats((current) => ({
        ...current,
        [role]: {
          ...current[role],
          isLoading: false,
          messages: [...current[role].messages, assistantMessage],
        },
      }))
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
              <h1 className="truncate text-lg font-semibold">Project Workspace</h1>
              <Badge variant="secondary" className="hidden sm:inline-flex">
                PM Mode
              </Badge>
            </div>
          }
          extraActions={
            <Button asChild variant="outline" size="sm">
              <Link href="/pm">Edit Setup</Link>
            </Button>
          }
        />
      </div>

      <div className="min-h-0 flex-1 overflow-hidden p-3">
        <div className="grid h-full min-h-0 gap-3 overflow-hidden lg:grid-cols-[220px_minmax(0,1fr)_340px]">
          <aside className="min-h-0 overflow-hidden rounded-[20px] border border-border/70 bg-background shadow-sm">
            <DocsPanel
              selectedSection={selectedSection}
              onSelectSection={(section) => {
                const nextPayload = getContextPayload(section, workspace)
                setSelectedSection(section)
                setContextDraft(nextPayload.content)
              }}
            />
          </aside>

          <main className="min-h-0 overflow-hidden rounded-[24px] border border-primary/20 bg-background shadow-sm">
            <div className="flex h-full min-h-0 flex-col">
              <div className="border-b px-4 py-3">
                <div className="text-base font-semibold">Agents Workspace</div>
                <div className="text-xs text-muted-foreground">
                  Frontend, backend, QA, DevOps, and review work side by side here.
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-auto p-3">
                <div className="space-y-3">
                  {contextPayload ? (
                    <div className="rounded-[20px] border bg-background shadow-sm">
                      <div className="flex items-center justify-between border-b px-4 py-3">
                        <div>
                          <div className="text-base font-semibold">{contextPayload.title}</div>
                          <div className="text-xs text-muted-foreground">
                            Project context opened from the left navigator
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => setSelectedSection(null)}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="p-4">
                        <Textarea
                          value={contextDraft}
                          onChange={(event) => setContextDraft(event.target.value)}
                          className="min-h-[220px] resize-none border-0 bg-muted/20 text-sm leading-6 shadow-none focus-visible:ring-0"
                        />
                      </div>
                    </div>
                  ) : null}

                  {PM_ROLE_ORDER.map((roleKey) => {
                    const role = workspace.roles.find((item) => item.role === roleKey)
                    if (!role) {
                      return null
                    }

                    return (
                      <RolePanel
                        key={role.role}
                        role={role}
                        handoffs={workspace.handoffs.filter(
                          (handoff) => handoff.fromRole === role.role || handoff.toRole === role.role,
                        )}
                        isActive={workspace.activeRole === role.role}
                        onSelect={(selectedRole) =>
                          setWorkspace({
                            ...workspace,
                            activeRole: selectedRole,
                          })
                        }
                        messages={roleChats[role.role].messages}
                        draft={roleChats[role.role].draft}
                        isLoading={roleChats[role.role].isLoading}
                        onDraftChange={(value) =>
                          setRoleChats((current) => ({
                            ...current,
                            [role.role]: {
                              ...current[role.role],
                              draft: value,
                            },
                          }))
                        }
                        onSend={() => void sendRoleMessage(role.role)}
                      />
                    )
                  })}
                </div>
              </div>
            </div>
          </main>

          <aside className="min-h-0 overflow-hidden">
            <TaskBoardPreviewRail
              board={workspace.board}
              onMoveTask={(taskId, lane) =>
                setWorkspace({
                  ...workspace,
                  board: workspace.board.map((item) =>
                    item.id === taskId ? { ...item, status: getBoardStatusFromLane(lane) } : item,
                  ),
                })
              }
            />
          </aside>
        </div>
      </div>
    </div>
  )
}
