import { NextRequest, NextResponse } from 'next/server'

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

    // URL du backend depuis les variables d'environnement
    const backendUrlEnv = process.env.NEXT_PUBLIC_API_URL
    let backendUrl = (backendUrlEnv || 'https://virunga-backend-330868703848.europe-west1.run.app').trim()
    backendUrl = backendUrl.replace(/\/+$/, '')
    if (!backendUrl.startsWith('http://') && !backendUrl.startsWith('https://')) {
      backendUrl = `https://${backendUrl}`
    }

    // Appel vers l'API backend
    const response = await fetch(`${backendUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password })
    })

    const responseText = await response.text()
    let data: any = {}
    try {
      data = JSON.parse(responseText)
    } catch {
      data = { message: responseText }
    }

    if (response.ok && data.success) {
      // Authentification réussie - retourner les données du backend
      return NextResponse.json({
        success: true,
        user: data.user,
        access_token: data.access_token,
        token_type: data.token_type
      })
    } else {
      // Erreur d'authentification
      return NextResponse.json(
        { success: false, message: data.message || 'Erreur d\'authentification' },
        { status: response.status }
      )
    }
  } catch (error) {
    console.error('Erreur lors de la connexion au backend:', error)
    return NextResponse.json(
      {
        success: false,
        message: `Erreur de connexion au serveur backend: ${error instanceof Error ? error.message : String(error)}`
      },
      { status: 502 }
    )
  }
}
