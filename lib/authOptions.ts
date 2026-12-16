import { findUsuarioByEmail } from "@/services/Usuario"
import type { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcrypt"

export const authOptions: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            name: "Credentials",

            credentials: {
                email: {
                    label: "E-mail",
                    type: "email",
                    placeholder: "seu@email.com",
                },

                password: {
                    label: "Senha",
                    type: "password",
                },

            },

            async authorize(credentials) {

                if (!credentials?.email || !credentials?.password) {
                    return null
                }

                const email = credentials.email
                const password = credentials.password

                const user = await findUsuarioByEmail(email)

                if (!user || user.ativo === false) {
                    return null
                }

                const passwordValid = await bcrypt.compare(
                    password,
                    user.password
                )

                if (!passwordValid) {
                    return null
                }

                return {
                    id: String(user.userId),
                    email: user.email,
                    role: user.role,
                    name: user.name
                }
            },
        }),
    ],

    session: {
        strategy: "jwt",
    },

    pages: {
        signIn: "/",
    },

    callbacks: {
        async jwt({ token, user }) {

            if (user) {
                token.id = user.id
                token.role = user.role
            }

            return token
        },

        async session({ session, token }) {

            if (session.user) {
                session.user.id = token.id as string
                session.user.role = token.role as string
            }

            return session
        },
    },

    secret: process.env.NEXTAUTH_SECRET,
}
