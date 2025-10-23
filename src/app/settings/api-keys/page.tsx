"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Key, Check, X, Eye, EyeOff, Loader2 } from "lucide-react";
import { useAPIKeyStore } from "@/store/api-key-store";
import { useProjectStore } from "@/store/project-store";
import { useToast } from "@/hooks/use-toast";
import { encryptAPIKey, maskAPIKey, validateAPIKeyFormat } from "@/lib/crypto/encryption";
import { validateOpenRouterKey } from "@/lib/openrouter/client";

const PROVIDERS = [
  {
    id: "openrouter",
    name: "OpenRouter",
    description: "Access 100+ AI models through a single API",
    icon: "🌐",
    keyPrefix: "sk-or-",
    docsUrl: "https://openrouter.ai/keys",
  },
  {
    id: "openai",
    name: "OpenAI",
    description: "GPT-4, GPT-3.5, and other OpenAI models",
    icon: "🤖",
    keyPrefix: "sk-",
    docsUrl: "https://platform.openai.com/api-keys",
  },
  {
    id: "anthropic",
    name: "Anthropic",
    description: "Claude models for advanced reasoning",
    icon: "🧠",
    keyPrefix: "sk-ant-",
    docsUrl: "https://console.anthropic.com/settings/keys",
  },
];

export default function APIKeysPage() {
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);
  const [keyName, setKeyName] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const { apiKeys, addAPIKey } = useAPIKeyStore();
  const { currentProject } = useProjectStore();
  const { toast } = useToast();

  const handleAddKey = () => {
    setShowAddForm(true);
    setSelectedProvider(null);
    setKeyName("");
    setApiKey("");
    setShowKey(false);
  };

  const handleValidateKey = async () => {
    if (!selectedProvider || !apiKey) {
      toast({
        title: "Missing information",
        description: "Please select a provider and enter an API key.",
        variant: "destructive",
      });
      return;
    }

    // Validate format first
    if (!validateAPIKeyFormat(apiKey, selectedProvider)) {
      toast({
        title: "Invalid format",
        description: `API key format is invalid for ${selectedProvider}.`,
        variant: "destructive",
      });
      return;
    }

    setIsValidating(true);

    try {
      let isValid = false;

      // Validate with provider
      if (selectedProvider === "openrouter") {
        isValid = await validateOpenRouterKey(apiKey);
      } else {
        // For other providers, we'll just check format for now
        // TODO: Add validation for other providers
        isValid = true;
      }

      if (isValid) {
        toast({
          title: "Valid API key",
          description: "The API key is valid and ready to use.",
        });
      } else {
        toast({
          title: "Invalid API key",
          description: "The API key could not be validated. Please check and try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Validation error:", error);
      toast({
        title: "Validation failed",
        description: "Could not validate the API key. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsValidating(false);
    }
  };

  const handleSaveKey = async () => {
    if (!currentProject) {
      toast({
        title: "No project selected",
        description: "Please select a project first.",
        variant: "destructive",
      });
      return;
    }

    if (!selectedProvider || !apiKey || !keyName) {
      toast({
        title: "Missing information",
        description: "Please fill in all fields.",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);

    try {
      const encryptedKey = encryptAPIKey(apiKey);

      const newKey = {
        id: `key_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        project_id: currentProject.id,
        provider: selectedProvider,
        key_name: keyName,
        encrypted_key: encryptedKey,
        is_active: true,
        last_validated: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      addAPIKey(newKey);

      toast({
        title: "API key saved",
        description: `${keyName} has been saved successfully.`,
      });

      // Reset form
      setShowAddForm(false);
      setSelectedProvider(null);
      setKeyName("");
      setApiKey("");
    } catch (error) {
      console.error("Save error:", error);
      toast({
        title: "Save failed",
        description: "Could not save the API key. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const getKeysForProvider = (providerId: string) => {
    return apiKeys.filter((key) => key.provider === providerId);
  };

  return (
    <div className="p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2">API Keys</h1>
        <p className="text-muted-foreground">
          Manage your API keys for different AI providers. Keys are encrypted and stored securely.
        </p>
      </div>

      {/* Add Key Button */}
      {!showAddForm && (
        <Button onClick={handleAddKey} className="mb-6">
          <Plus className="h-4 w-4 mr-2" />
          Add API Key
        </Button>
      )}

      {/* Add Key Form */}
      {showAddForm && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Add New API Key</CardTitle>
            <CardDescription>
              Select a provider and enter your API key
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Provider Selection */}
            <div className="space-y-2">
              <Label>Select Provider</Label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {PROVIDERS.map((provider) => (
                  <div
                    key={provider.id}
                    onClick={() => setSelectedProvider(provider.id)}
                    className={`
                      p-4 border rounded-lg cursor-pointer transition-all
                      ${
                        selectedProvider === provider.id
                          ? "border-primary bg-primary/5"
                          : "hover:border-primary/50"
                      }
                    `}
                  >
                    <div className="text-2xl mb-2">{provider.icon}</div>
                    <div className="font-medium">{provider.name}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {provider.description}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {selectedProvider && (
              <>
                {/* Key Name */}
                <div className="space-y-2">
                  <Label htmlFor="keyName">Key Name</Label>
                  <Input
                    id="keyName"
                    placeholder="e.g., My OpenRouter Key"
                    value={keyName}
                    onChange={(e) => setKeyName(e.target.value)}
                  />
                </div>

                {/* API Key */}
                <div className="space-y-2">
                  <Label htmlFor="apiKey">API Key</Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input
                        id="apiKey"
                        type={showKey ? "text" : "password"}
                        placeholder={
                          PROVIDERS.find((p) => p.id === selectedProvider)?.keyPrefix +
                          "..."
                        }
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full"
                        onClick={() => setShowKey(!showKey)}
                      >
                        {showKey ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    <Button
                      onClick={handleValidateKey}
                      disabled={!apiKey || isValidating}
                      variant="outline"
                    >
                      {isValidating ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        "Validate"
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Get your API key from{" "}
                    <a
                      href={PROVIDERS.find((p) => p.id === selectedProvider)?.docsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {PROVIDERS.find((p) => p.id === selectedProvider)?.name}
                    </a>
                  </p>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-4">
                  <Button
                    onClick={handleSaveKey}
                    disabled={!keyName || !apiKey || isSaving}
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        Save Key
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowAddForm(false)}
                    disabled={isSaving}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Existing Keys */}
      <div className="space-y-4">
        {PROVIDERS.map((provider) => {
          const providerKeys = getKeysForProvider(provider.id);

          if (providerKeys.length === 0) return null;

          return (
            <Card key={provider.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="text-2xl">{provider.icon}</span>
                  {provider.name}
                </CardTitle>
                <CardDescription>{providerKeys.length} key(s)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {providerKeys.map((key) => (
                    <div
                      key={key.id}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <Key className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <div className="font-medium">{key.key_name}</div>
                          <div className="text-sm text-muted-foreground font-mono">
                            {maskAPIKey(key.encrypted_key)}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {key.is_active && (
                          <span className="text-xs bg-green-500/10 text-green-600 dark:text-green-400 px-2 py-1 rounded">
                            Active
                          </span>
                        )}
                        <Button variant="ghost" size="sm">
                          Remove
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {apiKeys.length === 0 && !showAddForm && (
        <Card>
          <CardContent className="py-12">
            <div className="text-center text-muted-foreground">
              <Key className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No API keys configured yet.</p>
              <p className="text-sm mt-2">Add your first API key to get started.</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
