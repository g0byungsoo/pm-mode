import { getGitHubStars } from '@/lib/github-stars'
import { WorkspacePage } from '@/components/pm/workspace-page'

export default async function PMWorkspaceRoute() {
  const stars = await getGitHubStars()

  return <WorkspacePage initialStars={stars} />
}
