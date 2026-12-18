import type { ComponentStatus, HealthResponse } from "@app/shared";
import { Controller, Get, HttpStatus, Logger, Res } from "@nestjs/common";
import type { Response } from "express";
import { DatabaseService } from "../database/database.service.js";

@Controller("health")
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(private readonly database: DatabaseService) {}

  @Get()
  async check(
    @Res({ passthrough: true }) response: Response,
  ): Promise<HealthResponse> {
    const database = await this.checkDatabase();
    if (database === "unhealthy") {
      response.status(HttpStatus.SERVICE_UNAVAILABLE);
    }
    return { api: "healthy", database };
  }

  private async checkDatabase(): Promise<ComponentStatus> {
    try {
      await this.database.$queryRaw`SELECT 1`;
      return "healthy";
    } catch (error) {
      this.logger.warn(`Database check failed: ${describeError(error)}`);
      return "unhealthy";
    }
  }
}

/** Prisma keeps the reason, such as ECONNREFUSED, in `code` rather than in the message. */
function describeError(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  return "code" in error ? `${error.name} ${String(error.code)}` : error.message;
}
