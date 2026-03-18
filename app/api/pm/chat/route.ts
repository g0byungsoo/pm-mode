import { NextResponse } from 'next/server'
import { z } from 'zod'
import { normalizeProjectSetup } from '@/lib/pm/demo-scenario'
import { createRoleFallbackResponse, createRoleSystemPrompt } from '@/lib/pm/roles'

const chatSchema = z.object({
  role: z.enum(['frontend-engineer', 'backend-engineer', 'qa-engineer', 'devops-engineer', 'reviewer']),
  messages: z.array(
    z.object({
      role: z.enum(['user', 'assistant']),
      content: z.string().min(1),
    }),
  ),
  project: z.object({
    projectName: z.string().optional(),
    vision: z.string().optional(),
    scope: z.string().optional(),
    constraints: z.string().optional(),
    goals: z.string().optional(),
    framework: z.string().optional(),
    packageManager: z.string().optional(),
    appType: z.enum(['frontend-only', 'api-only', 'full-stack']).optional(),
    projectPath: z.string().optional(),
    initializeGit: z.boolean().optional(),
    workspacePath: z.string().optional(),
  }),
})

function getLatestUserMessage(messages: Array<{ role: 'user' | 'assistant'; content: string }>) {
  const latestUser = [...messages].reverse().find((message) => message.role === 'user')
  return latestUser?.content || 'Help with the next step.'
}

export async function POST(request: Request) {
  try {
    const json = await request.json()
    const parsed = chatSchema.parse(json)
    const setup = normalizeProjectSetup(parsed.project)
    const latestUserMessage = getLatestUserMessage(parsed.messages)

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({
        message: createRoleFallbackResponse(parsed.role, latestUserMessage, setup),
        source: 'fallback',
        model: 'gpt-5.2-codex',
      })
    }

    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-5.2-codex',
        store: false,
        reasoning: {
          effort: 'medium',
        },
        instructions: createRoleSystemPrompt(parsed.role, setup),
        input: parsed.messages.map((message) => ({
          role: message.role,
          content: [
            {
              type: 'input_text',
              text: message.content,
            },
          ],
        })),
      }),
    })

    if (!response.ok) {
      return NextResponse.json({
        message: createRoleFallbackResponse(parsed.role, latestUserMessage, setup),
        source: 'fallback',
        model: 'gpt-5.2-codex',
      })
    }

    const data = await response.json()
    const outputText =
      typeof data.output_text === 'string' && data.output_text.trim()
        ? data.output_text.trim()
        : createRoleFallbackResponse(parsed.role, latestUserMessage, setup)

    return NextResponse.json({
      message: outputText,
      source: 'openai',
      model: 'gpt-5.2-codex',
    })
  } catch {
    return NextResponse.json({ error: 'Failed to process role chat.' }, { status: 400 })
  }
}
