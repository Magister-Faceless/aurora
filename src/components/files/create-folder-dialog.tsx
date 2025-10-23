"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFileStore } from "@/store/file-store";
import { useProjectStore } from "@/store/project-store";
import { useToast } from "@/hooks/use-toast";

interface CreateFolderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  parentId?: string | null;
  parentPath?: string;
}

export function CreateFolderDialog({
  open,
  onOpenChange,
  parentId = null,
  parentPath = "/",
}: CreateFolderDialogProps) {
  const [folderName, setFolderName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const { addFolder } = useFileStore();
  const { currentProject } = useProjectStore();
  const { toast } = useToast();

  const handleCreate = async () => {
    if (!folderName.trim()) {
      toast({
        title: "Invalid name",
        description: "Please enter a folder name.",
        variant: "destructive",
      });
      return;
    }

    if (!currentProject) {
      toast({
        title: "No project",
        description: "Please select a project first.",
        variant: "destructive",
      });
      return;
    }

    setIsCreating(true);
    try {
      const folderPath = parentPath === "/" ? `/${folderName}` : `${parentPath}/${folderName}`;
      
      const newFolder = {
        id: `folder_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        project_id: currentProject.id,
        name: folderName,
        path: folderPath,
        parent_id: parentId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      addFolder(newFolder);

      toast({
        title: "Folder created",
        description: `${folderName} has been created successfully.`,
      });

      setFolderName("");
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to create folder:", error);
      toast({
        title: "Creation failed",
        description: "Failed to create the folder. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Folder</DialogTitle>
          <DialogDescription>
            Create a new folder in {parentPath === "/" ? "root" : parentPath}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="folderName">Folder Name</Label>
            <Input
              id="folderName"
              placeholder="my-folder"
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !isCreating) {
                  handleCreate();
                }
              }}
              autoFocus
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isCreating}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={isCreating || !folderName.trim()}>
            {isCreating ? "Creating..." : "Create Folder"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
