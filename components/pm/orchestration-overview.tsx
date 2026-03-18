'use client'

import { Bot, RefreshCcw, Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import type { PMActivityItem, PMExecutionState } from '@/lib/pm/types'

interface OrchestrationOverviewProps {
  execution: PMExecutionState
  activity: PMActivityItem[]
  onReplay: () => void
}

export function OrchestrationOverview({ execution, activity, onReplay }: OrchestrationOverviewProps) {
  const progressValue = (execution.currentStep / execution.totalSteps) * 100

  return (
    <Card className="overflow-hidden border-border/70 bg-gradient-to-r from-primary/10 via-background to-background shadow-sm">
      <CardHeader className="border-b">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Bot className="h-4 w-4 text-primary" />
              Team Orchestration
            </CardTitle>
            <div className="text-lg font-semibold tracking-tight">{execution.headline}</div>
            <div className="max-w-3xl text-sm leading-6 text-muted-foreground">{execution.detail}</div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={execution.status === 'complete' ? 'default' : 'secondary'} className="uppercase">
              {execution.status === 'complete' ? 'Complete' : 'Running'}
            </Badge>
            <Button variant="outline" size="sm" className="shadow-sm" onClick={onReplay}>
              <RefreshCcw className="h-4 w-4" />
              Replay Flow
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="grid gap-3 p-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-2xl border bg-background/90 p-3 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-medium">Execution progress</div>
              <div className="text-xs text-muted-foreground">
                Step {execution.currentStep} of {execution.totalSteps}
              </div>
            </div>
            <Badge variant="outline">{Math.round(progressValue)}%</Badge>
          </div>
          <Progress value={progressValue} className="mt-4 h-2.5" />
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            <div className="rounded-xl border border-sky-200/60 bg-sky-50/60 p-2.5 dark:border-sky-900/40 dark:bg-sky-950/20">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Designer</div>
              <div className="mt-1 text-sm font-medium">Brief to UX handoff</div>
            </div>
            <div className="rounded-xl border border-amber-200/60 bg-amber-50/60 p-2.5 dark:border-amber-900/40 dark:bg-amber-950/20">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Engineer</div>
              <div className="mt-1 text-sm font-medium">Build plan to preview</div>
            </div>
            <div className="rounded-xl border border-emerald-200/60 bg-emerald-50/60 p-2.5 dark:border-emerald-900/40 dark:bg-emerald-950/20">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Reviewer</div>
              <div className="mt-1 text-sm font-medium">Preview to signoff</div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border bg-background/90 p-3 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Sparkles className="h-4 w-4 text-primary" />
            Latest collaboration
          </div>
          <div className="mt-3 space-y-2">
            {activity.map((item) => (
              <div key={item.id} className="rounded-xl border bg-muted/15 p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-medium">{item.title}</div>
                  <Badge variant="outline">{item.timestampLabel}</Badge>
                </div>
                <div className="mt-1 text-sm text-muted-foreground">{item.summary}</div>
                <div className="mt-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">{item.role}</div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
