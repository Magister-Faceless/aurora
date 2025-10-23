"use client";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageSquare, FileText, ChevronRight } from "lucide-react";
import { ChatInterface } from "@/components/chat/chat-interface";

interface RightPanelProps {
  onCollapse: () => void;
}

export function RightPanel({ onCollapse }: RightPanelProps) {
  return (
    <div className="h-full flex flex-col">
      {/* Panel Header */}
      <div className="h-10 border-b flex items-center justify-between px-3">
        <span className="text-sm font-medium">AI Assistant</span>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={onCollapse}
          title="Collapse panel"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Panel Content */}
      <Tabs defaultValue="chat" className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="w-full justify-start rounded-none border-b bg-transparent p-0 flex-shrink-0">
          <TabsTrigger
            value="chat"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            Chat
          </TabsTrigger>
          <TabsTrigger
            value="context"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
          >
            <FileText className="h-4 w-4 mr-2" />
            Context
          </TabsTrigger>
        </TabsList>

        <TabsContent value="chat" className="flex-1 overflow-hidden mt-0">
          <ChatInterface />
        </TabsContent>

        <TabsContent value="context" className="flex-1 overflow-auto p-4 mt-0">
          <div className="text-sm text-muted-foreground text-center py-8">
            <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>No context loaded</p>
            <p className="text-xs mt-1">Context will appear here during conversations</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
