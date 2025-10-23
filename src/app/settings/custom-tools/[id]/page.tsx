"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Save, ArrowLeft, Sparkles, Plus, Trash2, Play } from "lucide-react";
import { useAgentStore } from "@/store/agent-store";
import { useProjectStore } from "@/store/project-store";
import { useToast } from "@/hooks/use-toast";

interface Parameter {
  name: string;
  type: "string" | "number" | "boolean" | "array" | "object";
  description: string;
  optional: boolean;
}

export default function CustomToolEditPage() {
  const router = useRouter();
  const params = useParams();
  const toolId = params.id as string;
  const isNew = toolId === "new";

  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [parameters, setParameters] = useState<Parameter[]>([]);
  const [executionCode, setExecutionCode] = useState("");
  const [testInput, setTestInput] = useState("");
  const [testOutput, setTestOutput] = useState("");

  const { currentProject } = useProjectStore();
  const { customTools, addCustomTool, updateCustomTool } = useAgentStore();
  const { toast } = useToast();

  const tool = !isNew ? customTools.find((t) => t.id === toolId) : null;

  // Load existing tool
  useEffect(() => {
    if (tool) {
      setName(tool.name);
      setDescription(tool.description);
      
      // Convert input_schema to parameters array
      const params: Parameter[] = Object.entries(tool.input_schema).map(
        ([key, value]: [string, any]) => ({
          name: key,
          type: value.type,
          description: value.description || "",
          optional: value.optional || false,
        })
      );
      setParameters(params);
      
      setExecutionCode(tool.execution_code);
    } else if (isNew) {
      // Set default template
      setExecutionCode(`// Tool execution code
// The 'input' parameter contains all the parameters defined above

// Example:
const { param1, param2 } = input;

// Your logic here
const result = {
  success: true,
  message: "Tool executed successfully",
  data: {
    // Your result data
  }
};

return result;`);
    }
  }, [tool, isNew]);

  const handleAddParameter = () => {
    setParameters([
      ...parameters,
      {
        name: "",
        type: "string",
        description: "",
        optional: false,
      },
    ]);
  };

  const handleRemoveParameter = (index: number) => {
    setParameters(parameters.filter((_, i) => i !== index));
  };

  const handleParameterChange = (
    index: number,
    field: keyof Parameter,
    value: any
  ) => {
    const updated = [...parameters];
    updated[index] = { ...updated[index], [field]: value };
    setParameters(updated);
  };

  const handleTest = async () => {
    setIsTesting(true);
    setTestOutput("");

    try {
      // Parse test input
      let input = {};
      if (testInput.trim()) {
        input = JSON.parse(testInput);
      }

      // Execute the code
      const func = new Function("input", executionCode);
      const result = await func(input);

      setTestOutput(JSON.stringify(result, null, 2));
      toast({
        title: "Test successful",
        description: "Tool executed without errors",
      });
    } catch (error) {
      setTestOutput(
        `Error: ${error instanceof Error ? error.message : "Unknown error"}`
      );
      toast({
        title: "Test failed",
        description: "Check the error output below",
        variant: "destructive",
      });
    } finally {
      setIsTesting(false);
    }
  };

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
        description: "Please enter a name for the tool.",
        variant: "destructive",
      });
      return;
    }

    if (!description.trim()) {
      toast({
        title: "Description required",
        description: "Please enter a description for the tool.",
        variant: "destructive",
      });
      return;
    }

    // Validate parameters
    for (const param of parameters) {
      if (!param.name.trim()) {
        toast({
          title: "Invalid parameter",
          description: "All parameters must have a name.",
          variant: "destructive",
        });
        return;
      }
    }

    setIsSaving(true);

    try {
      // Convert parameters to input_schema
      const input_schema: Record<string, any> = {};
      for (const param of parameters) {
        input_schema[param.name] = {
          type: param.type,
          description: param.description,
          optional: param.optional,
        };
      }

      const toolData = {
        project_id: currentProject.id,
        name: name.trim(),
        description: description.trim(),
        input_schema,
        execution_code: executionCode,
        updated_at: new Date().toISOString(),
      };

      if (isNew) {
        // Create new
        const newId = `tool_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        addCustomTool({
          id: newId,
          ...toolData,
          created_at: new Date().toISOString(),
        });

        toast({
          title: "Custom tool created",
          description: `${name} has been created successfully.`,
        });

        router.push("/settings/custom-tools");
      } else {
        // Update existing
        updateCustomTool(toolId, toolData);

        toast({
          title: "Custom tool updated",
          description: "Tool has been saved successfully.",
        });
      }
    } catch (error) {
      console.error("Save error:", error);
      toast({
        title: "Save failed",
        description: "Could not save the tool. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl">
      {/* Header */}
      <div className="mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/settings/custom-tools")}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Custom Tools
        </Button>

        <h1 className="text-2xl font-bold mb-2 flex items-center gap-2">
          <Sparkles className="h-6 w-6" />
          {isNew ? "Create Custom Tool" : `Edit ${name}`}
        </h1>
        <p className="text-muted-foreground">
          {isNew
            ? "Define a new custom tool with parameters and execution logic."
            : "Update the configuration for this custom tool."}
        </p>
      </div>

      <div className="space-y-6">
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
            <CardDescription>Name and description of the tool</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Tool Name</Label>
              <Input
                id="name"
                placeholder="e.g., calculate_metrics"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Use lowercase with underscores (snake_case)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe what this tool does and when to use it..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
              <p className="text-xs text-muted-foreground">
                This helps the AI understand when to use this tool
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Parameters */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Input Parameters</CardTitle>
                <CardDescription>Define the parameters this tool accepts</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={handleAddParameter}>
                <Plus className="h-4 w-4 mr-2" />
                Add Parameter
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {parameters.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No parameters defined yet.</p>
                <p className="text-sm mt-1">Add parameters to define the tool's inputs.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {parameters.map((param, index) => (
                  <div key={index} className="p-4 border rounded-lg space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs">Parameter Name</Label>
                          <Input
                            placeholder="param_name"
                            value={param.name}
                            onChange={(e) =>
                              handleParameterChange(index, "name", e.target.value)
                            }
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">Type</Label>
                          <select
                            value={param.type}
                            onChange={(e) =>
                              handleParameterChange(index, "type", e.target.value)
                            }
                            className="w-full mt-1 px-3 py-2 border rounded-md bg-background text-sm"
                          >
                            <option value="string">String</option>
                            <option value="number">Number</option>
                            <option value="boolean">Boolean</option>
                            <option value="array">Array</option>
                            <option value="object">Object</option>
                          </select>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveParameter(index)}
                        className="ml-2"
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>

                    <div>
                      <Label className="text-xs">Description</Label>
                      <Input
                        placeholder="Describe this parameter..."
                        value={param.description}
                        onChange={(e) =>
                          handleParameterChange(index, "description", e.target.value)
                        }
                        className="mt-1"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id={`optional-${index}`}
                        checked={param.optional}
                        onChange={(e) =>
                          handleParameterChange(index, "optional", e.target.checked)
                        }
                        className="w-4 h-4"
                      />
                      <Label htmlFor={`optional-${index}`} className="text-xs cursor-pointer">
                        Optional parameter
                      </Label>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Execution Code */}
        <Card>
          <CardHeader>
            <CardTitle>Execution Logic</CardTitle>
            <CardDescription>
              Write JavaScript code to implement the tool's functionality
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={executionCode}
              onChange={(e) => setExecutionCode(e.target.value)}
              rows={15}
              className="font-mono text-sm"
              placeholder="// Your code here..."
            />
            <p className="text-xs text-muted-foreground">
              The code has access to the <code className="bg-muted px-1 rounded">input</code>{" "}
              parameter containing all defined parameters.
            </p>
          </CardContent>
        </Card>

        {/* Test Tool */}
        <Card>
          <CardHeader>
            <CardTitle>Test Tool</CardTitle>
            <CardDescription>Test your tool with sample input</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Test Input (JSON)</Label>
              <Textarea
                value={testInput}
                onChange={(e) => setTestInput(e.target.value)}
                rows={4}
                className="font-mono text-sm"
                placeholder='{ "param1": "value1", "param2": 123 }'
              />
            </div>

            <Button onClick={handleTest} disabled={isTesting} variant="outline">
              {isTesting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Testing...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  Run Test
                </>
              )}
            </Button>

            {testOutput && (
              <div className="space-y-2">
                <Label>Output</Label>
                <pre className="p-3 bg-muted rounded-lg text-sm overflow-auto max-h-48">
                  {testOutput}
                </pre>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => router.push("/settings/custom-tools")}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving || !name.trim() || !description.trim()}>
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                {isNew ? "Create Tool" : "Save Changes"}
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
