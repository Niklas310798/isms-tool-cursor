import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Verbund {
  id: string;
  name: string;
  description?: string;
  scope?: string;
  isDefault?: boolean;
  informationsverbund?: {
    id: string;
    name: string;
  };
}

interface VerbundStore {
  currentVerbund: Verbund | null;
  setCurrentVerbund: (verbund: Verbund) => void;
}

export const useVerbundStore = create<VerbundStore>()(
  persist(
    (set) => ({
      currentVerbund: null,
      setCurrentVerbund: (verbund) => set({ currentVerbund: verbund }),
    }),
    {
      name: 'verbund-storage',
    }
  )
);

