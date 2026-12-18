// js/dashboard.js — Cascading Exam -> Shift -> Subject Filter Engine & Dashboard UI
import { store } from "./state.js";
import { t, getLocalizedText } from "./i18n.js";

export class DashboardController {
  constructor() {
    this.elExam = document.getElementById("filter-exam");
    this.elShift = document.getElementById("filter-shift");
    this.elSubject = document.getElementById("filter-subject");
    this.elSearch = document.getElementById("filter-search");
    this.elChips = document.getElementById("subject-chips-bar");
    this.elGrid = document.getElementById("dashboard-content-area");
    this.elCountBadge = document.getElementById("filtered-count-badge");
    this.elSummary = document.getElementById("active-filter-summary");
    this.elStartBtn = document.getElementById("btn-start-filtered-test");
    this.elResetBtn = document.getElementById("btn-reset-filters");

    this.#bindEvents();
  }

  #bindEvents() {
    // Step 1: Exam change resets invalid downstream Shift & Subject selections
    this.elExam.addEventListener("change", (e) => {
      const nextExamId = e.target.value;
      const state = store.getState();
      const validShifts = this.getAvailableShifts(state.exams, nextExamId);
      const keepShift = validShifts.some((s) => s.id === state.filters.shiftId)
        ? state.filters.shiftId
        : "ALL";

      const validSubjects = this.getAvailableSubjects(state, nextExamId, keepShift);
      const keepSubject = validSubjects.some((sub) => sub.id === state.filters.subjectId)
        ? state.filters.subjectId
        : "ALL";

      store.setFilters({
        examId: nextExamId,
        shiftId: keepShift,
        subjectId: keepSubject
      });
    });

    // Step 2: Shift change narrows available Subjects
    this.elShift.addEventListener("change", (e) => {
      const nextShiftId = e.target.value;
      const state = store.getState();
      const validSubjects = this.getAvailableSubjects(state, state.filters.examId, nextShiftId);
      const keepSubject = validSubjects.some((sub) => sub.id === state.filters.subjectId)
        ? state.filters.subjectId
        : "ALL";

      store.setFilters({
        shiftId: nextShiftId,
        subjectId: keepSubject
      });
    });

    // Step 3: Subject dropdown change
    this.elSubject.addEventListener("change", (e) => {
      store.setFilters({ subjectId: e.target.value });
    });

    // Keyword search
    this.elSearch.addEventListener("input", (e) => {
      store.setFilters({ searchQuery: e.target.value });
    });

    // Reset all cascading filters
    this.elResetBtn.addEventListener("click", () => {
      this.elSearch.value = "";
      store.setFilters({
        examId: "ALL",
        shiftId: "ALL",
        subjectId: "ALL",
        searchQuery: ""
      });
    });

    // Start filtered quiz hook
    this.elStartBtn.addEventListener("click", () => {
      const state = store.getState();
      const matching = this.getFilteredQuestions(state);
      if (matching.length === 0) return;
      window.dispatchEvent(
        new CustomEvent("ssc:start-quiz", {
          detail: {
            filters: state.filters,
            questions: matching
          }
        })
      );
    });
  }

  getAvailableShifts(exams, examId) {
    if (examId === "ALL") {
      return exams.flatMap((exam) =>
        (exam.shifts || []).map((shift) => ({ ...shift, examCode: exam.code, examId: exam.id }))
      );
    }
    const exam = exams.find((e) => e.id === examId);
    return exam ? (exam.shifts || []).map((s) => ({ ...s, examCode: exam.code, examId: exam.id })) : [];
  }

  getAvailableSubjects(state, examId, shiftId) {
    const scopedQuestions = state.questions.filter((q) => {
      if (examId !== "ALL" && q.examId !== examId) return false;
      if (shiftId !== "ALL" && q.shiftId !== shiftId) return false;
      return true;
    });
    const subjectIdsWithData = new Set(scopedQuestions.map((q) => q.subjectId));
    return state.subjects.filter((sub) => subjectIdsWithData.has(sub.id));
  }

  getFilteredQuestions(state) {
    const { examId, shiftId, subjectId, searchQuery } = state.filters;
    const query = searchQuery.trim().toLowerCase();

    return state.questions.filter((q) => {
      if (examId !== "ALL" && q.examId !== examId) return false;
      if (shiftId !== "ALL" && q.shiftId !== shiftId) return false;
      if (subjectId !== "ALL" && q.subjectId !== subjectId) return false;

      if (query) {
        const hay = [
          getLocalizedText(q.questionText, "en"),
          getLocalizedText(q.questionText, "hi"),
          getLocalizedText(q.topic, "en"),
          getLocalizedText(q.topic, "hi")
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }

  render(state) {
    const { lang, exams, subjects, questions, filters } = state;

    // 1. Update KPI Header Counts
    const allShiftsCount = exams.reduce((acc, ex) => acc + (ex.shifts ? ex.shifts.length : 0), 0);
    document.getElementById("stat-total-questions").textContent = String(questions.length);
    document.getElementById("stat-total-shifts").textContent = String(allShiftsCount);
    document.getElementById("stat-attempts").textContent = String(state.attemptHistory.length);

    // 2. Render Cascade Level 1: Exam Dropdown
    this.elExam.innerHTML = `<option value="ALL">${t("all_exams", lang)} (${exams.length})</option>` +
      exams
        .map((ex) => {
          const selected = filters.examId === ex.id ? "selected" : "";
          return `<option value="${ex.id}" ${selected}>${getLocalizedText(ex.name, lang)}</option>`;
        })
        .join("");

    // 3. Render Cascade Level 2: Shift Dropdown (Filtered by Exam)
    const availableShifts = this.getAvailableShifts(exams, filters.examId);
    this.elShift.innerHTML = `<option value="ALL">${t("all_shifts", lang)} (${availableShifts.length})</option>` +
      availableShifts
        .map((sh) => {
          const selected = filters.shiftId === sh.id ? "selected" : "";
          const prefix = filters.examId === "ALL" ? `[${sh.examCode}] ` : "";
          return `<option value="${sh.id}" ${selected}>${prefix}${getLocalizedText(sh.label, lang)}</option>`;
        })
        .join("");

    // 4. Render Cascade Level 3: Subject Dropdown & Quick Chips (Filtered by Exam + Shift)
    const availableSubjects = this.getAvailableSubjects(state, filters.examId, filters.shiftId);
    const baseScopeQuestions = questions.filter(
      (q) =>
        (filters.examId === "ALL" || q.examId === filters.examId) &&
        (filters.shiftId === "ALL" || q.shiftId === filters.shiftId)
    );

    this.elSubject.innerHTML = `<option value="ALL">${t("all_subjects", lang)} (${baseScopeQuestions.length})</option>` +
      availableSubjects
        .map((sub) => {
          const count = baseScopeQuestions.filter((q) => q.subjectId === sub.id).length;
          const selected = filters.subjectId === sub.id ? "selected" : "";
          return `<option value="${sub.id}" ${selected}>${getLocalizedText(sub.name, lang)} (${count})</option>`;
        })
        .join("");

    this.#renderSubjectChips(availableSubjects, baseScopeQuestions, filters.subjectId, lang);

    // 5. Render Filtered Question / Shift Cards
    const filteredQuestions = this.getFilteredQuestions(state);
    this.elCountBadge.textContent = String(filteredQuestions.length);
    this.elStartBtn.disabled = filteredQuestions.length === 0;
    this.#renderBreadcrumb(state);
    this.#renderCards(filteredQuestions, exams, subjects, lang);
  }

  #renderSubjectChips(availableSubjects, scopedQuestions, activeSubjectId, lang) {
    const allBtn = `
      <button type="button" class="chip-btn ${activeSubjectId === "ALL" ? "active" : ""}" data-chip-subject="ALL">
        <span>${t("all_subjects", lang)}</span>
        <span class="chip-count">${scopedQuestions.length}</span>
      </button>`;

    const subBtns = availableSubjects
      .map((sub) => {
        const count = scopedQuestions.filter((q) => q.subjectId === sub.id).length;
        const active = activeSubjectId === sub.id ? "active" : "";
        return `
          <button type="button" class="chip-btn ${active}" data-chip-subject="${sub.id}">
            <span>${getLocalizedText(sub.name, lang)}</span>
            <span class="chip-count">${count}</span>
          </button>`;
      })
      .join("");

    this.elChips.innerHTML = allBtn + subBtns;
    this.elChips.querySelectorAll("[data-chip-subject]").forEach((btn) => {
      btn.addEventListener("click", () => {
        store.setFilters({ subjectId: btn.getAttribute("data-chip-subject") });
      });
    });
  }

  #renderBreadcrumb(state) {
    const { filters, exams, subjects, lang } = state;
    const parts = [];
    if (filters.examId !== "ALL") {
      const ex = exams.find((e) => e.id === filters.examId);
      if (ex) parts.push(getLocalizedText(ex.name, lang));
    }
    if (filters.shiftId !== "ALL") {
      const sh = this.getAvailableShifts(exams, filters.examId).find((s) => s.id === filters.shiftId);
      if (sh) parts.push(getLocalizedText(sh.label, lang));
    }
    if (filters.subjectId !== "ALL") {
      const sub = subjects.find((s) => s.id === filters.subjectId);
      if (sub) parts.push(getLocalizedText(sub.name, lang));
    }
    this.elSummary.textContent = parts.length ? `• ${parts.join(" › ")}` : "";
  }

  #renderCards(filteredQuestions, exams, subjects, lang) {
    if (filteredQuestions.length === 0) {
      this.elGrid.innerHTML = `
        <div class="empty-state">
          <h3>${t("no_results_title", lang)}</h3>
          <p>${t("no_results_desc", lang)}</p>
        </div>`;
      return;
    }

    // Group matching questions by Shift + Subject so aspirants see clean practice packs
    const groups = new Map();
    for (const q of filteredQuestions) {
      const key = `${q.shiftId}__${q.subjectId}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(q);
    }

    const cardsHtml = Array.from(groups.values())
      .map((groupQuestions) => {
        const sample = groupQuestions[0];
        const exam = exams.find((e) => e.id === sample.examId);
        const shift = exam?.shifts?.find((s) => s.id === sample.shiftId);
        const subject = subjects.find((s) => s.id === sample.subjectId);

        return `
          <article class="shift-card">
            <div>
              <div class="card-badges">
                <span class="badge-exam">${exam ? exam.code : sample.examId}</span>
                <span class="badge-subject">${subject ? getLocalizedText(subject.name, lang) : sample.subjectId}</span>
              </div>
              <h3 class="shift-title">${shift ? getLocalizedText(shift.label, lang) : sample.shiftId}</h3>
              <div class="shift-meta">${getLocalizedText(sample.topic, lang)} &bull; ${sample.difficulty}</div>
              <div class="question-preview" style="margin-top:0.75rem;">
                <strong>Q1:</strong> ${getLocalizedText(sample.questionText, lang)}
              </div>
            </div>
            <div class="card-footer">
              <span class="q-count-label">${groupQuestions.length} ${t("questions_unit", lang)}</span>
              <button type="button" class="btn-primary" data-launch-shift="${sample.shiftId}" data-launch-subject="${sample.subjectId}">
                ${t("btn_practice_shift", lang)} &rarr;
              </button>
            </div>
          </article>`;
      })
      .join("");

    this.elGrid.innerHTML = cardsHtml;

    this.elGrid.querySelectorAll("[data-launch-shift]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const shiftId = btn.getAttribute("data-launch-shift");
        const subjectId = btn.getAttribute("data-launch-subject");
        const pack = filteredQuestions.filter(
          (q) => q.shiftId === shiftId && q.subjectId === subjectId
        );
        window.dispatchEvent(
          new CustomEvent("ssc:start-quiz", {
            detail: { shiftId, subjectId, questions: pack }
          })
        );
      });
    });
  }
}
