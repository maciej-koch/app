import { z } from "zod";

export const componentStatusSchema = z.enum(["healthy", "unhealthy"]);

export type ComponentStatus = z.infer<typeof componentStatusSchema>;

/**
 * Response of `GET /api/health`. The API sends it with status 200 when
 * everything is healthy and 503 when the database can't be reached.
 */
export const healthResponseSchema = z.object({
  api: componentStatusSchema,
  database: componentStatusSchema,
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;
