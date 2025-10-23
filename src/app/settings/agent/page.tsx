"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Save, Bot, AlertCircle } from "lucide-react";
import { useAgentStore } from "@/store/agent-store";
import { useProjectStore } from "@/store/project-store";
import { useAPIKeyStore } from "@/store/api-key-store";
import { useToast } from "@/hooks/use-toast";
import { fetchOpenRouterModels, groupModelsByProvider, type OpenRouterModel } from "@/lib/openrouter/client";
import { decryptAPIKey } from "@/lib/crypto/encryption";
import { ToolSelector } from "@/components/settings/tool-selector";

export default function AgentConfigPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [models, setModels] = useState<OpenRouterModel[]>([]);
  const [groupedModels, setGroupedModels] = useState<Record<string, OpenRouterModel[]>>({});
  
  // Form state
  const [selectedModel, setSelectedModel] = useState("");
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState<number | undefined>(undefined);
  const [systemPrompt, setSystemPrompt] = useState("");
  const [selectedTools, setSelectedTools] = useState<string[]>([]);

  const { currentProject } = useProjectStore();
  const { getOrchestratorAgent, updateAgent, addAgent } = useAgentStore();
  const { getActiveKeyForProvider } = useAPIKeyStore();
  const { toast } = useToast();

  const orchestratorAgent = currentProject
    ? getOrchestratorAgent(currentProject.id)
    : null;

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

  // Load existing agent configuration
  useEffect(() => {
    if (orchestratorAgent) {
      setSelectedModel(orchestratorAgent.model);
      setTemperature(orchestratorAgent.settings.temperature);
      setMaxTokens(orchestratorAgent.settings.max_tokens);
      setSystemPrompt(orchestratorAgent.settings.system_prompt || "");
      setSelectedTools(orchestratorAgent.selected_tools || []);
    } else {
      // Set default system prompt
      setSystemPrompt(
        `You are Aurora, an intelligent AI project management assistant.
You help users manage their projects by:
- Creating and editing files
- Organizing project structure
- Providing coding assistance
- Managing tasks and plans
- Answering questions about the project

You have access to tools to interact with the project files and structure.
Be helpful, concise, and proactive in suggesting improvements.`
      );
      // Set default tools
      setSelectedTools([
        "read_file",
        "write_file",
        "create_file",
        "list_files",
        "write_context_note",
        "read_context_notes",
      ]);
    }
  }, [orchestratorAgent]);

  const handleSave = async () => {
    if (!currentProject) {
      toast({
        title: "No project selected",
        description: "Please select a project first.",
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
        name: "Main Orchestrator",
        type: "orchestrator" as const,
        provider: "openrouter",
        model: selectedModel,
        settings: {
          temperature,
          max_tokens: maxTokens,
          system_prompt: systemPrompt,
        },
        selected_tools: selectedTools,
        updated_at: new Date().toISOString(),
      };

      if (orchestratorAgent) {
        // Update existing
        updateAgent(orchestratorAgent.id, agentData);
      } else {
        // Create new
        addAgent({
          id: `agent_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          ...agentData,
          created_at: new Date().toISOString(),
        });
      }

      toast({
        title: "Configuration saved",
        description: "Agent configuration has been saved successfully.",
      });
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
                Please add an OpenRouter API key in the API Keys settings to configure the agent.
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
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2 flex items-center gap-2">
          <Bot className="h-6 w-6" />
          Main Orchestrator Agent
        </h1>
        <p className="text-muted-foreground">
          Configure the main AI agent that orchestrates your project management.
        </p>
      </div>

      <div className="space-y-6">
        {/* Model Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Model Selection</CardTitle>
            <CardDescription>
              Choose the AI model for your orchestrator agent
            </CardDescription>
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
                    {models.length} models available from OpenRouter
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
            <CardDescription>
              Fine-tune the behavior of your agent
            </CardDescription>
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
                Lower values make output more focused and deterministic. Higher values make it more creative.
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
              <p className="text-xs text-muted-foreground">
                Maximum number of tokens to generate in the response.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* System Prompt */}
        <Card>
          <CardHeader>
            <CardTitle>System Prompt</CardTitle>
            <CardDescription>
              Define the agent's personality and capabilities
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              rows={10}
              className="font-mono text-sm"
              placeholder="Enter system prompt..."
            />
            <p className="text-xs text-muted-foreground mt-2">
              This prompt defines how the agent behaves and what it can do.
            </p>
          </CardContent>
        </Card>

        {/* Tool Selection */}
        <ToolSelector
          selectedTools={selectedTools}
          onChange={setSelectedTools}
        />

        {/* Save Button */}
        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={isSaving || !selectedModel}>
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Configuration
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
