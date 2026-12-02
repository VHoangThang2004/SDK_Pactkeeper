import { create } from 'zustand';
import { apiClient } from '../core/network/apiClient';
import { StorageService } from '../core/services/storageService';
import { useSyncStore } from './syncStore';

export interface PlayerProfile {
  id?: string;
  playerId: string;
  username: string;
  level: number;
  experience: number;
  gems: number;
  gold: number;
  rating?: number;
  rankTier?: number;
  rankWins?: number;
  rankLosses?: number;
}

export interface TopUpPack {
  id: string;
  name: string;
  gemsAmount: number;
  priceVnd: number;
  unitDefinitionIds?: number[];
  weaponDefinitionIds?: number[];
  trinketDefinitionIds?: number[];
  unitNames?: string[];
  weaponNames?: string[];
  trinketNames?: string[];
  resolvedUnitNames?: string[];
  resolvedWeaponNames?: string[];
  resolvedTrinketNames?: string[];
  isAvailable?: boolean;
  /** Optional per-pack X2 flags if backend exposes them on TopUpPackDto */
  x2FirstTopUpUsed?: boolean;
  isX2Eligible?: boolean;
}

export interface PaymentHistory extends Record<string, unknown> {
  id?: string;
  orderCode: string;
  amount: number;
  gemsAmount: number;
  status: string;
  createdAt: string;
  confirmedAt?: string | null;
  topUpPackId?: string | null;
  checkoutUrl?: string;
}

export interface NotificationModel {
  id: string;
  type?: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface EventItemStateDto {
  eventKey: string;
  title: string;
  eventType: string;
  isEnabled: boolean;
  isTimeExpired: boolean;
  isCompleted: boolean;
  isVisible: boolean;
  remainingSeconds: number;
  startAtUtc?: string | null;
  endAtUtc?: string | null;
  cycleNumber: number;
  x2FirstTopUpUsed: boolean;
  /** Per-pack X2 usage list (pack IDs that already claimed X2 in the current cycle) */
  x2UsedPackIds?: string[] | null;
}

export interface PlayerEventsOverviewDto {
  serverTimeUtc: string;
  todayDateKey: string;
  playerLevel: number;
  playerGems: number;
  events: EventItemStateDto[];
}

export interface X2FirstTopUpState {
  event: EventItemStateDto | null;
  isEventActive: boolean;
  isEligible: boolean;
  isAllPacksUsed: boolean;
  isBackendPerPackSynced: boolean;
  usedPackIds: Set<string>;
  eligiblePackCount: number;
  totalGemPackCount: number;
  remainingSeconds: number;
  cycleNumber: number;
  endAtUtc: string | null;
  isPackEligible: (pack: TopUpPack | null | undefined) => boolean;
  isPackUsed: (pack: TopUpPack | null | undefined) => boolean;
}

const COMPLETED_PAYMENT_STATUSES = new Set(['PAID', 'CONFIRMED']);

export function getX2FirstTopUpState(
  overview: PlayerEventsOverviewDto | null,
  packs: TopUpPack[] = [],
  history: PaymentHistory[] = []
): X2FirstTopUpState {
  const event =
    overview?.events?.find((ev) => ev.eventKey === 'x2_first_topup') ?? null;
  const isEventActive = Boolean(event?.isVisible);

  const usedPackIds = new Set<string>();
  let isBackendPerPackSynced = false;

  if (Array.isArray(event?.x2UsedPackIds)) {
    // Priority 1: Authoritative per-pack list returned by GET /api/events
    isBackendPerPackSynced = true;
    for (const id of event.x2UsedPackIds) {
      if (typeof id === 'string' && id.trim().length > 0) {
        usedPackIds.add(id.trim());
      }
    }
  } else if (
    packs.some(
      (p) =>
        typeof p.x2FirstTopUpUsed === 'boolean' || typeof p.isX2Eligible === 'boolean'
    )
  ) {
    // Priority 2: Explicit per-pack flags returned on GET /api/topuppack
    isBackendPerPackSynced = true;
    for (const p of packs) {
      if (p.x2FirstTopUpUsed === true || p.isX2Eligible === false) {
        usedPackIds.add(p.id);
      }
    }
  } else if (isEventActive && history.length > 0) {
    // Priority 3: Derive per-pack first purchase from completed orders (topUpPackId) within event window
    const startMs = event?.startAtUtc ? Date.parse(event.startAtUtc) : Number.NaN;
    const endMs = event?.endAtUtc ? Date.parse(event.endAtUtc) : Number.NaN;

    for (const tx of history) {
      const normalizedStatus = (tx.status || '').trim().toUpperCase();
      if (!COMPLETED_PAYMENT_STATUSES.has(normalizedStatus)) continue;
      const packId = typeof tx.topUpPackId === 'string' ? tx.topUpPackId.trim() : '';
      if (!packId) continue;

      const txTimeMs = Date.parse(tx.confirmedAt || tx.createdAt || '');
      if (!Number.isNaN(startMs) && !Number.isNaN(txTimeMs) && txTimeMs < startMs) {
        continue;
      }
      if (!Number.isNaN(endMs) && !Number.isNaN(txTimeMs) && txTimeMs > endMs) {
        continue;
      }

      usedPackIds.add(packId);
    }
  }

  const isPackUsed = (pack: TopUpPack | null | undefined): boolean =>
    Boolean(isEventActive && pack && pack.gemsAmount > 0 && usedPackIds.has(pack.id));

  const isPackEligible = (pack: TopUpPack | null | undefined): boolean =>
    Boolean(isEventActive && pack && pack.gemsAmount > 0 && !usedPackIds.has(pack.id));

  const gemPacks = packs.filter((p) => p.gemsAmount > 0);
  const totalGemPackCount = gemPacks.length;
  const eligiblePackCount = isEventActive
    ? gemPacks.filter((p) => !usedPackIds.has(p.id)).length
    : 0;
  const isAllPacksUsed = Boolean(
    isEventActive && totalGemPackCount > 0 && eligiblePackCount === 0
  );
  const isEligible = Boolean(
    isEventActive && (totalGemPackCount === 0 ? true : eligiblePackCount > 0)
  );

  return {
    event,
    isEventActive,
    isEligible,
    isAllPacksUsed,
    isBackendPerPackSynced,
    usedPackIds,
    eligiblePackCount,
    totalGemPackCount,
    remainingSeconds: event?.remainingSeconds ?? 0,
    cycleNumber: event?.cycleNumber ?? 1,
    endAtUtc: event?.endAtUtc ?? null,
    isPackEligible,
    isPackUsed,
  };
}

export function formatEventRemaining(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  if (safe <= 0) return '0m';
  const days = Math.floor(safe / 86_400);
  const hours = Math.floor((safe % 86_400) / 3_600);
  const minutes = Math.floor((safe % 3_600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${Math.max(1, minutes)}m`;
}

const LAST_CHECKOUT_PACK_KEY = 'pactkeeper_last_checkout_pack';

export function saveLastCheckoutPack(pack: TopUpPack): void {
  try {
    sessionStorage.setItem(LAST_CHECKOUT_PACK_KEY, JSON.stringify(pack));
  } catch {
    // Ignore storage quota/privacy restrictions
  }
}

export function readLastCheckoutPack(): TopUpPack | null {
  try {
    const raw = sessionStorage.getItem(LAST_CHECKOUT_PACK_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as TopUpPack;
  } catch {
    return null;
  }
}

export function clearLastCheckoutPack(): void {
  try {
    sessionStorage.removeItem(LAST_CHECKOUT_PACK_KEY);
  } catch {
    // Ignore storage access errors
  }
}

interface PortalDataState {
  profile: PlayerProfile | null;
  profileLoaded: boolean;
  packs: TopUpPack[];
  packsLoaded: boolean;
  packsErrorStatus: number | null;
  packsErrorType: 'auth' | 'network' | 'unexpected' | null;
  history: PaymentHistory[];
  historyLoaded: boolean;
  notifications: NotificationModel[];
  notificationsLoaded: boolean;
  eventsOverview: PlayerEventsOverviewDto | null;
  eventsLoaded: boolean;
  eventsFetchedAt: number;

  fetchProfile: () => Promise<void>;
  fetchPacks: () => Promise<void>;
  fetchHistory: () => Promise<void>;
  fetchNotifications: () => Promise<void>;
  fetchEvents: () => Promise<void>;
  setHistory: (updater: PaymentHistory[] | ((prev: PaymentHistory[]) => PaymentHistory[])) => void;
  setNotifications: (
    updater: NotificationModel[] | ((prev: NotificationModel[]) => NotificationModel[])
  ) => void;
  clearUserCache: () => void;
}

export const usePortalDataStore = create<PortalDataState>((set) => ({
  profile: null,
  profileLoaded: false,
  packs: [],
  packsLoaded: false,
  packsErrorStatus: null,
  packsErrorType: null,
  history: [],
  historyLoaded: false,
  notifications: [],
  notificationsLoaded: false,
  eventsOverview: null,
  eventsLoaded: false,
  eventsFetchedAt: 0,

  fetchProfile: async () => {
    if (!StorageService.isLoggedIn()) return;
    try {
      const res = await apiClient.get<PlayerProfile>('/api/PlayerProfile');
      if (res.data) {
        const raw = res.data;
        set({
          profile: {
            id: raw.id,
            playerId: raw.playerId || StorageService.getPlayerId() || '',
            username: raw.username || StorageService.getUsername() || 'Player',
            level: raw.level ?? 1,
            experience: raw.experience ?? 0,
            gems: raw.gems ?? 0,
            gold: raw.gold ?? 0,
            rating: raw.rating ?? 0,
            rankTier: raw.rankTier ?? 0,
            rankWins: raw.rankWins ?? 0,
            rankLosses: raw.rankLosses ?? 0,
          },
          profileLoaded: true,
        });
      }
    } catch {
      // Keep stale profile on transient errors
    }
  },

  fetchPacks: async () => {
    try {
      const res = await apiClient.get<TopUpPack[]>('/api/topuppack');
      if (res.data && Array.isArray(res.data)) {
        const fetchedPacks = res.data.filter((p) => p.isAvailable !== false);
        set({
          packs: fetchedPacks,
          packsLoaded: true,
          packsErrorStatus: null,
          packsErrorType: null,
        });
      }
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status ?? null;
      set({
        packsLoaded: true,
        packsErrorStatus: status,
        packsErrorType: status === 401 ? 'auth' : 'network',
      });
    }
  },

  fetchHistory: async () => {
    if (!StorageService.isLoggedIn()) return;
    try {
      const res = await apiClient.get<PaymentHistory[]>('/api/payment/history');
      if (res.data && Array.isArray(res.data)) {
        set({
          history: res.data,
          historyLoaded: true,
        });
      }
    } catch (err) {
      console.error('Error fetching payment history:', err);
      set({ historyLoaded: true });
    }
  },

  fetchNotifications: async () => {
    if (!StorageService.isLoggedIn()) return;
    try {
      const res = await apiClient.get<NotificationModel[]>('/api/notification');
      if (res.data && Array.isArray(res.data)) {
        const unread = res.data.filter((n) => !n.read).length;
        useSyncStore.getState().setUnreadCount(unread);
        set({
          notifications: res.data,
          notificationsLoaded: true,
        });
      }
    } catch (err) {
      console.warn('Failed to fetch notifications:', err);
      set({ notificationsLoaded: true });
    }
  },

  fetchEvents: async () => {
    if (!StorageService.isLoggedIn()) return;
    try {
      const res = await apiClient.get<PlayerEventsOverviewDto>('/api/events');
      if (res.data && Array.isArray(res.data.events)) {
        set({
          eventsOverview: res.data,
          eventsLoaded: true,
          eventsFetchedAt: Date.now(),
        });
      }
    } catch {
      // Non-blocking: do not disrupt top-up browsing if events endpoint fails
      set({ eventsLoaded: true });
    }
  },

  setHistory: (updater) =>
    set((state) => ({
      history: typeof updater === 'function' ? updater(state.history) : updater,
    })),

  setNotifications: (updater) =>
    set((state) => {
      const next = typeof updater === 'function' ? updater(state.notifications) : updater;
      const unread = next.filter((n) => !n.read).length;
      useSyncStore.getState().setUnreadCount(unread);
      return { notifications: next };
    }),

  clearUserCache: () => {
    clearLastCheckoutPack();
    set({
      profile: null,
      profileLoaded: false,
      history: [],
      historyLoaded: false,
      notifications: [],
      notificationsLoaded: false,
      eventsOverview: null,
      eventsLoaded: false,
      eventsFetchedAt: 0,
    });
  },
}));
