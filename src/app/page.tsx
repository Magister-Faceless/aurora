"use client";

import { useEffect, useState } from "react";
import { WorkspaceLayout } from "@/components/layout/workspace-layout";
import { ProjectOnboarding } from "@/components/project/project-onboarding";
import { useProjectStore } from "@/store/project-store";

export default function Home() {
  const { projects, loadProjects, setCurrentProject } = useProjectStore();
  const [isLoading, setIsLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    async function initialize() {
      try {
        await loadProjects();
        setIsLoading(false);
      } catch (error) {
        console.error("Failed to load projects:", error);
        setIsLoading(false);
      }
    }
    initialize();
  }, [loadProjects]);

  useEffect(() => {
    if (!isLoading) {
      if (projects.length === 0) {
        setShowOnboarding(true);
      } else {
        // Auto-select the first project if none is selected
        setCurrentProject(projects[0].id);
      }
    }
  }, [projects, isLoading, setCurrentProject]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent mb-4"></div>
          <p className="text-muted-foreground">Loading projects...</p>
        </div>
      </div>
    );
  }

  if (showOnboarding) {
    return <ProjectOnboarding onComplete={() => setShowOnboarding(false)} />;
  }

  return <WorkspaceLayout />;
}
