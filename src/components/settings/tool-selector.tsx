"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Check, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  BUILTIN_TOOLS,
  getToolsByCategory,
  getToolCategories,
  getCategoryDisplayName,
  getCategoryIcon,
} from "@/lib/tools/builtin-tools";

interface ToolSelectorProps {
  selectedTools: string[];
  onChange: (tools: string[]) => void;
  includeCustomTools?: boolean;
}

export function ToolSelector({
  selectedTools,
  onChange,
  includeCustomTools = false,
}: ToolSelectorProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(getToolCategories())
  );

  const categories = getToolCategories();

  const toggleCategory = (category: string) => {
    const next = new Set(expandedCategories);
    if (next.has(category)) {
      next.delete(category);
    } else {
      next.add(category);
    }
    setExpandedCategories(next);
  };

  const toggleTool = (toolId: string) => {
    if (selectedTools.includes(toolId)) {
      onChange(selectedTools.filter((id) => id !== toolId));
    } else {
      onChange([...selectedTools, toolId]);
    }
  };

  const selectAllInCategory = (category: string) => {
    const categoryTools = getToolsByCategory(category);
    const categoryToolIds = categoryTools.map((t) => t.id);
    const allSelected = categoryToolIds.every((id) => selectedTools.includes(id));

    if (allSelected) {
      // Deselect all in category
      onChange(selectedTools.filter((id) => !categoryToolIds.includes(id)));
    } else {
      // Select all in category
      const newSelection = new Set([...selectedTools, ...categoryToolIds]);
      onChange(Array.from(newSelection));
    }
  };

  const selectAll = () => {
    if (selectedTools.length === BUILTIN_TOOLS.length) {
      onChange([]);
    } else {
      onChange(BUILTIN_TOOLS.map((t) => t.id));
    }
  };

  const filteredCategories = categories.map((category) => {
    const tools = getToolsByCategory(category).filter((tool) =>
      searchQuery
        ? tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          tool.description.toLowerCase().includes(searchQuery.toLowerCase())
        : true
    );
    return { category, tools };
  }).filter((c) => c.tools.length > 0);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Tool Selection</CardTitle>
            <CardDescription>
              Choose which tools are available to this agent
            </CardDescription>
          </div>
          <div className="text-sm text-muted-foreground">
            {selectedTools.length} / {BUILTIN_TOOLS.length} selected
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search and Actions */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search tools..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button variant="outline" size="sm" onClick={selectAll}>
            {selectedTools.length === BUILTIN_TOOLS.length ? "Deselect All" : "Select All"}
          </Button>
        </div>

        {/* Tools by Category */}
        <div className="space-y-3">
          {filteredCategories.map(({ category, tools }) => {
            const isExpanded = expandedCategories.has(category);
            const icon = getCategoryIcon(category);
            const displayName = getCategoryDisplayName(category);
            const categoryToolIds = tools.map((t) => t.id);
            const allSelected = categoryToolIds.every((id) => selectedTools.includes(id));
            const someSelected = categoryToolIds.some((id) => selectedTools.includes(id));

            return (
              <div key={category} className="border rounded-lg">
                {/* Category Header */}
                <div
                  className="flex items-center justify-between p-3 cursor-pointer hover:bg-accent/50 transition-colors"
                  onClick={() => toggleCategory(category)}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{icon}</span>
                    <span className="font-medium">{displayName}</span>
                    <span className="text-sm text-muted-foreground">
                      ({tools.length} tools)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        selectAllInCategory(category);
                      }}
                      className="h-7 text-xs"
                    >
                      {allSelected ? "Deselect All" : "Select All"}
                    </Button>
                    <div
                      className={cn(
                        "w-5 h-5 rounded border-2 flex items-center justify-center transition-colors",
                        allSelected
                          ? "bg-primary border-primary"
                          : someSelected
                          ? "bg-primary/50 border-primary"
                          : "border-muted-foreground"
                      )}
                    >
                      {(allSelected || someSelected) && (
                        <Check className="h-3 w-3 text-primary-foreground" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Tools List */}
                {isExpanded && (
                  <div className="border-t p-2 space-y-1">
                    {tools.map((tool) => {
                      const isSelected = selectedTools.includes(tool.id);

                      return (
                        <div
                          key={tool.id}
                          onClick={() => toggleTool(tool.id)}
                          className={cn(
                            "flex items-start gap-3 p-3 rounded-md cursor-pointer transition-colors",
                            isSelected
                              ? "bg-primary/10 hover:bg-primary/15"
                              : "hover:bg-accent"
                          )}
                        >
                          <div
                            className={cn(
                              "w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors",
                              isSelected
                                ? "bg-primary border-primary"
                                : "border-muted-foreground"
                            )}
                          >
                            {isSelected && (
                              <Check className="h-3 w-3 text-primary-foreground" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium font-mono text-sm">{tool.name}</div>
                            <div className="text-xs text-muted-foreground mt-1">
                              {tool.description}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {filteredCategories.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <p>No tools found matching "{searchQuery}"</p>
          </div>
        )}

        {/* Info */}
        <div className="text-xs text-muted-foreground bg-muted p-3 rounded-lg">
          💡 <strong>Tip:</strong> Only selected tools will be available to this agent. Limiting
          tools helps conserve the context window and improves performance.
        </div>
      </CardContent>
    </Card>
  );
}
