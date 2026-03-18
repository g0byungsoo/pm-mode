'use client'

import { useState } from 'react'
import { CheckSquare, GripVertical } from 'lucide-react'
import { PM_ROLE_LABELS } from '@/lib/pm/roles'
import { Badge } from '@/components/ui/badge'
import type { PMBoardItem } from '@/lib/pm/types'

interface TaskBoardPreviewRailProps {
  board: PMBoardItem[]
  onMoveTask: (taskId: string, lane: 'todo' | 'in-progress' | 'complete') => void
}

type TaskLane = 'todo' | 'in-progress' | 'complete'

function getBoardStatusLabel(status: PMBoardItem['status']) {
  switch (status) {
    case 'done':
      return 'Complete'
    case 'working':
    case 'handoff':
      return 'In Progress'
    default:
      return 'Todo'
  }
}

function getLaneBadgeClass(lane: TaskLane) {
  switch (lane) {
    case 'todo':
      return 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-300'
    case 'in-progress':
      return 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/40 dark:bg-amber-950/20 dark:text-amber-300'
    default:
      return 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-950/20 dark:text-emerald-300'
  }
}

export function TaskBoardPreviewRail({ board, onMoveTask }: TaskBoardPreviewRailProps) {
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null)

  const lanes: Array<{
    key: TaskLane
    label: string
    items: PMBoardItem[]
  }> = [
    {
      key: 'todo',
      label: 'Todo',
      items: board.filter((item) => item.status === 'ready'),
    },
    {
      key: 'in-progress',
      label: 'In Progress',
      items: board.filter((item) => item.status === 'working' || item.status === 'handoff'),
    },
    {
      key: 'complete',
      label: 'Complete',
      items: board.filter((item) => item.status === 'done'),
    },
  ]

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-[24px] border border-border/70 bg-background shadow-sm">
      <div className="border-b px-4 py-3">
        <div className="flex items-center gap-2 text-base font-semibold">
          <CheckSquare className="h-4 w-4 text-primary" />
          Task Manager
        </div>
        <div className="text-xs text-muted-foreground">Drag work between buckets to reflect delivery progress.</div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto p-3">
        <div className="space-y-3">
          {lanes.map((lane) => (
            <section
              key={lane.key}
              className="rounded-[22px] border bg-muted/10 p-3"
              onDragOver={(event) => {
                event.preventDefault()
              }}
              onDrop={(event) => {
                event.preventDefault()
                const taskId = event.dataTransfer.getData('text/plain') || draggingTaskId
                if (taskId) {
                  onMoveTask(taskId, lane.key)
                }
                setDraggingTaskId(null)
              }}
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  {lane.label}
                </div>
                <Badge className={`border shadow-none ${getLaneBadgeClass(lane.key)}`}>{lane.items.length}</Badge>
              </div>

              <div className="space-y-2">
                {lane.items.map((item) => (
                  <article
                    key={item.id}
                    draggable={true}
                    onDragStart={(event) => {
                      event.dataTransfer.setData('text/plain', item.id)
                      setDraggingTaskId(item.id)
                    }}
                    onDragEnd={() => {
                      setDraggingTaskId(null)
                    }}
                    className={`cursor-grab rounded-2xl border bg-background p-3 shadow-sm transition ${
                      draggingTaskId === item.id ? 'opacity-60' : ''
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <div className="mt-0.5 text-muted-foreground">
                        <GripVertical className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium">{item.title}</div>
                        <div className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
                          {item.description}
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <Badge variant="outline">{item.assignee}</Badge>
                          <Badge variant="secondary">{PM_ROLE_LABELS[item.ownerRole]}</Badge>
                          <Badge variant="outline">{getBoardStatusLabel(item.status)}</Badge>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}

                {lane.items.length === 0 && (
                  <div className="rounded-2xl border border-dashed bg-background/80 px-3 py-4 text-sm text-muted-foreground">
                    Drop tasks here.
                  </div>
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
