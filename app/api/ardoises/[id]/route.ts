import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  req: NextRequest,
  context: any
) {
  const { params } = context
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.canEditArdoises) {
      return NextResponse.json({ error: 'Permission refusée' }, { status: 403 })
    }

    const { nom, montant } = await req.json()
    const id = parseInt(params.id)

    if (!nom || montant === undefined) {
      return NextResponse.json(
        { error: 'Nom et montant sont requis' },
        { status: 400 }
      )
    }

    const ardoise = await prisma.ardoise.update({
      where: { id },
      data: {
        nom: nom.trim(),
        montant: parseFloat(montant)
      }
    })
    return NextResponse.json(ardoise)
  } catch (error) {
    console.error('Erreur lors de la modification:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la modification' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: Request,
  context: any
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.canEditArdoises) {
      return NextResponse.json({ error: 'Permission refusée' }, { status: 403 })
    }

    const id = parseInt(context.params.id)

    await prisma.ardoise.delete({
      where: { id }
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
