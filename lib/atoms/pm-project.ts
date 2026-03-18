import { atomWithStorage } from 'jotai/utils'
import type { PMProjectSetup, PMWorkspaceState } from '@/lib/pm/types'

export const pmProjectSetupAtom = atomWithStorage<PMProjectSetup | null>('pm-project-setup', null)
export const pmWorkspaceAtom = atomWithStorage<PMWorkspaceState | null>('pm-workspace', null)
