"use client";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FolderTree, Search, ChevronLeft } from "lucide-react";
import { FileTree } from "@/components/files/file-tree";
import { useProjectStore } from "@/store/project-store";

interface SidebarProps {
  onCollapse: () => void;
}

export function Sidebar({ onCollapse }: SidebarProps) {
  const { currentProject } = useProjectStore();

  return (
    <div className="h-full flex flex-col">
      {/* Sidebar Header */}
      <div className="h-10 border-b flex items-center justify-between px-3">
        <span className="text-sm font-medium">Explorer</span>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={onCollapse}
          title="Collapse sidebar"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
      </div>

      {/* Sidebar Content */}
      <Tabs defaultValue="files" className="flex-1 flex flex-col">
        <TabsList className="w-full justify-start rounded-none border-b bg-transparent p-0">
          <TabsTrigger
            value="files"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
          >
            <FolderTree className="h-4 w-4 mr-2" />
            Files
          </TabsTrigger>
          <TabsTrigger
            value="search"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
          >
            <Search className="h-4 w-4 mr-2" />
            Search
          </TabsTrigger>
        </TabsList>

        <TabsContent value="files" className="flex-1 overflow-hidden mt-0">
          {currentProject ? (
            <FileTree projectId={currentProject.id} />
          ) : (
            <div className="text-sm text-muted-foreground text-center py-8 px-4">
              <FolderTree className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No project open</p>
              <p className="text-xs mt-1">Create or open a project to get started</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="search" className="flex-1 overflow-auto p-2 mt-0">
          <div className="text-sm text-muted-foreground text-center py-8">
            <Search className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>Search files and content</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
