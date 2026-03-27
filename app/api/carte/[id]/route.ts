import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(req: NextRequest, context: any) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.canEditArdoises && !session?.user?.isAdmin) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 })
    }

    const { id } = await context.params
    const { nom, prix, categorie } = await req.json()

    const item = await prisma.carte.update({
      where: { id: parseInt(id) },
      data: {
        ...(nom !== undefined && { nom: nom.trim() }),
        ...(prix !== undefined && { prix: parseFloat(prix) }),
        ...(categorie !== undefined && { categorie: categorie.trim() })
      }
    })

    return NextResponse.json(item)
  } catch (error) {
    console.error('Erreur lors de la modification:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la modification' },
      { status: 500 }
    )
  }
}

export async function DELETE(req: NextRequest, context: any) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.canEditArdoises && !session?.user?.isAdmin) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 })
    }

    const { id } = await context.params

    await prisma.carte.delete({
      where: { id: parseInt(id) }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Erreur lors de la suppression:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la suppression' },
      { status: 500 }
    )
  }
}
