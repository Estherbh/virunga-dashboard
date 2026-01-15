import { redirect } from 'next/navigation'

export default function Home() {
  // Forcer la redirection vers login, plus de mode démo
  redirect('/login')
}
