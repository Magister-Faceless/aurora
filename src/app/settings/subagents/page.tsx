"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Users, Settings, Trash2, Power, PowerOff } from "lucide-react";
import { useAgentStore } from "@/store/agent-store";
import { useProjectStore } from "@/store/project-store";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function SubagentsPage() {
  const router = useRouter();
  const { currentProject } = useProjectStore();
  const { getSubagents, updateAgent, removeAgent } = useAgentStore();
  const { toast } = useToast();

  const subagents = currentProject ? getSubagents(currentProject.id) : [];

  const handleCreateSubagent = () => {
    router.push("/settings/subagents/new");
  };

  const handleEditSubagent = (id: string) => {
    router.push(`/settings/subagents/${id}`);
  };

  const handleToggleSubagent = (id: string, currentStatus: boolean) => {
    updateAgent(id, { 
      enabled: !currentStatus,
      updated_at: new Date().toISOString(),
    } as any);

    toast({
      title: currentStatus ? "Subagent disabled" : "Subagent enabled",
      description: currentStatus
        ? "This subagent will not be available to the orchestrator."
        : "This subagent is now available to the orchestrator.",
    });
  };

  const handleDeleteSubagent = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
      removeAgent(id);
      toast({
        title: "Subagent deleted",
        description: `${name} has been removed.`,
      });
    }
  };

  return (
    <div className="p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2 flex items-center gap-2">
          <Users className="h-6 w-6" />
          Subagents
        </h1>
        <p className="text-muted-foreground">
          Create and manage specialized AI subagents for specific tasks.
        </p>
      </div>

      {/* Create Button */}
      <Button onClick={handleCreateSubagent} className="mb-6">
        <Plus className="h-4 w-4 mr-2" />
        Create New Subagent
      </Button>

      {/* Subagents List */}
      {subagents.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No subagents created yet.</p>
              <p className="text-sm mt-2">
                Create specialized subagents for code analysis, planning, research, and more.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {subagents.map((subagent) => {
            const isEnabled = (subagent as any).enabled !== false;
            const toolCount = subagent.selected_tools?.length || 0;

            return (
              <Card
                key={subagent.id}
                className={cn(
                  "transition-all",
                  !isEnabled && "opacity-60 bg-muted/50"
                )}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="flex items-center gap-2">
                        <span className="text-2xl">🤖</span>
                        {subagent.name}
                        {!isEnabled && (
                          <span className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded">
                            Disabled
                          </span>
                        )}
                      </CardTitle>
                      <CardDescription className="mt-2">
                        Model: {subagent.model}
                        <br />
                        Tools: {toolCount} selected
                        {subagent.settings.system_prompt && (
                          <>
                            <br />
                            <span className="text-xs line-clamp-2">
                              {subagent.settings.system_prompt.substring(0, 100)}...
                            </span>
                          </>
                        )}
                      </CardDescription>
                    </div>

                    {/* Status Toggle */}
                    <Button
                      variant={isEnabled ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleToggleSubagent(subagent.id, isEnabled)}
                      className="ml-4"
                    >
                      {isEnabled ? (
                        <>
                          <Power className="h-4 w-4 mr-2" />
                          ON
                        </>
                      ) : (
                        <>
                          <PowerOff className="h-4 w-4 mr-2" />
                          OFF
                        </>
                      )}
                    </Button>
                  </div>
                </CardHeader>

                <CardContent>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditSubagent(subagent.id)}
                    >
                      <Settings className="h-4 w-4 mr-2" />
                      Configure
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteSubagent(subagent.id, subagent.name)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Info Card */}
      <Card className="mt-6 border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="text-base">💡 About Subagents</CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-2">
          <p>
            <strong>Subagents</strong> are specialized AI agents that handle specific tasks:
          </p>
          <ul className="list-disc list-inside space-y-1 text-muted-foreground">
            <li>Each subagent has its own model, system prompt, and tools</li>
            <li>Disable unused subagents to conserve the orchestrator's context window</li>
            <li>Tools can delegate work to subagents for specialized processing</li>
            <li>Use different models for different tasks (e.g., GPT-4 for code, Claude for writing)</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
