"use client";

import { useState } from "react";
import { useProjectStore } from "@/store/project-store";
import { openFolderDialog } from "@/lib/tauri/dialog-commands";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FolderOpen, Loader2, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ProjectOnboardingProps {
  onComplete: () => void;
}

export function ProjectOnboarding({ onComplete }: ProjectOnboardingProps) {
  const { createProject, loadProjects } = useProjectStore();
  const { toast } = useToast();

  const [projectName, setProjectName] = useState("");
  const [projectPath, setProjectPath] = useState("");
  const [description, setDescription] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const handleSelectFolder = async () => {
    try {
      const folderPath = await openFolderDialog();
      if (folderPath) {
        setProjectPath(folderPath);
        
        // Auto-fill project name from folder name
        if (!projectName) {
          const folderName = folderPath.split(/[/\\]/).pop() || "";
          setProjectName(folderName);
        }
      }
    } catch (error) {
      console.error("Failed to select folder:", error);
      toast({
        title: "Error",
        description: "Failed to open folder picker. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleCreateProject = async () => {
    if (!projectName.trim()) {
      toast({
        title: "Name required",
        description: "Please enter a project name.",
        variant: "destructive",
      });
      return;
    }

    if (!projectPath.trim()) {
      toast({
        title: "Folder required",
        description: "Please select a project folder.",
        variant: "destructive",
      });
      return;
    }

    setIsCreating(true);

    try {
      await createProject({
        name: projectName.trim(),
        rootPath: projectPath,
        description: description.trim() || undefined,
      });

      // Reload projects to update the list
      await loadProjects();

      toast({
        title: "Project created!",
        description: `${projectName} is ready to use.`,
      });

      onComplete();
    } catch (error) {
      console.error("Failed to create project:", error);
      toast({
        title: "Error",
        description: "Failed to create project. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-background via-background to-primary/5 p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 mb-4 rounded-full bg-primary/10 flex items-center justify-center">
            <Sparkles className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-3xl">Welcome to Aurora!</CardTitle>
          <CardDescription className="text-base mt-2">
            Let's set up your first project. Aurora will help you manage and build it with AI assistance.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Project Folder */}
          <div className="space-y-2">
            <Label htmlFor="folder">Project Folder *</Label>
            <div className="flex gap-2">
              <Input
                id="folder"
                placeholder="Select a folder..."
                value={projectPath}
                readOnly
                className="flex-1"
              />
              <Button onClick={handleSelectFolder} variant="outline">
                <FolderOpen className="w-4 h-4 mr-2" />
                Browse
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Choose the root folder of your project. Aurora will read and write files here.
            </p>
          </div>

          {/* Project Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Project Name *</Label>
            <Input
              id="name"
              placeholder="My Awesome Project"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Give your project a memorable name.
            </p>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              placeholder="A brief description of what this project is about..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          {/* Info Box */}
          <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
            <h4 className="font-medium text-sm mb-2">💡 What happens next?</h4>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>Aurora will remember this project location</li>
              <li>You can chat with AI about your project</li>
              <li>AI can read, write, and create files in your project</li>
              <li>All conversations and context are saved</li>
              <li>Your files stay on your computer (secure & private)</li>
            </ul>
          </div>

          {/* Create Button */}
          <Button
            onClick={handleCreateProject}
            disabled={isCreating || !projectName.trim() || !projectPath.trim()}
            className="w-full"
            size="lg"
          >
            {isCreating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating Project...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Create Project & Get Started
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
