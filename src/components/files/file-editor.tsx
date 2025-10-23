"use client";

import { useEffect, useState, useCallback } from "react";
import { CodeEditor } from "./code-editor";
import { MarkdownEditor } from "./markdown-editor";
import { Textarea } from "@/components/ui/textarea";
import { File, FileType } from "@/lib/db/schemas";
import { useFileStore } from "@/store/file-store";
import { useToast } from "@/hooks/use-toast";

interface FileEditorProps {
  file: File;
}

// Map file types to Monaco language identifiers
const getLanguageFromType = (type: FileType): string => {
  const languageMap: Record<FileType, string> = {
    javascript: "javascript",
    typescript: "typescript",
    python: "python",
    html: "html",
    css: "css",
    json: "json",
    yaml: "yaml",
    xml: "xml",
    markdown: "markdown",
    text: "plaintext",
    other: "plaintext",
  };
  return languageMap[type] || "plaintext";
};

export function FileEditor({ file }: FileEditorProps) {
  const [content, setContent] = useState(file.content);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const { updateFile } = useFileStore();
  const { toast } = useToast();

  // Update content when file changes
  useEffect(() => {
    setContent(file.content);
    setHasUnsavedChanges(false);
  }, [file.id, file.content]);

  const handleContentChange = useCallback((newContent: string | undefined) => {
    if (newContent !== undefined) {
      setContent(newContent);
      setHasUnsavedChanges(newContent !== file.content);
    }
  }, [file.content]);

  const handleSave = useCallback(async () => {
    try {
      await updateFile(file.id, {
        content,
        updated_at: new Date().toISOString(),
      });
      setHasUnsavedChanges(false);
      toast({
        title: "File saved",
        description: `${file.name} has been saved successfully.`,
      });
    } catch (error) {
      console.error("Failed to save file:", error);
      toast({
        title: "Save failed",
        description: "Failed to save the file. Please try again.",
        variant: "destructive",
      });
    }
  }, [file.id, file.name, content, updateFile, toast]);

  // Auto-save on Ctrl/Cmd + S is handled by the editor components
  // We can also implement auto-save on blur or after a delay

  if (file.type === "markdown") {
    return (
      <div className="h-full flex flex-col">
        {hasUnsavedChanges && (
          <div className="h-6 bg-amber-500/10 border-b border-amber-500/20 flex items-center px-3 text-xs text-amber-600 dark:text-amber-400">
            Unsaved changes • Press Ctrl+S to save
          </div>
        )}
        <div className="flex-1 overflow-hidden">
          <MarkdownEditor
            value={content}
            onChange={handleContentChange}
          />
        </div>
      </div>
    );
  }

  // For code files (JS, TS, Python, HTML, CSS, JSON, etc.)
  if (["javascript", "typescript", "python", "html", "css", "json", "yaml", "xml"].includes(file.type)) {
    return (
      <div className="h-full flex flex-col">
        {hasUnsavedChanges && (
          <div className="h-6 bg-amber-500/10 border-b border-amber-500/20 flex items-center px-3 text-xs text-amber-600 dark:text-amber-400">
            Unsaved changes • Press Ctrl+S to save
          </div>
        )}
        <div className="flex-1 overflow-hidden">
          <CodeEditor
            value={content}
            language={getLanguageFromType(file.type)}
            onChange={handleContentChange}
            onSave={handleSave}
          />
        </div>
      </div>
    );
  }

  // For plain text and other files
  return (
    <div className="h-full flex flex-col">
      {hasUnsavedChanges && (
        <div className="h-6 bg-amber-500/10 border-b border-amber-500/20 flex items-center px-3 text-xs text-amber-600 dark:text-amber-400">
          Unsaved changes
        </div>
      )}
      <div className="flex-1 p-4">
        <Textarea
          value={content}
          onChange={(e) => handleContentChange(e.target.value)}
          className="h-full resize-none font-mono"
          placeholder="Start typing..."
        />
      </div>
    </div>
  );
}
