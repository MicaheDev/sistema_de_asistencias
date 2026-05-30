import { create } from "zustand";

type PrevViewState = {
  hasPrev: boolean;
};

type PrevViewStoreActions = {
  enablePrev: () => void;
  disablePrev: () => void;
};

type PrevViewStore = PrevViewState & PrevViewStoreActions;

export const usePrevView = create<PrevViewStore>((set) => ({
  hasPrev: false,
  enablePrev: () => set(() => ({ hasPrev: true })),
  disablePrev: () => set(() => ({ hasPrev: false })),
}));
