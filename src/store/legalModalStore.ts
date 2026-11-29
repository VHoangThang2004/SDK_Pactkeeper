import { create } from 'zustand';
import { parseLegalHash, type LegalDocId } from '../data/legalPolicies';

interface LegalModalState {
  activeDoc: LegalDocId | null;
  openLegal: (doc: LegalDocId) => void;
  closeLegal: () => void;
  syncFromHash: (hash: string) => void;
}

export const useLegalModalStore = create<LegalModalState>((set) => ({
  activeDoc: typeof window !== 'undefined' ? parseLegalHash(window.location.hash) : null,

  openLegal: (doc) => {
    set({ activeDoc: doc });
    if (typeof window !== 'undefined') {
      const targetHash = `#legal/${doc}`;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${targetHash}`);
      }
    }
  },

  closeLegal: () => {
    set({ activeDoc: null });
    if (typeof window !== 'undefined' && parseLegalHash(window.location.hash)) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    }
  },

  syncFromHash: (hash) => {
    set({ activeDoc: parseLegalHash(hash) });
  },
}));
