// js/state.js — Reactive Store & LocalStorage Persistence
const LANG_KEY = "ssc_pyq_lang";
const HISTORY_KEY = "ssc_pyq_history";

class AppStore {
  constructor() {
    this.listeners = new Set();
    this.state = {
      lang: localStorage.getItem(LANG_KEY) || "en",
      route: "dashboard",
      routeStack: [],
      dbStatus: "loading", // 'loading' | 'connected' | 'fallback' | 'error'
      dbSource: "data/database.json",
      dbMeta: { schemaVersion: null, lastUpdated: null },
      exams: [],
      subjects: [],
      questions: [],
      filters: {
        examId: "ALL",
        shiftId: "ALL",
        subjectId: "ALL",
        searchQuery: ""
      },
      attemptHistory: this.#loadHistory()
    };
  }

  #loadHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  getState() {
    return this.state;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  setState(patch) {
    this.state = { ...this.state, ...patch };
    this.#emit();
  }

  setFilters(filterPatch) {
    this.state = {
      ...this.state,
      filters: { ...this.state.filters, ...filterPatch }
    };
    this.#emit();
  }

  setLang(lang) {
    const next = lang === "hi" ? "hi" : "en";
    localStorage.setItem(LANG_KEY, next);
    this.setState({ lang: next });
  }

  navigate(nextRoute) {
    if (nextRoute === this.state.route) return;
    const stack = [...this.state.routeStack, this.state.route];
    this.setState({ route: nextRoute, routeStack: stack });
  }

  navigateBack() {
    if (this.state.routeStack.length === 0) {
      this.setState({ route: "dashboard" });
      return;
    }
    const stack = [...this.state.routeStack];
    const prev = stack.pop();
    this.setState({ route: prev || "dashboard", routeStack: stack });
  }

  #emit() {
    for (const fn of this.listeners) {
      fn(this.state);
    }
  }
}

export const store = new AppStore();
