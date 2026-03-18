import { getGitHubStars } from '@/lib/github-stars'
import { ProjectSetupPage } from '@/components/pm/project-setup-page'

export default async function PMSetupRoute() {
  const stars = await getGitHubStars()

  return <ProjectSetupPage initialStars={stars} />
}
