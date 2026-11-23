// Picks the Prisma datasource provider from DATABASE_URL so the same code runs on
// SQLite locally and PostgreSQL in production (Vercel). Runs before `prisma generate`.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Load .env for local runs (Vercel injects env vars directly).
const envFile = path.join(root, ".env");
if (!process.env.DATABASE_URL && fs.existsSync(envFile)) {
  const m = fs.readFileSync(envFile, "utf8").match(/^\s*DATABASE_URL\s*=\s*"?([^"\r\n]*)"?/m);
  if (m) process.env.DATABASE_URL = m[1];
}

const url = process.env.DATABASE_URL || "";
const provider = /^postgres(ql)?:\/\//i.test(url) ? "postgresql" : "sqlite";
const schemaPath = path.join(root, "prisma", "schema.prisma");
const schema = fs.readFileSync(schemaPath, "utf8");
const next = schema.replace(/(datasource db \{[^}]*provider\s*=\s*)"[^"]+"/, `$1"${provider}"`);
if (next !== schema) fs.writeFileSync(schemaPath, next);
console.log(`[prisma] datasource provider: ${provider}`);
