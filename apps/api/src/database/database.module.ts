import { type DynamicModule, Module } from "@nestjs/common";
import { DatabaseService } from "./database.service.js";

@Module({})
export class DatabaseModule {
  static register(databaseUrl: string): DynamicModule {
    return {
      module: DatabaseModule,
      global: true,
      providers: [
        {
          provide: DatabaseService,
          useFactory: () => new DatabaseService(databaseUrl),
        },
      ],
      exports: [DatabaseService],
    };
  }
}
