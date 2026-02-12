import NextAuth from 'next-auth'

declare module 'next-auth' {
  interface User {
    discordId?: string
    isAdmin?: boolean
  }

  interface Session {
    user: {
      id?: string
      discordId?: string
      isAdmin?: boolean
      canEditArdoises?: boolean
      name?: string | null
      email?: string | null
      image?: string | null
    }
  }
}
