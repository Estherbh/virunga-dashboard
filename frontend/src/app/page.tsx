import { redirect } from 'next/navigation'

export default function Home() {
  const enableDemo = process.env.NEXT_PUBLIC_ENABLE_DEMO === 'true'
  redirect(enableDemo ? '/demo' : '/login')
}
