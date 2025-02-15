import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";

neonConfig.webSocketConstructor = ws;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Create connection pool with error handling
const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 5000,
  max: 20,
  idleTimeoutMillis: 30000,
});

// Test the connection and initialize database
async function initializeDatabase() {
  try {
    const client = await pool.connect();
    console.log("Successfully connected to database");

    // Initialize database schema
    const db = drizzle({ client, schema });

    // Test query to ensure schema is working
    await db.select().from(schema.diagrams).limit(1);
    console.log("Database schema initialized successfully");

    client.release();
    return true;
  } catch (error) {
    console.error("Database initialization error:", error);
    throw error;
  }
}

// Initialize database and export db instance
initializeDatabase().catch(error => {
  console.error("Failed to initialize database:", error);
  process.exit(1);
});

export const db = drizzle({ client: pool, schema });