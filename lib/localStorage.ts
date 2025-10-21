import { Side, Txn } from "./types";

const STORAGE_KEYS = {
  MULTIPLIER_HISTORY: "carpetsdotfun_multiplier_history",
  USER_BALANCE: "carpetsdotfun_user_balance",
  TRANSACTIONS: "carpetsdotfun_transactions",
} as const;

export interface MultiplierRecord {
  id: string;
  timestamp: number;
  roundId: number;
  side: Side;
  multiplier: number;
  priceStart: number;
  priceEnd: number;
  percentChange: number;
}

function isLocalStorageAvailable(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    const test = "__localStorage_test__";
    window.localStorage.setItem(test, test);
    window.localStorage.removeItem(test);
    return true;
  } catch {
    return false;
  }
}

function getItem(key: string): string | null {
  if (!isLocalStorageAvailable()) {
    return null;
  }

  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function setItem(key: string, value: string): boolean {
  if (!isLocalStorageAvailable()) {
    return false;
  }

  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function migrateIds<T extends { id: string }>(
  items: T[],
  generateNewId: (item: T, counter: number) => string
): T[] {
  let idCounter = 0;
  const seenIds = new Set<string>();

  return items.map((item) => {
    const hasDecimal = item.id.split("-").pop()?.includes(".");
    const isDuplicate = seenIds.has(item.id);

    if (hasDecimal || isDuplicate) {
      idCounter++;
      const newId = generateNewId(item, idCounter);
      seenIds.add(newId);
      return { ...item, id: newId };
    }

    seenIds.add(item.id);
    return item;
  });
}

function migrateDuplicateIds(records: MultiplierRecord[]): MultiplierRecord[] {
  return migrateIds(
    records,
    (record, counter) =>
      `migrated-${record.roundId}-${record.timestamp}-${counter}`
  );
}

export function loadMultiplierHistory(): MultiplierRecord[] {
  const data = getItem(STORAGE_KEYS.MULTIPLIER_HISTORY);

  if (!data) {
    return [];
  }

  try {
    const parsed = JSON.parse(data);

    if (!Array.isArray(parsed)) {
      return [];
    }

    const validated = parsed
      .filter((record: unknown): record is MultiplierRecord => {
        if (!record || typeof record !== "object") return false;

        const r = record as Record<string, unknown>;
        return (
          typeof r.id === "string" &&
          typeof r.timestamp === "number" &&
          typeof r.roundId === "number" &&
          (r.side === "long" || r.side === "short") &&
          typeof r.multiplier === "number" &&
          typeof r.priceStart === "number" &&
          typeof r.priceEnd === "number" &&
          typeof r.percentChange === "number"
        );
      })
      .slice(0, 100);

    const migrated = migrateDuplicateIds(validated);

    if (migrated.some((record, i) => record.id !== validated[i]?.id)) {
      saveMultiplierHistory(migrated);
    }

    return migrated;
  } catch {
    return [];
  }
}

export function saveMultiplierHistory(history: MultiplierRecord[]): boolean {
  const trimmed = history.slice(0, 100);

  try {
    const json = JSON.stringify(trimmed);
    return setItem(STORAGE_KEYS.MULTIPLIER_HISTORY, json);
  } catch {
    return false;
  }
}

export function addMultiplierRecord(record: MultiplierRecord): boolean {
  const currentHistory = loadMultiplierHistory();
  const newHistory = [record, ...currentHistory].slice(0, 100);
  return saveMultiplierHistory(newHistory);
}

export function loadUserBalance(): number | null {
  const data = getItem(STORAGE_KEYS.USER_BALANCE);

  if (!data) {
    return null;
  }

  try {
    const parsed = parseFloat(data);
    return isNaN(parsed) ? null : parsed;
  } catch {
    return null;
  }
}

export function saveUserBalance(balance: number): boolean {
  try {
    return setItem(STORAGE_KEYS.USER_BALANCE, balance.toString());
  } catch {
    return false;
  }
}

function migrateTransactionIds(transactions: Txn[]): Txn[] {
  return migrateIds(
    transactions,
    (txn, counter) => `migrated-txn-${txn.ts}-${counter}`
  );
}

export function loadTransactions(): Txn[] {
  const data = getItem(STORAGE_KEYS.TRANSACTIONS);

  if (!data) {
    return [];
  }

  try {
    const parsed = JSON.parse(data);

    if (!Array.isArray(parsed)) {
      return [];
    }

    const validated = parsed
      .filter((txn: unknown): txn is Txn => {
        if (!txn || typeof txn !== "object") return false;

        const t = txn as Record<string, unknown>;
        return (
          typeof t.id === "string" &&
          typeof t.ts === "number" &&
          (t.side === "long" || t.side === "short") &&
          typeof t.amount === "number" &&
          typeof t.pnl === "number"
        );
      })
      .slice(0, 100);

    const migrated = migrateTransactionIds(validated);

    if (migrated.some((txn, i) => txn.id !== validated[i]?.id)) {
      saveTransactions(migrated);
    }

    return migrated;
  } catch {
    return [];
  }
}

export function saveTransactions(transactions: Txn[]): boolean {
  const trimmed = transactions.slice(0, 100);

  try {
    const json = JSON.stringify(trimmed);
    return setItem(STORAGE_KEYS.TRANSACTIONS, json);
  } catch {
    return false;
  }
}
