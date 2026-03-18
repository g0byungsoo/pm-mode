import { ProjectSetupPage } from '@/components/pm/project-setup-page'
import { getGitHubStars } from '@/lib/github-stars'

export default async function Home() {
  const stars = await getGitHubStars()

  return <ProjectSetupPage initialStars={stars} />
}
