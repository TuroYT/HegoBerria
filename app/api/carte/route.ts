import { NextResponse } from 'next/server'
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
