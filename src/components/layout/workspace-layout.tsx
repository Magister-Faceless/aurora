"use client";

import { useState } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { Sidebar } from "./sidebar";
import { MainPanel } from "./main-panel";
import { RightPanel } from "./right-panel";
import { Header } from "./header";

export function WorkspaceLayout() {
  const [leftPanelCollapsed, setLeftPanelCollapsed] = useState(false);
  const [rightPanelCollapsed, setRightPanelCollapsed] = useState(false);

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <Header />

      {/* Main Workspace */}
      <div className="flex-1 overflow-hidden">
        <PanelGroup direction="horizontal">
          {/* Left Sidebar */}
          {!leftPanelCollapsed && (
            <>
              <Panel
                defaultSize={20}
                minSize={15}
                maxSize={30}
                className="bg-muted/30"
              >
                <Sidebar onCollapse={() => setLeftPanelCollapsed(true)} />
              </Panel>
              <PanelResizeHandle className="w-1 bg-border hover:bg-primary/50 transition-colors" />
            </>
          )}

          {/* Main Content Area */}
          <Panel minSize={30}>
            <MainPanel
              onToggleLeftSidebar={() => setLeftPanelCollapsed(!leftPanelCollapsed)}
              onToggleRightPanel={() => setRightPanelCollapsed(!rightPanelCollapsed)}
            />
          </Panel>

          {/* Right Panel (AI Chat) */}
          {!rightPanelCollapsed && (
            <>
              <PanelResizeHandle className="w-1 bg-border hover:bg-primary/50 transition-colors" />
              <Panel
                defaultSize={25}
                minSize={20}
                maxSize={40}
                className="bg-muted/30"
              >
                <RightPanel onCollapse={() => setRightPanelCollapsed(true)} />
              </Panel>
            </>
          )}
        </PanelGroup>
      </div>
    </div>
  );
}
