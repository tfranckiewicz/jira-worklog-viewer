type Dictionary = Record<string, string | string[]>

const en: Dictionary = {
  "common.close": "Close",
  "common.loading": "Loading",
  "common.cancel": "Cancel",
  "common.save": "Save",
  "common.delete": "Delete",
  "common.apiToken": "API token",

  "login.heading": "Connect to Jira",
  "login.subtitleExtension": "The add-on can use the active session from a signed-in Jira tab. The API token stays as a fallback.",
  "login.subtitleWeb": "The token is stored only in sessionStorage and expires after 8 hours.",
  "login.domainLabel": "Jira Domain",
  "login.domainPlaceholder": "your-domain.atlassian.net",
  "login.browserSessionTitle": "Sign in with browser session",
  "login.detectedTab": "Detected an open Jira tab: {domain}",
  "login.openJiraHint": "Open a Jira tab and sign in, then come back here.",
  "login.useBrowserSession": "Use active Jira session",
  "login.emailLabel": "Email",
  "login.emailPlaceholder": "name@example.com",
  "login.apiTokenLabel": "API Token",
  "login.apiTokenPlaceholder": "Token from Atlassian",
  "login.connect": "Connect",
  "login.errorGeneric": "Couldn't connect to Jira.",
  "login.errorBrowserSession": "Couldn't use the active Jira session. Open Jira in your browser and sign in.",

  "app.heading": "Timesheet",
  "app.modeBrowserSession": "browser session",
  "auth.browserSessionPlaceholder": "Browser session",
  "app.openInTab": "Open in tab",
  "app.viewTable": "Table",
  "app.viewCalendar": "Calendar",
  "app.logout": "Log out",
  "app.errorLoadProjects": "Couldn't load projects.",
  "app.toastWorklogAdded": "Worklog added.",
  "app.toastWorklogUpdated": "Worklog updated.",
  "app.toastWorklogDeleted": "Worklog deleted.",

  "filters.from": "From",
  "filters.to": "To",
  "filters.grouping": "Grouping",
  "filters.groupingDay": "Day",
  "filters.groupingWeek": "Week",
  "filters.groupingMonth": "Month",
  "filters.timeFormat": "Time format",
  "filters.timeFormatHours": "Hours",
  "filters.timeFormatDays": "Days",
  "filters.load": "Load",
  "filters.addWorklog": "+ Add",
  "filters.exportCsv": "CSV",
  "filters.quickRange": "Quick range",
  "filters.presetToday": "Today",
  "filters.presetYesterday": "Yesterday",
  "filters.presetThisWeek": "This week",
  "filters.presetLastWeek": "Last week",
  "filters.presetThisMonth": "This month",
  "filters.presetLastMonth": "Last month",
  "filters.presetLast7": "Last 7 days",
  "filters.presetLast30": "Last 30 days",
  "filters.presetCustom": "Custom range",

  "projects.label": "Projects",
  "projects.searchPlaceholder": "Search by key or name...",
  "projects.noSelectionHint": "No selection means all projects",
  "projects.selectedCount": "Selected: {count}",
  "projects.selectVisible": "Select visible",
  "projects.clear": "Clear",
  "projects.notFound": "No projects found.",
  "projects.all": "All projects",
  "projects.loadingProjects": "Loading projects...",

  "table.issue": "Issue",
  "table.summary": "Summary",
  "table.total": "Total",
  "table.tag": "Tag",
  "table.empty": 'No data. Pick a period and click "Load".',
  "table.tagUnknown": "unknown",

  "calendar.weekdayLabels": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  "periods.weekLabel": "Wk {n}",

  "addWorklog.title": "Add worklog",
  "addWorklog.issueLabel": "Issue *",
  "addWorklog.issuePlaceholder": "PROJ-123",
  "addWorklog.searchingIssues": "Searching issues...",
  "addWorklog.dateLabel": "Date *",
  "addWorklog.futureDateWarning": "This is a future date. Jira may accept it, but double-check the entry.",
  "addWorklog.timeSpentLabel": "Time spent *",
  "addWorklog.timeSpentPlaceholder": "5h or 1h 30m",
  "addWorklog.convertedTo": "Converted: {value}",
  "addWorklog.commentLabel": "Description (Work Log Description)",
  "addWorklog.commentPlaceholder": "e.g. KUP50",
  "addWorklog.creativeWorkHint": "When logging creative work time, enter exactly this in the Work Log Description field: {tag}.",
  "addWorklog.creativeWorkCheckbox": "This is creative work ({tag})",
  "addWorklog.saveWorklog": "Save worklog",
  "addWorklog.errorNoIssue": "Pick an issue.",
  "addWorklog.errorBadDuration": "Enter a time in Jira's format, e.g. 2h, 1h 30m, or 90m.",
  "addWorklog.errorSaveFailed": "Couldn't save the worklog.",

  "editWorklog.title": "Edit worklog",
  "editWorklog.issueLabel": "Issue:",
  "editWorklog.dateLabel": "Date",
  "editWorklog.timeSpentLabel": "Time spent",
  "editWorklog.commentLabel": "Description",
  "editWorklog.deleteConfirm": "Delete worklog {issueKey} ({timeSpent})?",
  "editWorklog.errorBadDuration": "Enter a time in Jira's format, e.g. 2h, 1h 30m, or 90m.",
  "editWorklog.errorSaveFailed": "Couldn't save the changes.",
  "editWorklog.errorDeleteFailed": "Couldn't delete the worklog.",

  "api.errorUnauthorized": "Couldn't sign in. Check your email and API token.",
  "api.errorNotFound": "Resource not found. Check the Jira domain and issue key.",
  "api.errorGeneric": "Jira returned an error ({status}).",
  "api.errorNoConnection": "No active connection to Jira.",
  "api.errorLoadWorklogsFailed": "Couldn't load worklogs.",

  "csv.issueKey": "Issue Key",
  "csv.summary": "Summary",
  "csv.total": "Total",
  "csv.workLogTag": "Work Log Tag",
}

const pl: Dictionary = {
  "common.close": "Zamknij",
  "common.loading": "Ładowanie",
  "common.cancel": "Anuluj",
  "common.save": "Zapisz",
  "common.delete": "Usuń",
  "common.apiToken": "API token",

  "login.heading": "Połącz z Jira",
  "login.subtitleExtension": "Dodatek może użyć aktywnej sesji z zalogowanej karty Jira. API token zostaje jako fallback.",
  "login.subtitleWeb": "Token jest przechowywany tylko w sessionStorage i wygasa po 8 godzinach.",
  "login.domainLabel": "Domena Jiry",
  "login.domainPlaceholder": "twoja-domena.atlassian.net",
  "login.browserSessionTitle": "Logowanie sesją przeglądarki",
  "login.detectedTab": "Wykryto otwartą kartę Jira: {domain}",
  "login.openJiraHint": "Otwórz kartę Jira i zaloguj się, a potem wróć tutaj.",
  "login.useBrowserSession": "Użyj aktywnej sesji Jira",
  "login.emailLabel": "Email",
  "login.emailPlaceholder": "name@example.com",
  "login.apiTokenLabel": "API Token",
  "login.apiTokenPlaceholder": "Token z Atlassian",
  "login.connect": "Połącz",
  "login.errorGeneric": "Nie udało się połączyć z Jira.",
  "login.errorBrowserSession": "Nie udało się użyć aktywnej sesji Jira. Otwórz Jira w przeglądarce i zaloguj się.",

  "app.heading": "Karta czasu pracy",
  "app.modeBrowserSession": "sesja przeglądarki",
  "auth.browserSessionPlaceholder": "Sesja przeglądarki",
  "app.openInTab": "Otwórz w karcie",
  "app.viewTable": "Tabela",
  "app.viewCalendar": "Kalendarz",
  "app.logout": "Wyloguj",
  "app.errorLoadProjects": "Nie udało się pobrać projektów.",
  "app.toastWorklogAdded": "Worklog dodany.",
  "app.toastWorklogUpdated": "Worklog zaktualizowany.",
  "app.toastWorklogDeleted": "Worklog usunięty.",

  "filters.from": "Od",
  "filters.to": "Do",
  "filters.grouping": "Grupowanie",
  "filters.groupingDay": "Dzień",
  "filters.groupingWeek": "Tydzień",
  "filters.groupingMonth": "Miesiąc",
  "filters.timeFormat": "Format czasu",
  "filters.timeFormatHours": "Godziny",
  "filters.timeFormatDays": "Dni",
  "filters.load": "Załaduj",
  "filters.addWorklog": "+ Dodaj",
  "filters.exportCsv": "CSV",
  "filters.quickRange": "Szybki zakres",
  "filters.presetToday": "Dziś",
  "filters.presetYesterday": "Wczoraj",
  "filters.presetThisWeek": "Ten tydzień",
  "filters.presetLastWeek": "Poprzedni tydzień",
  "filters.presetThisMonth": "Ten miesiąc",
  "filters.presetLastMonth": "Poprzedni miesiąc",
  "filters.presetLast7": "Ostatnie 7 dni",
  "filters.presetLast30": "Ostatnie 30 dni",
  "filters.presetCustom": "Zakres własny",

  "projects.label": "Projekty",
  "projects.searchPlaceholder": "Szukaj po kluczu lub nazwie...",
  "projects.noSelectionHint": "Brak wyboru oznacza wszystkie projekty",
  "projects.selectedCount": "Wybrano: {count}",
  "projects.selectVisible": "Zaznacz widoczne",
  "projects.clear": "Wyczyść",
  "projects.notFound": "Nie znaleziono projektów.",
  "projects.all": "Wszystkie projekty",
  "projects.loadingProjects": "Ładowanie projektów...",

  "table.issue": "Issue",
  "table.summary": "Podsumowanie",
  "table.total": "Suma",
  "table.tag": "Tag",
  "table.empty": 'Brak danych. Wybierz okres i kliknij "Załaduj".',
  "table.tagUnknown": "nieznany",

  "calendar.weekdayLabels": ["Pon", "Wt", "Śr", "Czw", "Pt", "Sob", "Nd"],
  "periods.weekLabel": "Tydz. {n}",

  "addWorklog.title": "Dodaj czas pracy",
  "addWorklog.issueLabel": "Issue *",
  "addWorklog.issuePlaceholder": "PROJ-123",
  "addWorklog.searchingIssues": "Szukam issue...",
  "addWorklog.dateLabel": "Data *",
  "addWorklog.futureDateWarning": "To jest data z przyszłości. Jira może ją zaakceptować, ale sprawdź wpis.",
  "addWorklog.timeSpentLabel": "Czas spędzony *",
  "addWorklog.timeSpentPlaceholder": "5h albo 1h 30m",
  "addWorklog.convertedTo": "Przelicznik: {value}",
  "addWorklog.commentLabel": "Opis wpisu (Work Log Description)",
  "addWorklog.commentPlaceholder": "np. KUP50",
  "addWorklog.creativeWorkHint": "Podczas logowania czasu pracy twórczej wpisz w polu Work Log Description dokładnie: {tag}.",
  "addWorklog.creativeWorkCheckbox": "To jest praca twórcza ({tag})",
  "addWorklog.saveWorklog": "Zapisz worklog",
  "addWorklog.errorNoIssue": "Wybierz issue.",
  "addWorklog.errorBadDuration": "Podaj czas w formacie Jira, np. 2h, 1h 30m albo 90m.",
  "addWorklog.errorSaveFailed": "Nie udało się zapisać worklogu.",

  "editWorklog.title": "Edytuj czas pracy",
  "editWorklog.issueLabel": "Issue:",
  "editWorklog.dateLabel": "Data",
  "editWorklog.timeSpentLabel": "Czas spędzony",
  "editWorklog.commentLabel": "Opis",
  "editWorklog.deleteConfirm": "Usunąć worklog {issueKey} ({timeSpent})?",
  "editWorklog.errorBadDuration": "Podaj czas w formacie Jira, np. 2h, 1h 30m albo 90m.",
  "editWorklog.errorSaveFailed": "Nie udało się zapisać zmian.",
  "editWorklog.errorDeleteFailed": "Nie udało się usunąć worklogu.",

  "api.errorUnauthorized": "Nie udało się zalogować. Sprawdź email i API token.",
  "api.errorNotFound": "Nie znaleziono zasobu. Sprawdź domenę Jira i klucz zadania.",
  "api.errorGeneric": "Jira zwróciła błąd ({status}).",
  "api.errorNoConnection": "Brak aktywnego połączenia z Jira.",
  "api.errorLoadWorklogsFailed": "Nie udało się załadować worklogów.",

  "csv.issueKey": "Issue Key",
  "csv.summary": "Summary",
  "csv.total": "Total",
  "csv.workLogTag": "Work Log Tag",
}

const DICTIONARIES: Record<"en" | "pl", Dictionary> = { en, pl }

function detectLanguage(): "en" | "pl" {
  const primary =
    (globalThis as typeof globalThis & { chrome?: { i18n?: { getUILanguage?: () => string } } }).chrome?.i18n?.getUILanguage?.() ??
    navigator.language ??
    "en"
  return primary.toLowerCase().startsWith("pl") ? "pl" : "en"
}

export const language = detectLanguage()
export const dateLocale = language === "pl" ? "pl-PL" : "en-US"

const strings = DICTIONARIES[language]

export function t(key: string, params?: Record<string, string | number>): string {
  const value = strings[key] ?? DICTIONARIES.en[key] ?? key

  if (params && typeof value === "string") {
    return Object.entries(params).reduce(
      (result, [name, replacement]) => result.replaceAll(`{${name}}`, String(replacement)),
      value,
    )
  }

  return value as string
}

export function tList(key: string): string[] {
  const value = strings[key] ?? DICTIONARIES.en[key] ?? []
  return Array.isArray(value) ? value : [value as string]
}
