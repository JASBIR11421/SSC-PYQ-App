// js/app.js — Application Bootstrapper, Routing & Module Event Bus
import { store } from "./state.js";
import { dbService } from "./dbService.js";
import { DashboardController } from "./dashboard.js";
import { t, applyStaticTranslations } from "./i18n.js";

class SscPyqApp {
  constructor() {
    this.dashboard = new DashboardController();
    this.elDbBadge = document.getElementById("db-status-badge");
    this.elDbText = document.getElementById("db-status-text");
    this.elDbFootnote = document.getElementById("db-source-footnote");
    this.elBackBtn = document.getElementById("btn-nav-back");
    this.viewDashboard = document.getElementById("view-dashboard");
    this.viewModuleShell = document.getElementById("view-module-shell");
    this.moduleShellBody = document.getElementById("module-shell-body");
  }

  async init() {
    this.#bindGlobalControls();

    // Subscribe UI rendering to reactive store
    store.subscribe((state) => this.#renderAppShell(state));
    this.#renderAppShell(store.getState());

    // Initialize Database Connectivity
    const dbResult = await dbService.connect();
    store.setState({
      dbStatus: dbResult.status,
      dbSource: dbResult.source,
      dbMeta: dbResult.meta,
      exams: dbResult.exams,
      subjects: dbResult.subjects,
      questions: dbResult.questions
    });
  }

  #bindGlobalControls() {
    // Real-time EN | हिंदी Toggle
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        store.setLang(btn.getAttribute("data-lang"));
      });
    });

    // Primary Route Navigation
    document.querySelectorAll(".nav-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        store.navigate(pill.getAttribute("data-route"));
      });
    });

    // Digest & Booster quick cards
    document.querySelectorAll("[data-open-module]").forEach((card) => {
      card.addEventListener("click", () => {
        store.navigate(card.getAttribute("data-open-module"));
      });
    });

    // Top-left Previous / Back button
    this.elBackBtn.addEventListener("click", () => {
      store.navigateBack();
    });

    // Brand click returns to Dashboard
    document.getElementById("brand-home").addEventListener("click", () => {
      store.setState({ route: "dashboard", routeStack: [] });
    });

    // Event hook for downstream Quiz Engine integration
    window.addEventListener("ssc:start-quiz", (e) => {
      const { questions } = e.detail || {};
      store.navigate("quiz");
      this.#renderQuizModuleHook(questions || []);
    });
  }

  #renderAppShell(state) {
    // Sync language toggle buttons and static i18n labels
    applyStaticTranslations(state.lang);
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-lang") === state.lang);
    });

    // Update DB connectivity indicator badge
    this.elDbBadge.className = `db-badge ${state.dbStatus}`;
    const statusKey =
      state.dbStatus === "connected"
        ? "db_connected"
        : state.dbStatus === "fallback"
        ? "db_fallback"
        : state.dbStatus === "error"
        ? "db_error"
        : "db_connecting";
    this.elDbText.textContent = `${t(statusKey, state.lang)} (${state.questions.length})`;
    this.elDbFootnote.textContent = `Data Source: ${state.dbSource} • Schema v${state.dbMeta.schemaVersion || "1.0.0"}`;

    // Sync Back button visibility and active nav pill
    this.elBackBtn.hidden = state.route === "dashboard";
    document.querySelectorAll(".nav-pill").forEach((pill) => {
      const r = pill.getAttribute("data-route");
      pill.classList.toggle("active", r === state.route || (r === "digest" && state.route.startsWith("digest")));
    });

    // Toggle active view section
    if (state.route === "dashboard") {
      this.viewDashboard.hidden = false;
      this.viewModuleShell.hidden = true;
      this.dashboard.render(state);
    } else {
      this.viewDashboard.hidden = true;
      this.viewModuleShell.hidden = false;
      if (state.route !== "quiz") {
        this.moduleShellBody.innerHTML = `
          <span class="badge-exam">${t("module_ready_badge", state.lang)}</span>
          <h2 style="margin-top:0.75rem;">Module Route: ${state.route.toUpperCase()}</h2>
          <p style="color:var(--text-muted); max-width:560px; margin:0.5rem auto 1.25rem;">
            Connected to <code>store.getState()</code> with <strong>${state.questions.length}</strong> PYQs and active language <strong>${state.lang.toUpperCase()}</strong>.
          </p>
          <button type="button" class="btn-secondary" id="shell-back-dashboard">&larr; ${t("nav_back", state.lang)}</button>
        `;
        document.getElementById("shell-back-dashboard").addEventListener("click", () => store.navigateBack());
      }
    }
  }

  #renderQuizModuleHook(questions) {
    const lang = store.getState().lang;
    this.moduleShellBody.innerHTML = `
      <span class="badge-exam">Quiz Engine Entry Hook</span>
      <h2 style="margin-top:0.75rem;">Ready to Launch ${questions.length} Filtered PYQs</h2>
      <p style="color:var(--text-muted); max-width:580px; margin:0.5rem auto 1.25rem;">
        Selected questions have been handed off via <code>ssc:start-quiz</code> with bilingual EN/HI payloads and basic/shortcut solutions attached.
      </p>
      <button type="button" class="btn-secondary" id="quiz-hook-back">&larr; ${t("nav_back", lang)}</button>
    `;
    document.getElementById("quiz-hook-back").addEventListener("click", () => store.navigateBack());
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const app = new SscPyqApp();
  app.init();
});
