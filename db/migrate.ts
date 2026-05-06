// db/migrate.ts
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { logger } from "@/lib/logger";

const runMigrate = async () => {
  const connection = postgres(process.env.DATABASE_URL!, { max: 1 });
  const db = drizzle(connection);

  await migrate(db, { migrationsFolder: "./drizzle" });
  await connection.end();
  logger.info("Migrations complete");
};

runMigrate();
