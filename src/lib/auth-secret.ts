const DEV_AUTH_SECRET =
  "knust-engineering-innovation-centre-learning-platform-local-dev-secret";

export function getAuthSecret() {
  const secret = process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET;

  if (secret) {
    return secret;
  }

  if (process.env.NODE_ENV !== "production") {
    return DEV_AUTH_SECRET;
  }

  throw new Error("NEXTAUTH_SECRET is required in production.");
}
