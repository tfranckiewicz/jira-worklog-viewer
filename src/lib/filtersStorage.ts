import type { Filters } from "../types/jira"

const FILTERS_STORAGE_KEY = "jira_filters"

export interface StoredFiltersState extends Filters {
  activeView?: "table" | "calendar"
}

/**
 * Popups are destroyed and recreated every time they're closed, wiping all
 * React state — so filter/view choices are kept in localStorage (not
 * sessionStorage, which would also die with the tab/session) to survive
 * closing the popup, logging out, or restarting the browser.
 */
export function loadStoredFilters(): StoredFiltersState | null {
  try {
    const raw = localStorage.getItem(FILTERS_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as StoredFiltersState) : null
  } catch {
    return null
  }
}

export function saveFilters(state: StoredFiltersState): void {
  try {
    localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // localStorage can be unavailable (e.g. private browsing) — persistence is a nice-to-have.
  }
}
