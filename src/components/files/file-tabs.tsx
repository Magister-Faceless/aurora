"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { File } from "@/lib/db/schemas";
import { cn } from "@/lib/utils";

interface FileTabsProps {
  files: File[];
  activeFileId: string | null;
  onTabClick: (fileId: string) => void;
  onTabClose: (fileId: string) => void;
}

export function FileTabs({ files, activeFileId, onTabClick, onTabClose }: FileTabsProps) {
  if (files.length === 0) {
    return (
      <div className="flex items-center gap-1">
        <span className="text-sm text-muted-foreground px-2">No files open</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1 overflow-x-auto">
      {files.map((file) => (
        <div
          key={file.id}
          className={cn(
            "group flex items-center gap-1 px-3 py-1 border-r cursor-pointer hover:bg-accent/50 transition-colors",
            activeFileId === file.id && "bg-accent"
          )}
          onClick={() => onTabClick(file.id)}
        >
          <span className="text-sm truncate max-w-[150px]">{file.name}</span>
          <Button
            variant="ghost"
            size="icon"
            className="h-4 w-4 p-0 opacity-0 group-hover:opacity-100 hover:bg-destructive/20"
            onClick={(e) => {
              e.stopPropagation();
              onTabClose(file.id);
            }}
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      ))}
    </div>
  );
}
