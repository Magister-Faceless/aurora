"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useProjectStore } from "@/store/project-store";
import { ChevronDown, Plus, FolderOpen } from "lucide-react";
import { CreateProjectDialog } from "./create-project-dialog";
import { ProjectListDialog } from "./project-list-dialog";

export function ProjectSwitcher() {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showListDialog, setShowListDialog] = useState(false);
  const { currentProject } = useProjectStore();

  return (
    <>
      <div className="flex items-center gap-2">
        {currentProject ? (
          <Button
            variant="ghost"
            className="justify-between gap-2 px-3"
            onClick={() => setShowListDialog(true)}
          >
            <span className="truncate max-w-[150px]">{currentProject.name}</span>
            <ChevronDown className="h-4 w-4 opacity-50" />
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              New Project
            </Button>
            <Button variant="outline" onClick={() => setShowListDialog(true)}>
              <FolderOpen className="h-4 w-4 mr-2" />
              Open Project
            </Button>
          </div>
        )}
      </div>

      <CreateProjectDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
      />

      <ProjectListDialog
        open={showListDialog}
        onOpenChange={setShowListDialog}
      />
    </>
  );
}
