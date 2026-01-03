import dotenv from "dotenv"

dotenv.config()

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: parseInt(process.env.PORT || "4000", 10),
  db: {
    host: process.env.PGHOST || "localhost",
    port: parseInt(process.env.PGPORT || "5432", 10),
    user: process.env.PGUSER || "postgres",
    password: process.env.PGPASSWORD || "postgres",
    database: process.env.PGDATABASE || "milisearch",
    ssl: process.env.PGSSLMODE === "require" ? { rejectUnauthorized: false } : false,
  },
  jwtSecret: process.env.JWT_SECRET || "dev-secret-change-me",
  // MeiliSearch configuration
  MEILISEARCH_HOST: process.env.MEILISEARCH_HOST || "http://localhost:7700",
  MEILISEARCH_API_KEY: process.env.MEILISEARCH_API_KEY || "",
  MEILISEARCH_INDEX_NAME: process.env.MEILISEARCH_INDEX_NAME || "pages",
  // Crawler configuration
  MAX_PAGES_PER_DOMAIN: parseInt(process.env.MAX_PAGES_PER_DOMAIN || "100", 10),
  CRAWL_DEPTH: parseInt(process.env.CRAWL_DEPTH || "3", 10),
  RATE_LIMIT_MS: parseInt(process.env.RATE_LIMIT_MS || "500", 10),
  USER_AGENT: process.env.USER_AGENT || "Mozilla/5.0 (Windows NT 10.0; Win64; x64) MiliSearch Crawler",
  PROCESS_PDFS: process.env.PROCESS_PDFS !== "false",
}
