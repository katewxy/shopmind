import { create } from 'zustand';
import type { GeneratedListing } from '@/lib/types/product';
import type { CustomerMessage } from '@/lib/types/message';
import { MESSAGES } from '@/lib/mock/messages';

type ActiveModule = 'chat' | 'content' | 'customer-service';

interface ShopStore {
  activeModule: ActiveModule;
  setActiveModule: (m: ActiveModule) => void;

  selectedProductIds: Set<string>;
  toggleProduct: (id: string) => void;
  selectAllProducts: (ids: string[]) => void;
  clearSelection: () => void;

  generatedListings: GeneratedListing[];
  setGeneratedListings: (listings: GeneratedListing[]) => void;
  appendListings: (listings: GeneratedListing[]) => void;

  messages: CustomerMessage[];
  updateMessage: (id: string, updates: Partial<CustomerMessage>) => void;
}

export const useShopStore = create<ShopStore>((set) => ({
  activeModule: 'chat',
  setActiveModule: (m) => set({ activeModule: m }),

  selectedProductIds: new Set(),
  toggleProduct: (id) =>
    set((s) => {
      const next = new Set(s.selectedProductIds);
      next.has(id) ? next.delete(id) : next.add(id);
      return { selectedProductIds: next };
    }),
  selectAllProducts: (ids) => set({ selectedProductIds: new Set(ids) }),
  clearSelection: () => set({ selectedProductIds: new Set() }),

  generatedListings: [],
  setGeneratedListings: (listings) => set({ generatedListings: listings }),
  appendListings: (listings) =>
    set((s) => ({ generatedListings: [...s.generatedListings, ...listings] })),

  messages: MESSAGES,
  updateMessage: (id, updates) =>
    set((s) => ({
      messages: s.messages.map((m) => (m.id === id ? { ...m, ...updates } : m)),
    })),
}));
