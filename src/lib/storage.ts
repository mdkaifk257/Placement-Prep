import { AnalysisEntry } from './analyzer';

const HISTORY_KEY = 'placement_history';
const LATEST_KEY = 'placement_latest';

// ─── Validation ──────────────────────────────────────────────────────────────

function isValidEntry(entry: unknown): entry is AnalysisEntry {
    if (!entry || typeof entry !== 'object') return false;
    const e = entry as Record<string, unknown>;
    return (
        typeof e.id === 'string' &&
        typeof e.createdAt === 'string' &&
        typeof e.jdText === 'string' &&
        typeof e.baseScore === 'number'
    );
}

// ─── History CRUD ────────────────────────────────────────────────────────────

export interface HistoryResult {
    entries: AnalysisEntry[];
    hasCorrupted: boolean;
}

export function getHistoryWithStatus(): HistoryResult {
    try {
        const raw = localStorage.getItem(HISTORY_KEY);
        if (!raw) return { entries: [], hasCorrupted: false };
        const parsed = JSON.parse(raw) as unknown[];
        const valid: AnalysisEntry[] = [];
        let hasCorrupted = false;
        for (const item of parsed) {
            if (isValidEntry(item)) {
                valid.push(item);
            } else {
                hasCorrupted = true;
            }
        }
        return { entries: valid, hasCorrupted };
    } catch {
        return { entries: [], hasCorrupted: true };
    }
}

export function getHistory(): AnalysisEntry[] {
    return getHistoryWithStatus().entries;
}

export function saveAnalysis(entry: AnalysisEntry): void {
    const history = getHistory();
    history.unshift(entry);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    setLatestAnalysis(entry);
}

export function getAnalysisById(id: string): AnalysisEntry | null {
    const history = getHistory();
    return history.find((e) => e.id === id) ?? null;
}

export function deleteAnalysisById(id: string): void {
    const history = getHistory().filter((e) => e.id !== id);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

export function updateAnalysisById(id: string, updated: AnalysisEntry): void {
    const history = getHistory().map((e) => (e.id === id ? updated : e));
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    setLatestAnalysis(updated);
}

// ─── Latest (for navigation between pages) ───────────────────────────────────

export function setLatestAnalysis(entry: AnalysisEntry): void {
    localStorage.setItem(LATEST_KEY, JSON.stringify(entry));
}

export function getLatestAnalysis(): AnalysisEntry | null {
    try {
        const raw = localStorage.getItem(LATEST_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!isValidEntry(parsed)) return null;
        return parsed;
    } catch {
        return null;
    }
}
