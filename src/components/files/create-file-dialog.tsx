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
import { FileType } from "@/lib/db/schemas";

interface CreateFileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  parentFolderId?: string | null;
  parentPath?: string;
}

// Detect file type from extension
const detectFileType = (filename: string): FileType => {
  const ext = filename.split(".").pop()?.toLowerCase();
  const typeMap: Record<string, FileType> = {
    js: "javascript",
    jsx: "javascript",
    ts: "typescript",
    tsx: "typescript",
    py: "python",
    html: "html",
    htm: "html",
    css: "css",
    scss: "css",
    sass: "css",
    json: "json",
    yaml: "yaml",
    yml: "yaml",
    xml: "xml",
    md: "markdown",
    txt: "text",
  };
  return typeMap[ext || ""] || "other";
};

export function CreateFileDialog({
  open,
  onOpenChange,
  parentFolderId = null,
  parentPath = "/",
}: CreateFileDialogProps) {
  const [fileName, setFileName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const { addFile } = useFileStore();
  const { currentProject } = useProjectStore();
  const { toast } = useToast();

  const handleCreate = async () => {
    if (!fileName.trim()) {
      toast({
        title: "Invalid name",
        description: "Please enter a file name.",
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
      const fileType = detectFileType(fileName);
      const filePath = parentPath === "/" ? `/${fileName}` : `${parentPath}/${fileName}`;
      
      const newFile = {
        id: `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        project_id: currentProject.id,
        name: fileName,
        type: fileType,
        content: "",
        path: filePath,
        parent_folder_id: parentFolderId,
        size: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      addFile(newFile);

      toast({
        title: "File created",
        description: `${fileName} has been created successfully.`,
      });

      setFileName("");
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to create file:", error);
      toast({
        title: "Creation failed",
        description: "Failed to create the file. Please try again.",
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
          <DialogTitle>Create New File</DialogTitle>
          <DialogDescription>
            Create a new file in {parentPath === "/" ? "root" : parentPath}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="fileName">File Name</Label>
            <Input
              id="fileName"
              placeholder="example.ts"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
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
          <Button onClick={handleCreate} disabled={isCreating || !fileName.trim()}>
            {isCreating ? "Creating..." : "Create File"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
