/**
 * Next.js runs this once when the server process boots (Node runtime only).
 * We use it to validate environment configuration up front.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { validateEnv } = await import("./lib/env");
    validateEnv();
  }
}
