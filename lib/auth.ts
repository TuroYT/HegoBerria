import type { NextAuthOptions } from 'next-auth'
import NextAuth from 'next-auth'
import DiscordProvider from 'next-auth/providers/discord'
import { PrismaAdapter } from '@next-auth/prisma-adapter'
import { prisma } from './prisma'

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    DiscordProvider({
      clientId: process.env.DISCORD_CLIENT_ID!,
      clientSecret: process.env.DISCORD_CLIENT_SECRET!,
      authorization: {
        params: {
          scope: 'identify email'
        }
      }
    })
  ],
  events: {
    // After the adapter creates/links the user, update Discord-specific fields
    async signIn({ user, account, profile }: any) {
      if (account?.provider === 'discord' && profile) {
        try {
          await prisma.user.update({
            where: { id: user.id },
            data: {
              discordId: profile.id as string,
              discordUsername: (profile as any).username || profile.name || 'Unknown',
              discordAvatar: (profile as any).avatar
                ? `https://cdn.discordapp.com/avatars/${profile.id}/${(profile as any).avatar}.png`
                : null,
            }
          })
        } catch (error) {
          console.error('Error updating Discord fields:', error)
        }
      }
    }
  },
  callbacks: {
    async session({ session, user }: any) {
      try {
        const dbUser = await prisma.user.findUnique({
          where: { id: user.id },
          include: { permissions: true }
        })

        if (session.user) {
          session.user.id = user.id
          session.user.discordId = dbUser?.discordId ?? ''
          session.user.isAdmin = dbUser?.isAdmin ?? false
          session.user.canEditArdoises = dbUser?.permissions?.canEditArdoises ?? false
        }
      } catch (error) {
        console.error('Error in session callback:', error)
      }

      return session
    }
  },
  session: {
    strategy: 'database',
    maxAge: 30 * 24 * 60 * 60
  },
  pages: {
    signIn: '/'
  }
}

const handler = NextAuth(authOptions)

export default handler
