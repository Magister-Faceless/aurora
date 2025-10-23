"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { PanelLeftOpen, PanelRightOpen, Plus, FolderOpen } from "lucide-react";
import { useProjectStore } from "@/store/project-store";
import { useFileStore } from "@/store/file-store";
import { CreateProjectDialog } from "@/components/project/create-project-dialog";
import { ProjectListDialog } from "@/components/project/project-list-dialog";
import { FileTabs } from "@/components/files/file-tabs";
import { FileEditor } from "@/components/files/file-editor";

interface MainPanelProps {
  onToggleLeftSidebar: () => void;
  onToggleRightPanel: () => void;
}

export function MainPanel({ onToggleLeftSidebar, onToggleRightPanel }: MainPanelProps) {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showListDialog, setShowListDialog] = useState(false);
  const [dbError, setDbError] = useState<Error | null>(null);
  const { currentProject, loadProjects } = useProjectStore();
  const { openFiles, activeFileId, setActiveFile, closeFile } = useFileStore();

  // Try to load projects on mount
  useEffect(() => {
    loadProjects().catch((error) => {
      console.error("Failed to load projects:", error);
      setDbError(error);
    });
  }, [loadProjects]);

  // Get the currently active file
  const activeFile = openFiles.find((f) => f.id === activeFileId);

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Tab Bar */}
      <div className="h-10 border-b flex items-center justify-between px-2">
        <div className="flex items-center gap-1 flex-1 overflow-hidden">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 flex-shrink-0"
            onClick={onToggleLeftSidebar}
            title="Toggle sidebar"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </Button>
          
          <div className="flex items-center gap-1 ml-2 flex-1 overflow-hidden">
            <FileTabs
              files={openFiles}
              activeFileId={activeFileId}
              onTabClick={setActiveFile}
              onTabClose={closeFile}
            />
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 flex-shrink-0"
          onClick={onToggleRightPanel}
          title="Toggle AI panel"
        >
          <PanelRightOpen className="h-4 w-4" />
        </Button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        {dbError ? (
          <div className="h-full flex items-center justify-center p-8">
            <div className="text-center space-y-4">
              <h2 className="text-xl font-semibold text-destructive">Database Error</h2>
              <p className="text-muted-foreground">{dbError.message}</p>
              <Button onClick={() => {
                setDbError(null);
                loadProjects().catch(setDbError);
              }}>
                Retry
              </Button>
            </div>
          </div>
        ) : !currentProject ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center">
                <Plus className="h-8 w-8 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-semibold mb-2">Welcome to Aurora</h2>
                <p className="text-muted-foreground mb-4">
                  Create or open a project to get started
                </p>
                <div className="flex gap-2 justify-center">
                  <Button onClick={() => setShowCreateDialog(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    New Project
                  </Button>
                  <Button variant="outline" onClick={() => setShowListDialog(true)}>
                    <FolderOpen className="h-4 w-4 mr-2" />
                    Open Project
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ) : activeFile ? (
          <div className="h-full">
            <FileEditor file={activeFile} />
          </div>
        ) : (
          <div className="h-full flex items-center justify-center">
            <div className="text-center space-y-4">
              <h2 className="text-xl font-semibold">{currentProject.name}</h2>
              <p className="text-muted-foreground">
                {currentProject.description || "No description"}
              </p>
              <p className="text-sm text-muted-foreground">
                Select a file from the sidebar to start editing
              </p>
            </div>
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
    </div>
  );
}
