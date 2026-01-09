import { NextRequest, NextResponse } from 'next/server'

// Mot de passe unique pour tous les utilisateurs
const MASTER_PASSWORD = 'owner&12'

// Définition des rôles basés sur les emails
const ROLE_MAPPING: { [key: string]: 'owner' | 'admin' | 'viewer' } = {
  'owner@virunga.org': 'owner',
  'admin@virunga.org': 'admin',
  // Par défaut, tous les autres sont viewers
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: 'Email et mot de passe requis' },
        { status: 400 }
      )
    }

    // Vérifier le mot de passe
    if (password !== MASTER_PASSWORD) {
      return NextResponse.json(
        { success: false, message: 'Mot de passe incorrect' },
        { status: 401 }
      )
    }

    // Extraire le nom depuis l'email
    const nom = email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1)

    // Déterminer le rôle
    const role = ROLE_MAPPING[email.toLowerCase()] || 'viewer'

    // Authentification réussie
    return NextResponse.json({
      success: true,
      user: {
        email: email,
        nom: nom,
        role: role
      }
    })
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Erreur serveur' },
      { status: 500 }
    )
  }
}
