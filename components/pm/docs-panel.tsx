'use client'

import { FileStack, FolderGit2, Layers3, NotebookTabs, Scale, ScrollText } from 'lucide-react'

export type PMContextSection = 'brief' | 'scope' | 'spec' | 'decisions' | 'repos'

interface DocsPanelProps {
  selectedSection: PMContextSection | null
  onSelectSection: (section: PMContextSection) => void
}

const sections: Array<{
  id: PMContextSection
  label: string
  icon: React.ComponentType<{ className?: string }>
}> = [
  { id: 'brief', label: 'Brief', icon: NotebookTabs },
  { id: 'scope', label: 'Scope', icon: Scale },
  { id: 'spec', label: 'Spec', icon: Layers3 },
  { id: 'decisions', label: 'Decisions', icon: ScrollText },
  { id: 'repos', label: 'Repos', icon: FolderGit2 },
]

export function DocsPanel({ selectedSection, onSelectSection }: DocsPanelProps) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b bg-muted/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <FileStack className="h-4 w-4 text-primary" />
          <div>
            <div className="text-base font-semibold">Project Context</div>
            <div className="text-xs text-muted-foreground">Navigator</div>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto p-3">
        <div className="space-y-2">
          {sections.map((section) => {
            const Icon = section.icon
            const isSelected = selectedSection === section.id

            return (
              <button
                key={section.id}
                type="button"
                onClick={() => onSelectSection(section.id)}
                className={`flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-left transition-colors ${
                  isSelected
                    ? 'border-primary bg-primary/8 shadow-sm'
                    : 'border-transparent bg-muted/20 hover:border-border/70 hover:bg-muted/40'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0 text-primary" />
                <div className="text-sm font-medium">{section.label}</div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
