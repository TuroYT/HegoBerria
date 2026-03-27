import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const items = await prisma.carte.findMany({
      orderBy: { nom: 'asc' }
    })
    return NextResponse.json(items)
  } catch (error) {
    console.error('Erreur lors de la récupération de la carte:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de la carte' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.canEditArdoises && !session?.user?.isAdmin) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 })
    }

    const { nom, prix, categorie } = await req.json()

    if (!nom?.trim() || prix === undefined || !categorie?.trim()) {
      return NextResponse.json(
        { error: 'Nom, prix et catégorie sont requis' },
        { status: 400 }
      )
    }

    const item = await prisma.carte.create({
      data: {
        nom: nom.trim(),
        prix: parseFloat(prix),
        categorie: categorie.trim()
      }
    })

    return NextResponse.json(item, { status: 201 })
  } catch (error) {
    console.error('Erreur lors de la création:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création' },
      { status: 500 }
    )
  }
}
