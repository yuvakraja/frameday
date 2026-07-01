/**
 * Environment validation, run once at server startup (see instrumentation.ts).
 *
 * The goal is fail-fast clarity: surface misconfiguration in the logs instead of
 * silently degrading (e.g. half-configured R2 quietly falling back to local
 * disk in production, where the local disk is ephemeral).
 */

const R2_VARS = [
  "R2_ACCOUNT_ID",
  "R2_ACCESS_KEY_ID",
  "R2_SECRET_ACCESS_KEY",
  "R2_BUCKET",
] as const;

export function validateEnv(): void {
  const isProd = process.env.NODE_ENV === "production";
  const set = R2_VARS.filter((v) => !!process.env[v]?.trim());

  // Partial R2 config is almost always a mistake — all four or none.
  if (set.length > 0 && set.length < R2_VARS.length) {
    const missing = R2_VARS.filter((v) => !process.env[v]?.trim());
    throw new Error(
      `Incomplete Cloudflare R2 configuration. Set all of ${R2_VARS.join(
        ", ",
      )} or none. Missing: ${missing.join(", ")}.`,
    );
  }

  if (isProd && set.length === 0) {
    console.warn(
      "[env] No R2 storage configured — photos will be written to the local " +
        "filesystem (data/uploads). On most production hosts this disk is " +
        "ephemeral; configure R2 for durable storage.",
    );
  }
}
