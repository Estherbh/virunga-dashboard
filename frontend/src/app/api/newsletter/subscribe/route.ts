import { NextResponse } from 'next/server'

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'https://virunga-backend-330868703848.europe-west1.run.app'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, prenom, nom, organisation, secteur } = body

    // Validation côté frontend
    if (!email || !prenom || !nom) {
      return NextResponse.json(
        { error: 'Email, prénom et nom sont requis' },
        { status: 400 }
      )
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Email invalide' },
        { status: 400 }
      )
    }

    // Appeler le backend FastAPI pour enregistrer l'abonné
    const backendResponse = await fetch(`${BACKEND_URL}/api/v1/newsletter/subscribe`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        prenom,
        nom,
        organisation: organisation || null,
        secteur_interet: secteur || null
      })
    })

    const backendData = await backendResponse.json()

    if (!backendResponse.ok) {
      return NextResponse.json(
        { error: backendData.detail || 'Erreur lors de l\'inscription' },
        { status: backendResponse.status }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Inscription réussie! Bienvenue dans notre communauté.',
      subscriber: {
        id: backendData.id,
        email: backendData.email,
        prenom: backendData.prenom
      }
    }, { status: 201 })

  } catch (error) {
    console.error('Subscribe error:', error)
    return NextResponse.json(
      { error: 'Erreur de connexion au serveur. Veuillez réessayer.' },
      { status: 500 }
    )
  }
}

// GET endpoint to retrieve all subscribers (owner only)
export async function GET(request: Request) {
  try {
    // Appeler le backend pour récupérer tous les abonnés
    const backendResponse = await fetch(`${BACKEND_URL}/api/v1/newsletter/subscribers`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    })

    if (!backendResponse.ok) {
      return NextResponse.json(
        { error: 'Erreur lors de la récupération des abonnés' },
        { status: backendResponse.status }
      )
    }

    const subscribers = await backendResponse.json()

    return NextResponse.json({
      success: true,
      count: subscribers.length,
      subscribers: subscribers
    })
  } catch (error) {
    console.error('GET subscribers error:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}
