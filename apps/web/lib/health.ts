import { type HealthResponse, healthResponseSchema } from "@app/shared";

/** Longer than the API waits for the database, so it can still answer. */
const TIMEOUT_MS = 6_000;

/** Returns `null` when the API can't be reached or gives an unexpected answer. */
export async function fetchHealth(): Promise<HealthResponse | null> {
  const apiUrl = process.env.API_URL;
  if (!apiUrl) throw new Error("API_URL is not set, see .env.example");

  try {
    const response = await fetch(new URL("/api/health", apiUrl), {
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    // The status is 503 when the database is unhealthy, with the same body.
    return healthResponseSchema.parse(await response.json());
  } catch (error) {
    console.error("Health check failed:", error);
    return null;
  }
}
