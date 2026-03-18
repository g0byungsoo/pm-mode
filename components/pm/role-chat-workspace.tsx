'use client'

import { useEffect, useRef } from 'react'
import { Loader2, SendHorizontal, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { PM_ROLE_LABELS, PM_ROLE_STARTERS } from '@/lib/pm/roles'
import type { PMChatMessage, PMRole } from '@/lib/pm/types'

interface RoleChatWorkspaceProps {
  role: PMRole
  messages: PMChatMessage[]
  draft: string
  isLoading: boolean
  onDraftChange: (value: string) => void
  onSend: () => void
}

export function RoleChatWorkspace({ role, messages, draft, isLoading, onDraftChange, onSend }: RoleChatWorkspaceProps) {
  const messagesEndRef = useRef<HTMLDivElement | null>(null)
  const starter = PM_ROLE_STARTERS[role]

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: 'end' })
  }, [messages, isLoading])

  return (
    <div className="space-y-3 border-t bg-background/80 p-3">
      <div className="rounded-2xl border bg-muted/15">
        <div className="h-[280px] overflow-auto p-3">
          {messages.length === 0 ? (
            <div className="flex h-full min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed bg-background/80 px-5 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="mt-4 text-sm font-semibold">{starter.title}</div>
              <div className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">{starter.prompt}</div>
            </div>
          ) : (
            <div className="space-y-3">
              {messages.map((message) => (
                <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[88%] rounded-2xl px-3 py-2.5 text-sm leading-6 shadow-sm ${
                      message.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'border bg-background text-foreground'
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-2 rounded-2xl border bg-background px-3 py-2.5 text-sm text-muted-foreground shadow-sm">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Thinking
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border bg-background p-3 shadow-sm">
        <Textarea
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
          placeholder={`Message the ${PM_ROLE_LABELS[role]}...`}
          className="min-h-[96px] resize-none border-0 bg-muted/20 text-sm leading-6 shadow-none focus-visible:ring-0"
        />
        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="text-xs text-muted-foreground">Shift+Enter for a new line</div>
          <Button type="button" onClick={onSend} disabled={isLoading || !draft.trim()} className="gap-2">
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <SendHorizontal className="h-4 w-4" />}
            Send
          </Button>
        </div>
      </div>
    </div>
  )
}
