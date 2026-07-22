import { Role } from "@prisma/client";
import type { NextAuthOptions, Session } from "next-auth";
import { getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { redirect } from "next/navigation";

import { getAuthSecret } from "@/lib/auth-secret";
import { verifyPassword } from "@/lib/password";
import { findUserByEmail } from "@/server/db/users";

export const authOptions: NextAuthOptions = {
  secret: getAuthSecret(),
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  providers: [
    CredentialsProvider({
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email?.trim().toLowerCase();
        const password = credentials?.password;

        if (!email || !password) {
          return null;
        }

        const user = await findUserByEmail(email);

        if (!user || !verifyPassword(password, user.password)) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }

      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
      }

      return session;
    },
  },
};

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);

  return session?.user ?? null;
}

export async function requireUser(callbackUrl = "/dashboard") {
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  return user;
}

export async function requireAdmin() {
  const user = await requireUser("/admin");

  if (user.role !== Role.ADMIN) {
    redirect("/dashboard");
  }

  return user;
}

export async function assertAdmin(): Promise<Session["user"]> {
  const user = await getCurrentUser();

  if (!user || user.role !== Role.ADMIN) {
    throw new Error("Admin access required.");
  }

  return user;
}
