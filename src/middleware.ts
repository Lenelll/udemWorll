import { withAuth } from "next-auth/middleware";

import { getAuthSecret } from "@/lib/auth-secret";

export default withAuth({
  secret: getAuthSecret(),
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ token }) {
      return token?.role === "ADMIN";
    },
  },
});

export const config = {
  matcher: ["/admin/:path*"],
};
