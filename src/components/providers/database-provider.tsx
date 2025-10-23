"use client";

import { useEffect, useState } from "react";
import { getDatabase } from "@/lib/db/database";

/**
 * Database initialization provider
 * Ensures database is initialized before the app can be used
 */
export function DatabaseProvider({ children }: { children: React.ReactNode }) {
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function initializeDatabase() {
      try {
        console.log("Initializing database...");
        await getDatabase();
        console.log("Database initialized successfully");
        setIsInitialized(true);
      } catch (err) {
        console.error("Failed to initialize database:", err);
        setError(err instanceof Error ? err.message : "Unknown error");
      }
    }

    initializeDatabase();
  }, []);

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="max-w-md p-6 bg-destructive/10 border border-destructive rounded-lg">
          <h2 className="text-xl font-bold text-destructive mb-2">
            Database Initialization Failed
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            Aurora could not initialize the database. Please check the console for more details.
          </p>
          <p className="text-xs font-mono bg-muted p-2 rounded">
            {error}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent mb-4"></div>
          <p className="text-muted-foreground">Initializing Aurora...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
