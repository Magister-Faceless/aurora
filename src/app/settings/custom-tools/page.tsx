"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Sparkles, Settings, Trash2, Code } from "lucide-react";
import { useAgentStore } from "@/store/agent-store";
import { useProjectStore } from "@/store/project-store";
import { useToast } from "@/hooks/use-toast";

export default function CustomToolsPage() {
  const router = useRouter();
  const { currentProject } = useProjectStore();
  const { customTools, removeCustomTool } = useAgentStore();
  const { toast } = useToast();

  const projectTools = currentProject
    ? customTools.filter((tool) => tool.project_id === currentProject.id)
    : [];

  const handleCreateTool = () => {
    router.push("/settings/custom-tools/new");
  };

  const handleEditTool = (id: string) => {
    router.push(`/settings/custom-tools/${id}`);
  };

  const handleDeleteTool = (id: string, name: string) => {
    if (
      confirm(
        `Are you sure you want to delete "${name}"? This action cannot be undone.`
      )
    ) {
      removeCustomTool(id);
      toast({
        title: "Custom tool deleted",
        description: `${name} has been removed.`,
      });
    }
  };

  return (
    <div className="p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2 flex items-center gap-2">
          <Sparkles className="h-6 w-6" />
          Custom Tools
        </h1>
        <p className="text-muted-foreground">
          Create your own dynamic tools that agents can use to perform custom tasks.
        </p>
      </div>

      {/* Create Button */}
      <Button onClick={handleCreateTool} className="mb-6">
        <Plus className="h-4 w-4 mr-2" />
        Create Custom Tool
      </Button>

      {/* Custom Tools List */}
      {projectTools.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center text-muted-foreground">
              <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No custom tools created yet.</p>
              <p className="text-sm mt-2">
                Create custom tools to extend agent capabilities with your own logic.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {projectTools.map((tool) => {
            const paramCount = Object.keys(tool.input_schema).length;

            return (
              <Card key={tool.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="flex items-center gap-2">
                        <Code className="h-5 w-5" />
                        {tool.name}
                      </CardTitle>
                      <CardDescription className="mt-2">
                        {tool.description}
                        <br />
                        <span className="text-xs">
                          Parameters: {paramCount}
                        </span>
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <CardContent>
                  {/* Parameter Preview */}
                  {paramCount > 0 && (
                    <div className="mb-4">
                      <div className="text-xs font-medium text-muted-foreground mb-2">
                        Parameters:
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(tool.input_schema).map(([key, value]: [string, any]) => (
                          <div
                            key={key}
                            className="text-xs font-mono bg-muted px-2 py-1 rounded"
                          >
                            <span className="text-primary">{key}</span>
                            <span className="text-muted-foreground">: {value.type}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditTool(tool.id)}
                    >
                      <Settings className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteTool(tool.id, tool.name)}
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
          <CardTitle className="text-base">✨ About Custom Tools</CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-2">
          <p>
            <strong>Custom tools</strong> let you extend agent capabilities with your own logic:
          </p>
          <ul className="list-disc list-inside space-y-1 text-muted-foreground">
            <li>Define input parameters with types and descriptions</li>
            <li>Write JavaScript code to implement the tool's functionality</li>
            <li>Tools are available to all agents that select them</li>
            <li>Perfect for integrating with external APIs or custom business logic</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
