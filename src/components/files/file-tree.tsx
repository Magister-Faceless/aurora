"use client";

import { useState, useEffect } from "react";
import { ChevronRight, ChevronDown, File, Folder, FolderOpen, Plus, MoreVertical, FilePlus, FolderPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useFileStore } from "@/store/file-store";
import { CreateFileDialog } from "./create-file-dialog";
import { CreateFolderDialog } from "./create-folder-dialog";

interface FileNode {
  id: string;
  name: string;
  type: "file" | "folder";
  path: string;
  children?: FileNode[];
}

interface FileTreeProps {
  projectId: string;
  onFileSelect?: (file: FileNode) => void;
}

export function FileTree({ projectId, onFileSelect }: FileTreeProps) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(["/"]));
  const [showCreateFile, setShowCreateFile] = useState(false);
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const { files, openFile, selectedItemId, setSelectedItem } = useFileStore();

  // Mock data - will be replaced with actual file service
  const mockFiles: FileNode[] = [
    {
      id: "1",
      name: "src",
      type: "folder",
      path: "/src",
      children: [
        { id: "2", name: "index.ts", type: "file", path: "/src/index.ts" },
        { id: "3", name: "utils.ts", type: "file", path: "/src/utils.ts" },
      ],
    },
    {
      id: "4",
      name: "README.md",
      type: "file",
      path: "/README.md",
    },
  ];

  const toggleFolder = (path: string) => {
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  };

  const handleFileClick = (file: FileNode) => {
    if (file.type === "file") {
      setSelectedItem(file.id, "file");
      // Find the actual file in the store and open it
      const actualFile = files.find(f => f.id === file.id);
      if (actualFile) {
        openFile(actualFile);
      }
      onFileSelect?.(file);
    } else {
      toggleFolder(file.path);
      setSelectedItem(file.id, "folder");
    }
  };

  const renderNode = (node: FileNode, depth: number = 0) => {
    const isExpanded = expandedFolders.has(node.path);
    const isSelected = selectedItemId === node.id;
    const isFolder = node.type === "folder";

    return (
      <div key={node.id}>
        <div
          className={`
            flex items-center gap-1 px-2 py-1 cursor-pointer hover:bg-accent rounded-sm
            ${isSelected ? "bg-accent" : ""}
          `}
          style={{ paddingLeft: `${depth * 12 + 8}px` }}
          onClick={() => handleFileClick(node)}
        >
          {isFolder && (
            <span className="flex-shrink-0">
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </span>
          )}
          
          <span className="flex-shrink-0">
            {isFolder ? (
              isExpanded ? (
                <FolderOpen className="h-4 w-4 text-blue-500" />
              ) : (
                <Folder className="h-4 w-4 text-blue-500" />
              )
            ) : (
              <File className="h-4 w-4 text-muted-foreground" />
            )}
          </span>

          <span className="flex-1 text-sm truncate">{node.name}</span>

          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e: React.MouseEvent) => e.stopPropagation()}>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 opacity-0 group-hover:opacity-100"
              >
                <MoreVertical className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Rename</DropdownMenuItem>
              <DropdownMenuItem>Duplicate</DropdownMenuItem>
              <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {isFolder && isExpanded && node.children && (
          <div>
            {node.children.map((child) => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between p-2 border-b">
        <span className="text-sm font-medium">Files</span>
        <div className="flex gap-1">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-6 w-6" 
            title="New File"
            onClick={() => setShowCreateFile(true)}
          >
            <FilePlus className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-6 w-6" 
            title="New Folder"
            onClick={() => setShowCreateFolder(true)}
          >
            <FolderPlus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-1">
        {mockFiles.length === 0 ? (
          <div className="text-center py-8 text-sm text-muted-foreground">
            <Folder className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>No files yet</p>
            <p className="text-xs mt-1">Create your first file</p>
          </div>
        ) : (
          mockFiles.map((node) => renderNode(node))
        )}
      </div>

      <CreateFileDialog
        open={showCreateFile}
        onOpenChange={setShowCreateFile}
      />

      <CreateFolderDialog
        open={showCreateFolder}
        onOpenChange={setShowCreateFolder}
      />
    </div>
  );
}
