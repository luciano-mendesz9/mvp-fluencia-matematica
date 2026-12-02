import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
if (!process.env.DATABASE_URL) throw new Error("Configure DATABASE_URL em .env.");
export const db = new PrismaClient({ adapter: new PrismaNeon({ connectionString: process.env.DATABASE_URL }) });
