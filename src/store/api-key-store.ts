import { create } from "zustand";
import { APIKey } from "@/lib/db/schemas";

interface APIKeyStore {
  apiKeys: APIKey[];
  setAPIKeys: (keys: APIKey[]) => void;
  addAPIKey: (key: APIKey) => void;
  updateAPIKey: (id: string, data: Partial<APIKey>) => void;
  removeAPIKey: (id: string) => void;
  getActiveKeyForProvider: (provider: string) => APIKey | undefined;
  
  // Database operations
  loadAPIKeys: (projectId: string) => Promise<void>;
  saveAPIKey: (key: Omit<APIKey, "created_at" | "updated_at">) => Promise<void>;
  deleteAPIKey: (id: string) => Promise<void>;
}

export const useAPIKeyStore = create<APIKeyStore>((set, get) => ({
  apiKeys: [],

  setAPIKeys: (keys) => set({ apiKeys: keys }),

  addAPIKey: (key) =>
    set((state) => ({
      apiKeys: [...state.apiKeys, key],
    })),

  updateAPIKey: (id, data) =>
    set((state) => ({
      apiKeys: state.apiKeys.map((key) =>
        key.id === id ? { ...key, ...data } : key
      ),
    })),

  removeAPIKey: (id) =>
    set((state) => ({
      apiKeys: state.apiKeys.filter((key) => key.id !== id),
    })),

  getActiveKeyForProvider: (provider) => {
    const keys = get().apiKeys;
    return keys.find((key) => key.provider === provider && key.is_active);
  },

  // Database operations via API
  loadAPIKeys: async (projectId) => {
    try {
      const response = await fetch(`/api/api-keys?projectId=${projectId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch API keys");
      }
      const { apiKeys } = await response.json();
      set({ apiKeys });
    } catch (error) {
      console.error("Failed to load API keys:", error);
      throw error;
    }
  },

  saveAPIKey: async (key) => {
    try {
      const existingKey = get().apiKeys.find((k) => k.id === key.id);
      
      if (existingKey) {
        // Update existing key
        const response = await fetch(`/api/api-keys?id=${key.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(key),
        });
        
        if (!response.ok) {
          throw new Error("Failed to update API key");
        }
        
        set((state) => ({
          apiKeys: state.apiKeys.map((k) => (k.id === key.id ? { ...k, ...key } : k)),
        }));
      } else {
        // Create new key
        const response = await fetch("/api/api-keys", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(key),
        });
        
        if (!response.ok) {
          throw new Error("Failed to create API key");
        }
        
        const { apiKey: newKey } = await response.json();
        set((state) => ({ apiKeys: [...state.apiKeys, newKey] }));
      }
    } catch (error) {
      console.error("Failed to save API key:", error);
      throw error;
    }
  },

  deleteAPIKey: async (id) => {
    try {
      const response = await fetch(`/api/api-keys?id=${id}`, {
        method: "DELETE",
      });
      
      if (!response.ok) {
        throw new Error("Failed to delete API key");
      }
      
      set((state) => ({
        apiKeys: state.apiKeys.filter((k) => k.id !== id),
      }));
    } catch (error) {
      console.error("Failed to delete API key:", error);
      throw error;
    }
  },
}));
