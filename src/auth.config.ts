import type { NextAuthConfig } from "next-auth";

/**
 * Konfigurasi edge-safe. Tidak boleh mengimpor Prisma/bcrypt karena file ini
 * dipakai oleh `src/middleware.ts` yang berjalan di Edge Runtime.
 */
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = Boolean(auth?.user);
      const { pathname } = nextUrl;

      // Auth.js endpoints harus selalu dapat diakses.
      if (pathname.startsWith("/api/auth")) {
        return true;
      }

      // Semua API selain /api/auth wajib session → 401 JSON (bukan redirect).
      if (pathname.startsWith("/api")) {
        if (isLoggedIn) return true;
        return Response.json({ error: "Unauthorized" }, { status: 401 });
      }

      // Semua halaman /admin wajib login.
      if (pathname.startsWith("/admin")) {
        return isLoggedIn;
      }

      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id ?? token.sub ?? "";
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id =
          typeof token.id === "string" ? token.id : (token.sub ?? "");
        session.user.role = token.role === "SUPER_ADMIN" ? "SUPER_ADMIN" : "ADMIN";
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
