'use client'

import { ArrowRight, Bug, CheckCircle2, ChevronDown, Cloud, Monitor, Server } from 'lucide-react'
import { RoleChatWorkspace } from '@/components/pm/role-chat-workspace'
import { PM_ROLE_LABELS } from '@/lib/pm/roles'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { PMChatMessage, PMHandoffMessage, PMRole, PMRoleCardState } from '@/lib/pm/types'

interface RolePanelProps {
  role: PMRoleCardState
  handoffs: PMHandoffMessage[]
  isActive: boolean
  onSelect: (role: PMRole) => void
  messages: PMChatMessage[]
  draft: string
  isLoading: boolean
  onDraftChange: (value: string) => void
  onSend: () => void
}

const roleCopy: Record<
  PMRole,
  {
    icon: React.ComponentType<{ className?: string }>
    title: string
    shellClassName: string
    accentClassName: string
  }
> = {
  'frontend-engineer': {
    icon: Monitor,
    title: PM_ROLE_LABELS['frontend-engineer'],
    shellClassName: 'border-sky-200/70 bg-sky-50/50 dark:border-sky-900/40 dark:bg-sky-950/10',
    accentClassName: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
  },
  'backend-engineer': {
    icon: Server,
    title: PM_ROLE_LABELS['backend-engineer'],
    shellClassName: 'border-amber-200/70 bg-amber-50/50 dark:border-amber-900/40 dark:bg-amber-950/10',
    accentClassName: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
  },
  'qa-engineer': {
    icon: Bug,
    title: PM_ROLE_LABELS['qa-engineer'],
    shellClassName: 'border-violet-200/70 bg-violet-50/50 dark:border-violet-900/40 dark:bg-violet-950/10',
    accentClassName: 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
  },
  'devops-engineer': {
    icon: Cloud,
    title: PM_ROLE_LABELS['devops-engineer'],
    shellClassName: 'border-cyan-200/70 bg-cyan-50/50 dark:border-cyan-900/40 dark:bg-cyan-950/10',
    accentClassName: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300',
  },
  reviewer: {
    icon: CheckCircle2,
    title: PM_ROLE_LABELS.reviewer,
    shellClassName: 'border-emerald-200/70 bg-emerald-50/50 dark:border-emerald-900/40 dark:bg-emerald-950/10',
    accentClassName: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  },
}

function getStatusBadgeClass(status: PMRoleCardState['status']) {
  switch (status) {
    case 'working':
    case 'handoff':
      return 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900/40 dark:bg-sky-950/20 dark:text-sky-300'
    case 'done':
      return 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-950/20 dark:text-emerald-300'
    case 'blocked':
      return 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/40 dark:bg-rose-950/20 dark:text-rose-300'
    default:
      return 'border-muted bg-muted/40 text-muted-foreground'
  }
}

function getStatusLabel(status: PMRoleCardState['status']) {
  switch (status) {
    case 'working':
    case 'handoff':
      return 'running'
    case 'done':
      return 'complete'
    case 'blocked':
    case 'idle':
      return 'idle'
    default:
      return 'ready'
  }
}

export function RolePanel({
  role,
  handoffs,
  isActive,
  onSelect,
  messages,
  draft,
  isLoading,
  onDraftChange,
  onSend,
}: RolePanelProps) {
  const config = roleCopy[role.role]
  const Icon = config.icon
  const latestHandoff = handoffs[0]
  const statusLabel = getStatusLabel(role.status)

  return (
    <Card
      className={`overflow-hidden border shadow-sm transition-all ${
        isActive ? `${config.shellClassName} ring-1 ring-primary/20` : 'border-border/70 bg-background/95'
      }`}
    >
      <CardHeader className="space-y-0 bg-background/70 p-0">
        <button
          type="button"
          aria-expanded={isActive}
          className="w-full text-left transition-colors hover:bg-muted/20"
          onClick={() => onSelect(role.role)}
        >
          <div className="flex items-center gap-3 px-4 py-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${config.accentClassName}`}>
              <Icon className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 flex-col gap-1">
                <div className="flex min-w-0 items-center gap-3">
                  <CardTitle className="shrink-0 text-base tracking-tight">{config.title}</CardTitle>
                  <Badge className={`border uppercase shadow-none ${getStatusBadgeClass(role.status)}`}>
                    {statusLabel}
                  </Badge>
                </div>
                <div className="line-clamp-1 text-sm text-muted-foreground">{role.currentFocus}</div>
              </div>
            </div>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-background/80">
              <ChevronDown
                className={`h-4 w-4 text-muted-foreground transition-transform ${isActive ? 'rotate-180' : ''}`}
              />
            </div>
          </div>
          {!isActive && (
            <div className="border-t bg-background/40 px-4 py-2">
              <div className="flex items-center justify-between gap-3 text-xs uppercase tracking-[0.16em] text-muted-foreground">
                <span className="truncate">{role.outputTitle}</span>
                <span>Expand workspace</span>
              </div>
            </div>
          )}
        </button>
      </CardHeader>

      {isActive && (
        <CardContent className="p-0">
          <div className="flex items-center justify-between gap-3 border-t bg-muted/20 px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
            <span className="truncate">{role.outputTitle}</span>
            {latestHandoff ? (
              <span className="truncate">
                {PM_ROLE_LABELS[latestHandoff.fromRole]}
                {' -> '}
                {PM_ROLE_LABELS[latestHandoff.toRole]}
              </span>
            ) : role.handoffTo ? (
              <span className="inline-flex items-center gap-1">
                Next
                <ArrowRight className="h-3 w-3" />
                {PM_ROLE_LABELS[role.handoffTo]}
              </span>
            ) : (
              <span>Open</span>
            )}
          </div>

          <RoleChatWorkspace
            role={role.role}
            messages={messages}
            draft={draft}
            isLoading={isLoading}
            onDraftChange={onDraftChange}
            onSend={onSend}
          />
        </CardContent>
      )}
    </Card>
  )
}
