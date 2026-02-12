import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.canEditArdoises && !session?.user?.isAdmin) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 })
    }

    const users = await prisma.user.findMany({
      include: { permissions: true },
      orderBy: [
        { discordUsername: 'asc' },
        { name: 'asc' }
      ]
    })
    return NextResponse.json(users)
  } catch (error) {
    console.error('Erreur lors de la récupération des utilisateurs:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des utilisateurs' },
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

    const { userId, canEditArdoises } = await req.json()

    if (!userId) {
      return NextResponse.json(
        { error: 'userId est requis' },
        { status: 400 }
      )
    }

    const permission = await prisma.permission.upsert({
      where: { userId },
      update: {
        canEditArdoises,
        grantedBy: session.user?.id
      },
      create: {
        userId,
        canEditArdoises,
        grantedBy: session.user?.id
      }
    })

    return NextResponse.json(permission)
  } catch (error) {
    console.error('Erreur lors de la modification des permissions:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la modification des permissions' },
      { status: 500 }
    )
  }
}
