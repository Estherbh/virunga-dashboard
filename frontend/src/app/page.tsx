import { redirect } from 'next/navigation'

export default function Home() {
  // Activer le mode démo - connexion automatique
  redirect('/demo')
}
