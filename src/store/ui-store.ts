import { create } from "zustand";

interface UIStore {
  // Sidebar
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;

  // Right panel
  rightPanelOpen: boolean;
  rightPanelTab: "planner" | "context" | "tools";
  toggleRightPanel: () => void;
  setRightPanelOpen: (open: boolean) => void;
  setRightPanelTab: (tab: UIStore["rightPanelTab"]) => void;

  // Main view
  mainView: "chat" | "editor" | "split";
  setMainView: (view: UIStore["mainView"]) => void;

  // Modals
  modals: {
    createProject: boolean;
    projectSettings: boolean;
    createFile: boolean;
    createFolder: boolean;
    deleteConfirmation: boolean;
  };
  openModal: (modal: keyof UIStore["modals"]) => void;
  closeModal: (modal: keyof UIStore["modals"]) => void;

  // Theme
  theme: "light" | "dark";
  toggleTheme: () => void;
  setTheme: (theme: UIStore["theme"]) => void;
}

export const useUIStore = create<UIStore>((set) => ({
  sidebarOpen: true,
  rightPanelOpen: true,
  rightPanelTab: "planner",
  mainView: "chat",
  modals: {
    createProject: false,
    projectSettings: false,
    createFile: false,
    createFolder: false,
    deleteConfirmation: false,
  },
  theme: "light",

  toggleSidebar: () =>
    set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  toggleRightPanel: () =>
    set((state) => ({ rightPanelOpen: !state.rightPanelOpen })),

  setRightPanelOpen: (open) => set({ rightPanelOpen: open }),

  setRightPanelTab: (tab) => set({ rightPanelTab: tab }),

  setMainView: (view) => set({ mainView: view }),

  openModal: (modal) =>
    set((state) => ({
      modals: { ...state.modals, [modal]: true },
    })),

  closeModal: (modal) =>
    set((state) => ({
      modals: { ...state.modals, [modal]: false },
    })),

  toggleTheme: () =>
    set((state) => ({
      theme: state.theme === "light" ? "dark" : "light",
    })),

  setTheme: (theme) => set({ theme }),
}));
