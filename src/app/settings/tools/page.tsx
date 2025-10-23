"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Wrench } from "lucide-react";
import {
  BUILTIN_TOOLS,
  getToolsByCategory,
  getToolCategories,
  getCategoryDisplayName,
  getCategoryDescription,
  getCategoryIcon,
} from "@/lib/tools/builtin-tools";

export default function ToolsPage() {
  const categories = getToolCategories();

  return (
    <div className="p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2 flex items-center gap-2">
          <Wrench className="h-6 w-6" />
          Built-in Tools
        </h1>
        <p className="text-muted-foreground">
          Available tools that agents can use to interact with your project.
        </p>
      </div>

      {/* Summary Card */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Tools Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">{BUILTIN_TOOLS.length}</div>
              <div className="text-sm text-muted-foreground">Total Tools</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">{categories.length}</div>
              <div className="text-sm text-muted-foreground">Categories</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">
                {getToolsByCategory("file_management").length}
              </div>
              <div className="text-sm text-muted-foreground">File Tools</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">
                {getToolsByCategory("context").length}
              </div>
              <div className="text-sm text-muted-foreground">Context Tools</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tools by Category */}
      <div className="space-y-6">
        {categories.map((category) => {
          const tools = getToolsByCategory(category);
          const icon = getCategoryIcon(category);
          const displayName = getCategoryDisplayName(category);
          const description = getCategoryDescription(category);

          return (
            <Card key={category}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="text-2xl">{icon}</span>
                  {displayName}
                </CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {tools.map((tool) => (
                    <div
                      key={tool.id}
                      className="p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-medium font-mono text-sm">{tool.name}</h4>
                          <p className="text-sm text-muted-foreground mt-1">
                            {tool.description}
                          </p>
                        </div>
                      </div>

                      {/* Parameters */}
                      <div className="mt-3">
                        <div className="text-xs font-medium text-muted-foreground mb-2">
                          Parameters:
                        </div>
                        <div className="space-y-1">
                          {Object.entries(tool.input_schema).map(([key, value]: [string, any]) => (
                            <div
                              key={key}
                              className="text-xs font-mono bg-muted px-2 py-1 rounded inline-block mr-2"
                            >
                              <span className="text-primary">{key}</span>
                              <span className="text-muted-foreground">: {value.type}</span>
                              {value.optional && (
                                <span className="text-muted-foreground"> (optional)</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Info Card */}
      <Card className="mt-6 border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="text-base">💡 About Tools</CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-2">
          <p>
            <strong>Tools</strong> are functions that AI agents can call to perform specific tasks:
          </p>
          <ul className="list-disc list-inside space-y-1 text-muted-foreground">
            <li>Each agent can select which tools are available to it</li>
            <li>Tools help agents interact with files, context, and external services</li>
            <li>Some tools delegate work to specialized subagents</li>
            <li>You can create custom tools in the Custom Tools section</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
