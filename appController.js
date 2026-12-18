// js/appController.js — Central App Controller connecting Dashboard, Quiz Engine, and Analysis modules
import { store } from "./state.js";
import { dbService } from "./dbService.js";
import { DashboardController } from "./dashboard.js";
import { QuizEngineController } from "./quizEngine.js";
import { AnalysisReportController } from "./analysisReport.js";
import { t, applyStaticTranslations } from "./i18n.js";

/**
 * Central App Controller for the SSC PYQ Portal.
 * Coordinates routing, shared reactive state, database bootstrap,
 * bilingual synchronization, and seamless lifecycle handoffs across:
 *   1. Dashboard (Cascading Exam/Shift/Subject filters & PYQ packs)
 *   2. Quiz Engine (Per-question timer, +2/-0.50 live scoring, evaluation)
 *   3. Analysis & Dual Solutions (Scorecard, weak/strong topic diagnostics, PDF report)
 */
export class SscPyqAppController {
  constructor(options = {}) {
    this.folderRoutes = new Set(["dashboard", "quiz", "analysis", "trends", "booster", "digest"]);
    this.activeRoute = null;
    this.initialized = false;

    // Cache core shell & view mount nodes
    this.elDbBadge = document.getElementById("db-status-badge");
    this.elDbText = document.getElementById("db-status-text");
    this.elDbFootnote = document.getElementById("db-source-footnote");
    this.elBackBtn = document.getElementById("btn-nav-back");

    this.viewDashboard = document.getElementById("view-dashboard");
    this.viewQuiz = document.getElementById("quiz-view") || document.getElementById("quiz-engine-root");
    this.viewAnalysis = document.getElementById("analysis-view") || document.getElementById("analysis-module-root");
    this.viewModuleShell = document.getElementById("view-module-shell");
    this.moduleShellBody = document.getElementById("module-shell-body");

    // Instantiate modular controllers when their DOM containers exist
    this.dashboard =
      options.dashboard ||
      (document.getElementById("filter-exam") ? new DashboardController() : null);

    this.quizEngine =
      options.quizEngine ||
      (document.getElementById("quiz-options-list")
        ? new QuizEngineController({
            onSubmit: (attemptSummary) => this.handleQuizSubmitted(attemptSummary),
          })
        : null);

    this.analysisReport =
      options.analysisReport ||
      (document.getElementById("analysis-questions-list")
        ? new AnalysisReportController({
            onRetake: (detail) => this.handleStartQuiz(detail),
          })
        : null);

    this._unsubscribeStore = null;
  }

  /**
   * Bootstraps global listeners, reactive state subscriptions, URL hash routing,
   * and database connectivity.
   */
  async init() {
    if (this.initialized) return this;
    this.initialized = true;

    this.#bindGlobalNavigation();
    this.#bindModuleEvents();
    this.#bindHashRouting();

    // Subscribe to reactive store updates
    this._unsubscribeStore = store.subscribe((state) => this.#onStateChange(state));

    // Hydrate database (data/database.json with offline fallback)
    const dbResult = await dbService.connect();
    store.setState({
      dbStatus: dbResult.status,
      dbSource: dbResult.source,
      dbMeta: dbResult.meta,
      exams: dbResult.exams,
      subjects: dbResult.subjects,
      questions: dbResult.questions,
    });

    // Resolve initial route from URL hash or default store route
    const initialRoute = this.#resolveInitialRoute();
    if (initialRoute !== store.getState().route) {
      store.navigate(initialRoute);
    } else {
      this.#onStateChange(store.getState());
    }

    // If entering Analysis directly with history or loaded DB, hydrate its view
    if (this.analysisReport && initialRoute === "analysis") {
      this.analysisReport.loadFromHistoryOrSeed(dbResult.questions);
    }

    return this;
  }

  /**
   * Navigates cleanly to a target module route ('dashboard' | 'quiz' | 'analysis' | 'trends' | 'booster' | 'digest').
   */
  navigateTo(route, params = {}) {
    const target = this.folderRoutes.has(route) ? route : "dashboard";

    // Pause active quiz countdown if navigating away mid-test
    if (this.activeRoute === "quiz" && target !== "quiz" && this.quizEngine) {
      this.quizEngine.stopTimer();
    }

    if (params.attempt && this.analysisReport) {
      this.analysisReport.loadAttempt(params.attempt);
    }

    store.navigate(target);
    this.#syncUrlHash(target);
  }

  /**
   * Starts a practice or mock test session in the Quiz Engine and switches to the Quiz route.
   */
  handleStartQuiz(detail = {}) {
    const state = store.getState();
    const questions =
      Array.isArray(detail.questions) && detail.questions.length > 0
        ? detail.questions
        : this.dashboard
        ? this.dashboard.getFilteredQuestions(state)
        : state.questions;

    if (!questions || questions.length === 0) {
      return false;
    }

    this.navigateTo("quiz");

    if (this.quizEngine) {
      this.quizEngine.startSession(questions, {
        filters: detail.filters || state.filters,
        shiftId: detail.shiftId || state.filters.shiftId,
        subjectId: detail.subjectId || state.filters.subjectId,
        source: detail.source || "dashboard",
      });
    } else {
      // Fallback for multi-page hosting when quiz.html is a separate entry page
      try {
        sessionStorage.setItem(
          "ssc_pyq_pending_quiz",
          JSON.stringify({ questions, meta: detail })
        );
        window.location.href = "quiz.html";
      } catch (_) {}
    }

    return true;
  }

  /**
   * Receives a completed attempt summary from QuizEngineController,
   * hydrates AnalysisReportController, and routes seamlessly to Analysis.
   */
  handleQuizSubmitted(attemptSummary) {
    if (!attemptSummary) return;

    if (this.analysisReport) {
      this.analysisReport.loadAttempt(attemptSummary);
      this.navigateTo("analysis");
    } else {
      // Fallback for multi-page hosting when analysis.html is a separate entry page
      try {
        sessionStorage.setItem("ssc_pyq_selected_attempt_id", attemptSummary.attemptId);
        window.location.href = "analysis.html";
      } catch (_) {}
    }
  }

  /**
   * Opens a specific historical attempt inside the Analysis module.
   */
  openAttemptAnalysis(attemptId) {
    const state = store.getState();
    const found = (state.attemptHistory || []).find((a) => a.attemptId === attemptId);
    if (found && this.analysisReport) {
      this.analysisReport.loadAttempt(found);
    }
    this.navigateTo("analysis");
  }

  #bindGlobalNavigation() {
    // Bilingual EN / हिंदी toggle across all views
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextLang = btn.getAttribute("data-lang");
        if (nextLang) store.setLang(nextLang);
      });
    });

    // Topbar route pills (Dashboard, Analysis, Trends, Booster, Digest)
    document.querySelectorAll(".nav-pill[data-route]").forEach((pill) => {
      pill.addEventListener("click", () => {
        const route = pill.getAttribute("data-route");
        if (route) this.navigateTo(route);
      });
    });

    // Quick-launch cards on Dashboard
    document.querySelectorAll("[data-open-module]").forEach((card) => {
      card.addEventListener("click", () => {
        const mod = card.getAttribute("data-open-module");
        if (mod) this.navigateTo(mod);
      });
    });

    // Top-left Back / Previous button
    this.elBackBtn?.addEventListener("click", () => {
      if (this.activeRoute === "quiz" && this.quizEngine) {
        this.quizEngine.stopTimer();
      }
      store.navigateBack();
      this.#syncUrlHash(store.getState().route);
    });

    // Brand logo returns to Dashboard root
    const brandHome = document.getElementById("brand-home");
    brandHome?.addEventListener("click", () => {
      if (this.activeRoute === "quiz" && this.quizEngine) {
        this.quizEngine.stopTimer();
      }
      store.setState({ route: "dashboard", routeStack: [] });
      this.#syncUrlHash("dashboard");
    });
  }

  #bindModuleEvents() {
    // Dashboard / Analysis -> Quiz Engine handoff
    window.addEventListener("ssc:start-quiz", (e) => {
      this.handleStartQuiz(e.detail || {});
    });

    // Quiz Engine -> Analysis Report handoff
    window.addEventListener("ssc:quiz-submitted", (e) => {
      if (e.detail) {
        this.handleQuizSubmitted(e.detail);
      }
    });

    // Performance Trends -> Analysis Report inspection handoff
    window.addEventListener("ssc:inspect-attempt", (e) => {
      if (e.detail?.attemptId) {
        this.openAttemptAnalysis(e.detail.attemptId);
      }
    });
  }

  #bindHashRouting() {
    window.addEventListener("hashchange", () => {
      const hashRoute = window.location.hash.replace(/^#\/?/, "").trim().toLowerCase();
      if (this.folderRoutes.has(hashRoute) && hashRoute !== store.getState().route) {
        store.navigate(hashRoute);
      }
    });
  }

  #resolveInitialRoute() {
    const hashRoute = window.location.hash.replace(/^#\/?/, "").trim().toLowerCase();
    if (this.folderRoutes.has(hashRoute)) return hashRoute;
    return store.getState().route || "dashboard";
  }

  #syncUrlHash(route) {
    try {
      const targetHash = `#${route}`;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, "", targetHash);
      }
    } catch (_) {}
  }

  #onStateChange(state) {
    const { route, lang, dbStatus, dbSource, dbMeta, questions } = state;

    // 1. Synchronize global language & toggle states
    applyStaticTranslations(lang);
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-lang") === lang);
    });

    // 2. Synchronize DB status indicator
    if (this.elDbBadge) {
      this.elDbBadge.className = `db-badge ${dbStatus}`;
    }
    if (this.elDbText) {
      const statusKey =
        dbStatus === "connected"
          ? "db_connected"
          : dbStatus === "fallback"
          ? "db_fallback"
          : dbStatus === "error"
          ? "db_error"
          : "db_connecting";
      this.elDbText.textContent = `${t(statusKey, lang)} (${questions.length})`;
    }
    if (this.elDbFootnote) {
      this.elDbFootnote.textContent = `Data Source: ${dbSource} • Schema v${dbMeta?.schemaVersion || "1.0.0"}`;
    }

    // 3. Synchronize navigation pills & back button visibility
    if (this.elBackBtn) {
      this.elBackBtn.hidden = route === "dashboard";
    }
    document.querySelectorAll(".nav-pill[data-route]").forEach((pill) => {
      const r = pill.getAttribute("data-route");
      pill.classList.toggle(
        "active",
        r === route || (r === "digest" && route.startsWith("digest"))
      );
    });

    // 4. Switch active module viewport cleanly
    this.#renderActiveRoute(state);
  }

  #renderActiveRoute(state) {
    const { route } = state;
    const routeChanged = this.activeRoute !== route;
    this.activeRoute = route;

    if (this.viewDashboard) this.viewDashboard.hidden = route !== "dashboard";
    if (this.viewQuiz) this.viewQuiz.hidden = route !== "quiz";
    if (this.viewAnalysis) this.viewAnalysis.hidden = route !== "analysis";

    const isSecondaryRoute =
      route !== "dashboard" && route !== "quiz" && route !== "analysis";

    if (this.viewModuleShell) {
      this.viewModuleShell.hidden = !isSecondaryRoute;
    }

    if (route === "dashboard" && this.dashboard) {
      this.dashboard.render(state);
    } else if (route === "analysis" && this.analysisReport) {
      if (routeChanged && !this.analysisReport.activeAttempt) {
        this.analysisReport.loadFromHistoryOrSeed(state.questions);
      } else {
        this.analysisReport.render();
      }
    } else if (isSecondaryRoute && this.moduleShellBody) {
      this.#renderSecondaryShell(state);
    }

    if (routeChanged) {
      window.scrollTo?.({ top: 0, behavior: "smooth" });
    }
  }

  #renderSecondaryShell(state) {
    const { route, lang, questions, attemptHistory } = state;
    const pageMap = {
      trends: "performance.html",
      booster: "performance.html",
      digest: "digest.html",
    };
    const targetPage = pageMap[route] || "index.html";

    this.moduleShellBody.innerHTML = `
      <span class="badge-exam">${t("module_ready_badge", lang)}</span>
      <h2 style="margin-top:0.75rem;">${route.toUpperCase()}</h2>
      <p style="color:var(--text-muted);max-width:560px;margin:0.5rem auto 1.25rem;">
        Connected to reactive store with <strong>${questions.length}</strong> PYQs,
        <strong>${attemptHistory.length}</strong> saved attempts, and active language
        <strong>${lang.toUpperCase()}</strong>.
      </p>
      <div style="display:flex;gap:0.75rem;justify-content:center;flex-wrap:wrap;">
        <button type="button" class="btn-secondary" id="shell-back-dashboard">
          &larr; ${t("nav_back", lang)}
        </button>
        <a class="btn-primary-solid" href="${targetPage}" style="text-decoration:none;">
          Open ${targetPage} &rarr;
        </a>
      </div>
    `;

    document
      .getElementById("shell-back-dashboard")
      ?.addEventListener("click", () => this.navigateTo("dashboard"));
  }
}

// Singleton bootstrapper on DOMContentLoaded
export const appController = new SscPyqAppController();

document.addEventListener("DOMContentLoaded", () => {
  window.sscAppController = appController;
  appController.init();
});
