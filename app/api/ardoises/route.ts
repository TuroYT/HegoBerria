import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const ardoises = await prisma.ardoise.findMany({
      orderBy: { nom: 'asc' }
    })
    return NextResponse.json(ardoises)
  } catch (error) {
    console.error('Erreur lors de la récupération des ardoises:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des ardoises' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.canEditArdoises) {
      return NextResponse.json(
        { error: 'Permission refusée' },
        { status: 403 }
      )
    }

    const { nom, montant } = await req.json()

    if (!nom || montant === undefined) {
      return NextResponse.json(
        { error: 'Nom et montant sont requis' },
        { status: 400 }
      )
    }

    const ardoise = await prisma.ardoise.create({
      data: {
        nom: nom.trim(),
        montant: parseFloat(montant)
      }
    })

    return NextResponse.json(ardoise, { status: 201 })
  } catch (error) {
    console.error('Erreur lors de la création:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création' },
      { status: 500 }
    )
  }
}
