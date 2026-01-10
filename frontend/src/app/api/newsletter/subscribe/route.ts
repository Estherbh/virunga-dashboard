import { NextResponse } from 'next/server'

// In-memory storage (pour demo - en production, utiliser une vraie DB)
let subscribers: any[] = []

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, prenom, nom, organisation, secteur } = body

    // Validation
    if (!email || !prenom || !nom) {
      return NextResponse.json(
        { error: 'Email, prenom et nom sont requis' },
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

    // Check if already subscribed
    const existing = subscribers.find(sub => sub.email === email)
    if (existing) {
      return NextResponse.json(
        { error: 'Cet email est deja inscrit' },
        { status: 409 }
      )
    }

    // Create subscriber
    const newSubscriber = {
      id: Date.now(),
      email,
      prenom,
      nom,
      organisation: organisation || '',
      secteur: secteur || '',
      subscribed_at: new Date().toISOString(),
      status: 'active',
      opens: 0,
      clicks: 0,
      campaigns_received: 0
    }

    subscribers.push(newSubscriber)

    return NextResponse.json({
      success: true,
      message: 'Inscription reussie',
      subscriber: {
        id: newSubscriber.id,
        email: newSubscriber.email
      }
    }, { status: 201 })

  } catch (error) {
    console.error('Subscribe error:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}

// GET endpoint to retrieve all subscribers (owner only)
export async function GET(request: Request) {
  try {
    // TODO: Add authentication check
    return NextResponse.json({
      success: true,
      count: subscribers.length,
      subscribers: subscribers
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}
