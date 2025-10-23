"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Save, ArrowLeft, Users, AlertCircle } from "lucide-react";
import { useAgentStore } from "@/store/agent-store";
import { useProjectStore } from "@/store/project-store";
import { useAPIKeyStore } from "@/store/api-key-store";
import { useToast } from "@/hooks/use-toast";
import { fetchOpenRouterModels, groupModelsByProvider, type OpenRouterModel } from "@/lib/openrouter/client";
import { decryptAPIKey } from "@/lib/crypto/encryption";
import { ToolSelector } from "@/components/settings/tool-selector";

export default function SubagentConfigPage() {
  const router = useRouter();
  const params = useParams();
  const subagentId = params.id as string;
  const isNew = subagentId === "new";

  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [models, setModels] = useState<OpenRouterModel[]>([]);
  const [groupedModels, setGroupedModels] = useState<Record<string, OpenRouterModel[]>>({});

  // Form state
  const [name, setName] = useState("");
  const [selectedModel, setSelectedModel] = useState("");
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState<number | undefined>(undefined);
  const [systemPrompt, setSystemPrompt] = useState("");
  const [enabled, setEnabled] = useState(true);
  const [selectedTools, setSelectedTools] = useState<string[]>([]);

  const { currentProject } = useProjectStore();
  const { agents, addAgent, updateAgent } = useAgentStore();
  const { getActiveKeyForProvider } = useAPIKeyStore();
  const { toast } = useToast();

  const subagent = !isNew ? agents.find((a) => a.id === subagentId) : null;

  // Load models from OpenRouter
  useEffect(() => {
    const loadModels = async () => {
      const apiKey = getActiveKeyForProvider("openrouter");

      if (!apiKey) {
        return;
      }

      setIsLoading(true);
      try {
        const decryptedKey = decryptAPIKey(apiKey.encrypted_key);
        const fetchedModels = await fetchOpenRouterModels(decryptedKey);
        setModels(fetchedModels);
        setGroupedModels(groupModelsByProvider(fetchedModels));
      } catch (error) {
        console.error("Failed to load models:", error);
        toast({
          title: "Failed to load models",
          description: "Could not fetch models from OpenRouter. Please check your API key.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadModels();
  }, [getActiveKeyForProvider, toast]);

  // Load existing subagent configuration
  useEffect(() => {
    if (subagent) {
      setName(subagent.name);
      setSelectedModel(subagent.model);
      setTemperature(subagent.settings.temperature);
      setMaxTokens(subagent.settings.max_tokens);
      setSystemPrompt(subagent.settings.system_prompt || "");
      setEnabled((subagent as any).enabled !== false);
      setSelectedTools(subagent.selected_tools || []);
    } else if (isNew) {
      // Set default values for new subagent
      setName("");
      setSelectedModel("");
      setTemperature(0.7);
      setMaxTokens(undefined);
      setSystemPrompt("");
      setEnabled(true);
      setSelectedTools(["read_file", "write_file"]);
    }
  }, [subagent, isNew]);

  const handleSave = async () => {
    if (!currentProject) {
      toast({
        title: "No project selected",
        description: "Please select a project first.",
        variant: "destructive",
      });
      return;
    }

    if (!name.trim()) {
      toast({
        title: "Name required",
        description: "Please enter a name for the subagent.",
        variant: "destructive",
      });
      return;
    }

    if (!selectedModel) {
      toast({
        title: "Model required",
        description: "Please select a model.",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);

    try {
      const agentData = {
        project_id: currentProject.id,
        name: name.trim(),
        type: "subagent" as const,
        provider: "openrouter",
        model: selectedModel,
        settings: {
          temperature,
          max_tokens: maxTokens,
          system_prompt: systemPrompt,
        },
        selected_tools: selectedTools,
        enabled,
        updated_at: new Date().toISOString(),
      };

      if (isNew) {
        // Create new
        const newId = `agent_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        addAgent({
          id: newId,
          ...agentData,
          created_at: new Date().toISOString(),
        } as any);

        toast({
          title: "Subagent created",
          description: `${name} has been created successfully.`,
        });

        router.push("/settings/subagents");
      } else {
        // Update existing
        updateAgent(subagentId, agentData as any);

        toast({
          title: "Configuration saved",
          description: "Subagent configuration has been saved successfully.",
        });
      }
    } catch (error) {
      console.error("Save error:", error);
      toast({
        title: "Save failed",
        description: "Could not save the configuration. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const apiKey = getActiveKeyForProvider("openrouter");

  if (!apiKey) {
    return (
      <div className="p-6 max-w-4xl">
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <AlertCircle className="h-12 w-12 mx-auto mb-4 text-amber-500" />
              <h3 className="text-lg font-semibold mb-2">OpenRouter API Key Required</h3>
              <p className="text-muted-foreground mb-4">
                Please add an OpenRouter API key in the API Keys settings to configure subagents.
              </p>
              <Button asChild>
                <a href="/settings/api-keys">Go to API Keys</a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl">
      {/* Header */}
      <div className="mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/settings/subagents")}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Subagents
        </Button>

        <h1 className="text-2xl font-bold mb-2 flex items-center gap-2">
          <Users className="h-6 w-6" />
          {isNew ? "Create New Subagent" : `Configure ${name}`}
        </h1>
        <p className="text-muted-foreground">
          {isNew
            ? "Set up a specialized AI subagent for specific tasks."
            : "Update the configuration for this subagent."}
        </p>
      </div>

      <div className="space-y-6">
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
            <CardDescription>Name and enable/disable this subagent</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Subagent Name</Label>
              <Input
                id="name"
                placeholder="e.g., Code Analysis Expert"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                A descriptive name for this subagent's purpose
              </p>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="enabled"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                className="w-4 h-4"
              />
              <Label htmlFor="enabled" className="cursor-pointer">
                Enable this subagent
              </Label>
            </div>
            <p className="text-xs text-muted-foreground">
              Disabled subagents are not available to the orchestrator (saves context window)
            </p>
          </CardContent>
        </Card>

        {/* Model Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Model Selection</CardTitle>
            <CardDescription>Choose the AI model for this subagent</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="model">Model</Label>
                  <select
                    id="model"
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="w-full px-3 py-2 border rounded-md bg-background"
                  >
                    <option value="">Select a model...</option>
                    {Object.entries(groupedModels).map(([provider, providerModels]) => (
                      <optgroup key={provider} label={provider.toUpperCase()}>
                        {providerModels.map((model) => (
                          <option key={model.id} value={model.id}>
                            {model.name} - ${model.pricing.prompt}/1M tokens
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  <p className="text-xs text-muted-foreground">
                    Choose a model suited for this subagent's task
                  </p>
                </div>

                {selectedModel && (
                  <div className="p-3 bg-muted rounded-lg text-sm">
                    <div className="font-medium mb-1">Selected Model</div>
                    <div className="text-muted-foreground">{selectedModel}</div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* Model Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Model Settings</CardTitle>
            <CardDescription>Fine-tune the behavior of this subagent</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Temperature */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="temperature">Temperature</Label>
                <span className="text-sm text-muted-foreground">{temperature}</span>
              </div>
              <input
                id="temperature"
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                Lower = more focused, Higher = more creative
              </p>
            </div>

            {/* Max Tokens */}
            <div className="space-y-2">
              <Label htmlFor="maxTokens">Max Tokens (Optional)</Label>
              <Input
                id="maxTokens"
                type="number"
                placeholder="Leave empty for model default"
                value={maxTokens || ""}
                onChange={(e) =>
                  setMaxTokens(e.target.value ? parseInt(e.target.value) : undefined)
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* System Prompt */}
        <Card>
          <CardHeader>
            <CardTitle>System Prompt</CardTitle>
            <CardDescription>
              Define this subagent's expertise and behavior
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              rows={10}
              className="font-mono text-sm"
              placeholder="You are an expert in..."
            />
            <p className="text-xs text-muted-foreground mt-2">
              Describe the subagent's role, expertise, and how it should behave
            </p>
          </CardContent>
        </Card>

        {/* Tool Selection */}
        <ToolSelector
          selectedTools={selectedTools}
          onChange={setSelectedTools}
        />

        {/* Save Button */}
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => router.push("/settings/subagents")}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving || !name.trim() || !selectedModel}>
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                {isNew ? "Create Subagent" : "Save Changes"}
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
