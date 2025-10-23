import { create } from "zustand";
import { File, Folder } from "@/lib/db/schemas";

interface FileStore {
  // Files and folders
  files: File[];
  folders: Folder[];
  setFiles: (files: File[]) => void;
  setFolders: (folders: Folder[]) => void;
  addFile: (file: File) => void;
  addFolder: (folder: Folder) => void;
  updateFile: (id: string, data: Partial<File>) => void;
  updateFolder: (id: string, data: Partial<Folder>) => void;
  removeFile: (id: string) => void;
  removeFolder: (id: string) => void;

  // Currently open files
  openFiles: File[];
  activeFileId: string | null;
  openFile: (file: File) => void;
  closeFile: (id: string) => void;
  setActiveFile: (id: string | null) => void;

  // Selection state
  selectedItemId: string | null;
  selectedItemType: "file" | "folder" | null;
  setSelectedItem: (id: string | null, type: "file" | "folder" | null) => void;
}

export const useFileStore = create<FileStore>((set) => ({
  files: [],
  folders: [],
  openFiles: [],
  activeFileId: null,
  selectedItemId: null,
  selectedItemType: null,

  setFiles: (files) => set({ files }),
  setFolders: (folders) => set({ folders }),

  addFile: (file) =>
    set((state) => ({
      files: [...state.files, file],
    })),

  addFolder: (folder) =>
    set((state) => ({
      folders: [...state.folders, folder],
    })),

  updateFile: (id, data) =>
    set((state) => ({
      files: state.files.map((f) => (f.id === id ? { ...f, ...data } : f)),
      openFiles: state.openFiles.map((f) =>
        f.id === id ? { ...f, ...data } : f
      ),
    })),

  updateFolder: (id, data) =>
    set((state) => ({
      folders: state.folders.map((f) =>
        f.id === id ? { ...f, ...data } : f
      ),
    })),

  removeFile: (id) =>
    set((state) => ({
      files: state.files.filter((f) => f.id !== id),
      openFiles: state.openFiles.filter((f) => f.id !== id),
      activeFileId: state.activeFileId === id ? null : state.activeFileId,
    })),

  removeFolder: (id) =>
    set((state) => ({
      folders: state.folders.filter((f) => f.id !== id),
    })),

  openFile: (file) =>
    set((state) => {
      const alreadyOpen = state.openFiles.some((f) => f.id === file.id);
      return {
        openFiles: alreadyOpen ? state.openFiles : [...state.openFiles, file],
        activeFileId: file.id,
      };
    }),

  closeFile: (id) =>
    set((state) => {
      const newOpenFiles = state.openFiles.filter((f) => f.id !== id);
      return {
        openFiles: newOpenFiles,
        activeFileId:
          state.activeFileId === id
            ? newOpenFiles.length > 0
              ? newOpenFiles[newOpenFiles.length - 1].id
              : null
            : state.activeFileId,
      };
    }),

  setActiveFile: (id) => set({ activeFileId: id }),

  setSelectedItem: (id, type) =>
    set({ selectedItemId: id, selectedItemType: type }),
}));
