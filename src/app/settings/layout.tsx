"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { 
  Settings, 
  Bot, 
  Users, 
  Wrench, 
  Sparkles, 
  Key,
  ChevronLeft 
} from "lucide-react";
import { cn } from "@/lib/utils";

const settingsSections = [
  {
    name: "Agent",
    href: "/settings/agent",
    icon: Bot,
    description: "Configure main orchestrator agent",
  },
  {
    name: "Subagents",
    href: "/settings/subagents",
    icon: Users,
    description: "Manage specialized subagents",
  },
  {
    name: "Tools",
    href: "/settings/tools",
    icon: Wrench,
    description: "Built-in tools registry",
  },
  {
    name: "Custom Tools",
    href: "/settings/custom-tools",
    icon: Sparkles,
    description: "Create dynamic custom tools",
  },
  {
    name: "API Keys",
    href: "/settings/api-keys",
    icon: Key,
    description: "Manage API keys",
  },
];

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="h-14 border-b flex items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ChevronLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            <h1 className="text-lg font-semibold">Settings</h1>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <div className="w-64 border-r bg-muted/30 overflow-y-auto">
          <nav className="p-4 space-y-1">
            {settingsSections.map((section) => {
              const Icon = section.icon;
              const isActive = pathname === section.href || pathname?.startsWith(section.href + "/");

              return (
                <Link key={section.href} href={section.href}>
                  <div
                    className={cn(
                      "flex items-start gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-accent"
                    )}
                  >
                    <Icon className="h-5 w-5 mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm">{section.name}</div>
                      <div
                        className={cn(
                          "text-xs mt-0.5",
                          isActive
                            ? "text-primary-foreground/80"
                            : "text-muted-foreground"
                        )}
                      >
                        {section.description}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
