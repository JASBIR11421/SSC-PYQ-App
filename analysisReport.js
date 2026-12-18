// js/analysisReport.js — Modular Detailed Analysis, Dual-Approach Solutions & One-Click PDF Report Generator
import { store } from "./state.js";
import { getLocalizedText, applyStaticTranslations } from "./i18n.js";

const ANALYSIS_I18N = {
  en: {
    analysis_mode_subtitle: "Detailed Scorecard & Dual Solutions",
    btn_download_pdf: "Download PDF Report",
    btn_generating_pdf: "Preparing PDF...",
    analysis_select_attempt: "Select Test Attempt",
    btn_retake_test: "Re-Attempt Set",
    kpi_net_score: "Net SSC Score",
    kpi_accuracy: "Accuracy Rate",
    kpi_time_efficiency: "Time & Pace",
    kpi_breakdown: "Attempt Breakdown",
    section_subject_perf: "Subject-Wise Performance & Time",
    hint_subject_bars: "Accuracy & Net Marks",
    section_topic_diag: "Strong vs. Weak Topic Diagnostics",
    hint_actionable_focus: "Priority Revision Focus",
    bucket_strong_topics: "Strong Topics (>=75% Accuracy)",
    bucket_weak_topics: "Weak / Time-Heavy Topics",
    section_dual_solutions: "Question-by-Question Analysis & Dual-Approach Solutions",
    subtitle_dual_solutions:
      "Compare foundational Step-by-Step Basic concepts with 30-second Competitive Exam Shortcuts.",
    filter_all: "All",
    filter_wrong: "Wrong",
    filter_skipped: "Skipped / Timeout",
    filter_correct: "Correct",
    view_both: "Both Methods",
    view_shortcut_only: "Shortcut Focus",
    view_basic_only: "Basic Focus",
    approach_basic_title: "Step-by-Step Basic Method",
    approach_basic_hint: "Conceptual Foundation",
    approach_shortcut_title: "Fast Shortcut Method",
    approach_shortcut_hint: "< 30s Exam Trick",
    verdict_correct: "Correct (+2.00)",
    verdict_incorrect: "Wrong (-0.50)",
    verdict_timeout: "Timed Out (0.00)",
    verdict_skipped: "Unattempted (0.00)",
    tag_correct_answer: "Correct Answer",
    tag_your_answer: "Your Answer",
    no_strong_topics: "Complete more questions at >=75% accuracy to unlock strong topics.",
    no_weak_topics: "Great job! No weak topics detected in this attempt.",
    pdf_ready_msg: "PDF report ready! Use 'Save as PDF' in the print dialog or direct download."
  },
  hi: {
    analysis_mode_subtitle: "विस्तृत स्कोरकार्ड और दोहरे समाधान",
    btn_download_pdf: "PDF रिपोर्ट डाउनलोड करें",
    btn_generating_pdf: "PDF तैयार हो रही है...",
    analysis_select_attempt: "परीक्षा प्रयास चुनें",
    btn_retake_test: "पुनः अभ्यास करें",
    kpi_net_score: "शुद्ध SSC स्कोर",
    kpi_accuracy: "सटीकता दर (Accuracy)",
    kpi_time_efficiency: "समय और गति",
    kpi_breakdown: "प्रयास विवरण",
    section_subject_perf: "विषय-वार प्रदर्शन और समय",
    hint_subject_bars: "सटीकता और शुद्ध अंक",
    section_topic_diag: "मजबूत बनाम कमजोर टॉपिक विश्लेषण",
    hint_actionable_focus: "प्राथमिक रिवीजन फोकस",
    bucket_strong_topics: "मजबूत टॉपिक (>=75% सटीकता)",
    bucket_weak_topics: "कमजोर / अधिक समय लेने वाले टॉपिक",
    section_dual_solutions: "प्रश्न-वार विश्लेषण और दोहरे समाधान (Basic + Shortcut)",
    subtitle_dual_solutions:
      "बुनियादी अवधारणाओं (Basic) और 30-सेकंड की प्रतियोगी परीक्षा ट्रिक्स (Shortcut) की तुलना करें।",
    filter_all: "सभी",
    filter_wrong: "गलत",
    filter_skipped: "छोड़े गए / समय समाप्त",
    filter_correct: "सही",
    view_both: "दोनों विधियाँ",
    view_shortcut_only: "केवल शॉर्टकट",
    view_basic_only: "केवल बेसिक",
    approach_basic_title: "चरण-दर-चरण बेसिक विधि (Basic)",
    approach_basic_hint: "अवधारणात्मक समझ",
    approach_shortcut_title: "तेज़ शॉर्टकट विधि (Shortcut)",
    approach_shortcut_hint: "< 30 सेकंड परीक्षा ट्रिक",
    verdict_correct: "सही (+2.00)",
    verdict_incorrect: "गलत (-0.50)",
    verdict_timeout: "समय समाप्त (0.00)",
    verdict_skipped: "अनुत्तरित (0.00)",
    tag_correct_answer: "सही उत्तर",
    tag_your_answer: "आपका उत्तर",
    no_strong_topics: "मजबूत टॉपिक देखने के लिए >=75% सटीकता के साथ अधिक प्रश्न हल करें।",
    no_weak_topics: "शानदार! इस प्रयास में कोई कमजोर टॉपिक नहीं पाया गया।",
    pdf_ready_msg: "PDF रिपोर्ट तैयार है! डाउनलोड करने के लिए 'Save as PDF' चुनें।"
  }
};

export class AnalysisReportController {
  constructor(options = {}) {
    this.container = options.container || document.getElementById("analysis-view");
    this.onRetakeCallback = typeof options.onRetake === "function" ? options.onRetake : null;

    this.attempts = [];
    this.activeAttempt = null;
    this.statusFilter = "all"; // 'all' | 'incorrect' | 'unattempted' | 'correct'
    this.approachView = "dual"; // 'dual' | 'shortcut' | 'basic'

    this.#cacheElements();
    this.#bindEvents();
  }

  #at(key) {
    const lang = store.getState().lang || "en";
    return (ANALYSIS_I18N[lang] && ANALYSIS_I18N[lang][key]) || ANALYSIS_I18N.en[key] || key;
  }

  #formatSeconds(sec) {
    const safe = Math.max(0, Math.floor(Number(sec) || 0));
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  #escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  #cacheElements() {
    this.elAttemptSelect = document.getElementById("analysis-attempt-select");
    this.elPrintMeta = document.getElementById("print-report-meta");

    this.elKpiNetScore = document.getElementById("kpi-net-score");
    this.elKpiScorePct = document.getElementById("kpi-score-pct");
    this.elKpiAccuracy = document.getElementById("kpi-accuracy");
    this.elKpiAttemptRatio = document.getElementById("kpi-attempt-ratio");
    this.elKpiTotalTime = document.getElementById("kpi-total-time");
    this.elKpiAvgTime = document.getElementById("kpi-avg-time");
    this.elKpiCorrectCount = document.getElementById("kpi-correct-count");
    this.elKpiWrongCount = document.getElementById("kpi-wrong-count");
    this.elKpiSkippedCount = document.getElementById("kpi-skipped-count");
    this.elKpiNegativeLoss = document.getElementById("kpi-negative-loss");

    this.elSubjectList = document.getElementById("subject-breakdown-list");
    this.elStrongTopics = document.getElementById("strong-topics-list");
    this.elWeakTopics = document.getElementById("weak-topics-list");
    this.elQuestionsList = document.getElementById("analysis-questions-list");

    this.elBtnPdfTop = document.getElementById("btn-download-pdf");
    this.elBtnPdfInline = document.getElementById("btn-download-pdf-inline");
    this.elBtnRetake = document.getElementById("btn-retake-test");
    this.elPdfToast = document.getElementById("pdf-status-toast");
  }

  #bindEvents() {
    window.addEventListener("ssc:quiz-submitted", (e) => {
      if (e.detail) {
        this.loadAttempt(e.detail);
      }
    });

    store.subscribe((state) => {
      this.#applyBilingualLabels(state.lang);
      if (this.activeAttempt) {
        this.render();
      }
    });

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        store.setLang(btn.getAttribute("data-lang"));
      });
    });

    this.elAttemptSelect?.addEventListener("change", (e) => {
      const selectedId = e.target.value;
      const found = this.attempts.find((a) => a.attemptId === selectedId);
      if (found) {
        this.activeAttempt = found;
        this.render();
      }
    });

    document.querySelectorAll(".status-filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.statusFilter = btn.getAttribute("data-filter") || "all";
        document.querySelectorAll(".status-filter-btn").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        this.#renderQuestionSolutions();
      });
    });

    document.querySelectorAll(".approach-mode-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.approachView = btn.getAttribute("data-approach-view") || "dual";
        document.querySelectorAll(".approach-mode-btn").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        this.#renderQuestionSolutions();
      });
    });

    this.elBtnPdfTop?.addEventListener("click", () => this.exportPdfReport());
    this.elBtnPdfInline?.addEventListener("click", () => this.exportPdfReport());

    this.elBtnRetake?.addEventListener("click", () => {
      if (!this.activeAttempt) return;
      const detail = {
        questions: this.activeAttempt.questions || [],
        source: "analysis_retake"
      };
      window.dispatchEvent(new CustomEvent("ssc:start-quiz", { detail }));
      if (this.onRetakeCallback) {
        this.onRetakeCallback(detail);
      }
    });
  }

  #applyBilingualLabels(lang) {
    applyStaticTranslations(lang);
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-lang") === lang);
    });
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (ANALYSIS_I18N.en[key]) {
        el.textContent = this.#at(key);
      }
    });
  }

  loadAttempt(attemptData) {
    if (!attemptData || !Array.isArray(attemptData.questions)) return;
    const existingIdx = this.attempts.findIndex((a) => a.attemptId === attemptData.attemptId);
    if (existingIdx >= 0) {
      this.attempts[existingIdx] = attemptData;
    } else {
      this.attempts = [attemptData, ...this.attempts];
    }
    this.activeAttempt = attemptData;
    this.#populateAttemptSelector();
    this.render();
  }

  loadFromHistoryOrSeed(fallbackQuestions = []) {
    const state = store.getState();
    const history = Array.isArray(state.attemptHistory) ? state.attemptHistory : [];
    if (history.length > 0) {
      this.attempts = history;
      this.activeAttempt = history[0];
      this.#populateAttemptSelector();
      this.render();
      return;
    }

    if (Array.isArray(fallbackQuestions) && fallbackQuestions.length > 0) {
      const demoAttempt = this.#buildDemoAttempt(fallbackQuestions);
      this.loadAttempt(demoAttempt);
    }
  }

  #buildDemoAttempt(questions) {
    const responses = questions.map((q, idx) => {
      const correctIdx = Number(q.correctIndex ?? 0);
      if (idx === 0) {
        return {
          questionId: q.id,
          selectedIndex: correctIdx,
          isEvaluated: true,
          isCorrect: true,
          isTimedOut: false,
          marksAwarded: 2.0,
          allocatedSec: q.idealTimeSec || 35,
          timeSpentSec: 22
        };
      }
      if (idx === 1) {
        const wrongIdx = (correctIdx + 1) % (q.options?.en?.length || 4);
        return {
          questionId: q.id,
          selectedIndex: wrongIdx,
          isEvaluated: true,
          isCorrect: false,
          isTimedOut: false,
          marksAwarded: -0.5,
          allocatedSec: q.idealTimeSec || 20,
          timeSpentSec: 18
        };
      }
      return {
        questionId: q.id,
        selectedIndex: null,
        isEvaluated: true,
        isCorrect: false,
        isTimedOut: idx === 2,
        marksAwarded: 0.0,
        allocatedSec: q.idealTimeSec || 30,
        timeSpentSec: idx === 2 ? (q.idealTimeSec || 30) : 9
      };
    });

    let netScore = 0;
    let correct = 0;
    let wrong = 0;
    let unattempted = 0;
    let totalTimeSec = 0;
    for (const r of responses) {
      netScore += r.marksAwarded;
      totalTimeSec += r.timeSpentSec;
      if (r.selectedIndex === null) unattempted += 1;
      else if (r.isCorrect) correct += 1;
      else wrong += 1;
    }

    const attempted = correct + wrong;
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 1000) / 10 : 0;

    return {
      attemptId: "SAMPLE_REVIEW_SESSION",
      submittedAt: new Date().toISOString(),
      totalTimeSec,
      scorecard: {
        netScore: Number(netScore.toFixed(2)),
        correct,
        wrong,
        unattempted,
        attempted,
        accuracy
      },
      questions,
      responses
    };
  }

  #populateAttemptSelector() {
    if (!this.elAttemptSelect) return;
    this.elAttemptSelect.innerHTML = this.attempts
      .map((att, index) => {
        const dt = att.submittedAt ? new Date(att.submittedAt).toLocaleString() : "Recent";
        const score = Number(att.scorecard?.netScore ?? 0).toFixed(2);
        const maxMarks = ((att.questions?.length || 0) * 2).toFixed(2);
        const selected = this.activeAttempt && att.attemptId === this.activeAttempt.attemptId ? "selected" : "";
        return `<option value="${this.#escapeHtml(att.attemptId)}" ${selected}>#${index + 1} • ${this.#escapeHtml(dt)} (${score} / ${maxMarks})</option>`;
      })
      .join("");
  }

  computeDiagnostics() {
    const attempt = this.activeAttempt;
    if (!attempt) return { subjects: [], strongTopics: [], weakTopics: [] };

    const state = store.getState();
    const subjectMap = new Map();
    const topicMap = new Map();

    (attempt.questions || []).forEach((q, idx) => {
      const resp = (attempt.responses || [])[idx] || {};
      const subId = q.subjectId || "GENERAL";
      const subObj = (state.subjects || []).find((s) => s.id === subId);

      if (!subjectMap.has(subId)) {
        subjectMap.set(subId, {
          id: subId,
          nameObj: subObj ? subObj.name : { en: subId, hi: subId },
          total: 0,
          attempted: 0,
          correct: 0,
          wrong: 0,
          netMarks: 0,
          timeSec: 0
        });
      }
      const sEntry = subjectMap.get(subId);
      sEntry.total += 1;
      sEntry.timeSec += Number(resp.timeSpentSec || 0);
      sEntry.netMarks += Number(resp.marksAwarded || 0);
      if (resp.selectedIndex !== null && resp.selectedIndex !== undefined) {
        sEntry.attempted += 1;
        if (resp.isCorrect) sEntry.correct += 1;
        else sEntry.wrong += 1;
      }

      const topicKey = getLocalizedText(q.topic, "en") || "General Topic";
      if (!topicMap.has(topicKey)) {
        topicMap.set(topicKey, {
          topicObj: q.topic || { en: topicKey, hi: topicKey },
          total: 0,
          attempted: 0,
          correct: 0,
          wrong: 0,
          avgTimeSec: 0,
          idealTimeSec: Number(q.idealTimeSec || 35)
        });
      }
      const tEntry = topicMap.get(topicKey);
      tEntry.total += 1;
      tEntry.avgTimeSec += Number(resp.timeSpentSec || 0);
      if (resp.selectedIndex !== null && resp.selectedIndex !== undefined) {
        tEntry.attempted += 1;
        if (resp.isCorrect) tEntry.correct += 1;
        else tEntry.wrong += 1;
      }
    });

    const subjects = Array.from(subjectMap.values()).map((s) => ({
      ...s,
      accuracy: s.attempted > 0 ? Math.round((s.correct / s.attempted) * 100) : 0
    }));

    const strongTopics = [];
    const weakTopics = [];

    topicMap.forEach((t) => {
      const avgSec = t.total > 0 ? Math.round(t.avgTimeSec / t.total) : 0;
      const acc = t.attempted > 0 ? Math.round((t.correct / t.attempted) * 100) : 0;
      const enriched = { ...t, avgSec, accuracy: acc };
      if (t.attempted > 0 && acc >= 75) {
        strongTopics.push(enriched);
      } else {
        weakTopics.push(enriched);
      }
    });

    return { subjects, strongTopics, weakTopics };
  }

  render() {
    if (!this.activeAttempt) return;
    const lang = store.getState().lang || "en";
    this.#applyBilingualLabels(lang);

    const { questions = [], responses = [], scorecard = {}, totalTimeSec = 0, submittedAt } = this.activeAttempt;
    const totalQ = questions.length;
    const maxMarks = totalQ * 2;
    const netScore = Number(scorecard.netScore ?? 0);
    const correct = Number(scorecard.correct ?? 0);
    const wrong = Number(scorecard.wrong ?? 0);
    const unattempted = Number(scorecard.unattempted ?? Math.max(0, totalQ - correct - wrong));
    const attempted = correct + wrong;
    const accuracy = attempted > 0 ? ((correct / attempted) * 100).toFixed(1) : "0.0";
    const scorePct = maxMarks > 0 ? Math.max(0, (netScore / maxMarks) * 100).toFixed(1) : "0.0";
    const avgSec = totalQ > 0 ? Math.round(totalTimeSec / totalQ) : 0;
    const negativeLoss = (wrong * 0.5).toFixed(2);

    if (this.elPrintMeta) {
      const dateLabel = submittedAt ? new Date(submittedAt).toLocaleString() : new Date().toLocaleString();
      this.elPrintMeta.textContent = `Attempt ID: ${this.activeAttempt.attemptId} • Date: ${dateLabel} • Medium: ${lang.toUpperCase()}`;
    }

    if (this.elKpiNetScore) this.elKpiNetScore.textContent = `${netScore.toFixed(2)} / ${maxMarks.toFixed(2)}`;
    if (this.elKpiScorePct) this.elKpiScorePct.textContent = `${scorePct}% of Max Marks`;
    if (this.elKpiAccuracy) this.elKpiAccuracy.textContent = `${accuracy}%`;
    if (this.elKpiAttemptRatio) this.elKpiAttemptRatio.textContent = `${attempted} / ${totalQ} Attempted`;
    if (this.elKpiTotalTime) this.elKpiTotalTime.textContent = this.#formatSeconds(totalTimeSec);
    if (this.elKpiAvgTime) this.elKpiAvgTime.textContent = `Avg ${avgSec}s / question`;
    if (this.elKpiCorrectCount) this.elKpiCorrectCount.textContent = `+${correct} Correct`;
    if (this.elKpiWrongCount) this.elKpiWrongCount.textContent = `-${wrong} Wrong`;
    if (this.elKpiSkippedCount) this.elKpiSkippedCount.textContent = `${unattempted} Skipped`;
    if (this.elKpiNegativeLoss) this.elKpiNegativeLoss.textContent = `Negative Marks Lost: -${negativeLoss}`;

    this.#renderDiagnostics(lang);
    this.#renderQuestionSolutions();
  }

  #renderDiagnostics(lang) {
    const { subjects, strongTopics, weakTopics } = this.computeDiagnostics();

    if (this.elSubjectList) {
      this.elSubjectList.innerHTML = subjects
        .map((s) => {
          const title = getLocalizedText(s.nameObj, lang);
          return `
            <div class="subject-row">
              <div class="subject-row-top">
                <span>${this.#escapeHtml(title)}</span>
                <span class="subject-row-meta">${s.netMarks.toFixed(2)} pts &bull; ${s.accuracy}% Acc &bull; ${this.#formatSeconds(s.timeSec)}</span>
              </div>
              <div class="subject-bar-track">
                <div class="subject-bar-fill" style="width: ${Math.min(100, Math.max(0, s.accuracy))}%;"></div>
              </div>
            </div>
          `;
        })
        .join("");
    }

    if (this.elStrongTopics) {
      this.elStrongTopics.innerHTML =
        strongTopics.length > 0
          ? strongTopics
              .map(
                (t) =>
                  `<li><strong>${this.#escapeHtml(getLocalizedText(t.topicObj, lang))}</strong> (${t.accuracy}% &bull; ${t.avgSec}s)</li>`
              )
              .join("")
          : `<li>${this.#escapeHtml(this.#at("no_strong_topics"))}</li>`;
    }

    if (this.elWeakTopics) {
      this.elWeakTopics.innerHTML =
        weakTopics.length > 0
          ? weakTopics
              .map(
                (t) =>
                  `<li><strong>${this.#escapeHtml(getLocalizedText(t.topicObj, lang))}</strong> (${t.accuracy}% &bull; ${t.avgSec}s)</li>`
              )
              .join("")
          : `<li>${this.#escapeHtml(this.#at("no_weak_topics"))}</li>`;
    }
  }

  #renderQuestionSolutions() {
    if (!this.elQuestionsList || !this.activeAttempt) return;
    const lang = store.getState().lang || "en";
    const state = store.getState();
    const { questions = [], responses = [] } = this.activeAttempt;
    const optionLetters = ["A", "B", "C", "D"];

    const cardsHtml = questions
      .map((q, idx) => {
        const resp = responses[idx] || {};
        const isUnattempted = resp.selectedIndex === null || resp.selectedIndex === undefined;
        const isCorrect = !isUnattempted && Boolean(resp.isCorrect);
        const statusKey = isUnattempted ? "unattempted" : isCorrect ? "correct" : "incorrect";

        if (this.statusFilter !== "all" && this.statusFilter !== statusKey) {
          return "";
        }

        const subObj = (state.subjects || []).find((s) => s.id === q.subjectId);
        const subjectLabel = subObj ? getLocalizedText(subObj.name, lang) : q.subjectId || "";
        const topicLabel = getLocalizedText(q.topic, lang);
        const stemText = getLocalizedText(q.questionText, lang);
        const optionsArr = (q.options && (q.options[lang] || q.options.en)) || [];
        const basicSol = getLocalizedText(q.solutions?.basicMethod, lang) || "—";
        const shortcutSol = getLocalizedText(q.solutions?.shortcutMethod, lang) || "—";

        const timeSpent = Number(resp.timeSpentSec || 0);
        const idealSec = Number(q.idealTimeSec || 35);
        const overTime = timeSpent > idealSec;

        const verdictLabel = isCorrect
          ? this.#at("verdict_correct")
          : !isUnattempted
          ? this.#at("verdict_incorrect")
          : resp.isTimedOut
          ? this.#at("verdict_timeout")
          : this.#at("verdict_skipped");

        const optionsHtml = optionsArr
          .map((optText, oIdx) => {
            const isAns = oIdx === Number(q.correctIndex);
            const isUserChoice = !isUnattempted && oIdx === Number(resp.selectedIndex);
            let cls = "rq-option-item";
            let tag = "";
            if (isAns) {
              cls += " is-correct";
              tag = `<span class="rq-opt-tag ans">${this.#escapeHtml(this.#at("tag_correct_answer"))}</span>`;
            } else if (isUserChoice) {
              cls += " is-user-wrong";
              tag = `<span class="rq-opt-tag you">${this.#escapeHtml(this.#at("tag_your_answer"))}</span>`;
            }

            return `
              <div class="${cls}">
                <span><strong>(${optionLetters[oIdx] || oIdx + 1})</strong> ${this.#escapeHtml(optText)}</span>
                ${tag}
              </div>
            `;
          })
          .join("");

        const showBasic = this.approachView === "dual" || this.approachView === "basic";
        const showShortcut = this.approachView === "dual" || this.approachView === "shortcut";
        const gridClass = showBasic && showShortcut ? "dual-solutions-grid" : "dual-solutions-grid single-col";

        return `
          <article class="review-question-card status-${statusKey}" data-question-id="${this.#escapeHtml(q.id)}">
            <div class="rq-header">
              <div class="rq-meta-left">
                <span class="rq-num">Q${idx + 1}</span>
                <span class="badge-subject">${this.#escapeHtml(subjectLabel)}</span>
                <span class="rq-topic">${this.#escapeHtml(topicLabel)}</span>
              </div>
              <div class="rq-meta-right">
                <span class="rq-time-pill ${overTime ? "over-time" : ""}">
                  &#9201; ${timeSpent}s / ${idealSec}s ideal
                </span>
                <span class="rq-verdict-badge ${statusKey}">${this.#escapeHtml(verdictLabel)}</span>
              </div>
            </div>

            <div class="rq-stem">${this.#escapeHtml(stemText)}</div>

            <div class="rq-options-grid">${optionsHtml}</div>

            <div class="${gridClass}">
              ${
                showBasic
                  ? `
                <div class="solution-box basic-approach">
                  <div class="solution-box-header">
                    <span class="approach-badge basic">&#128214; ${this.#escapeHtml(this.#at("approach_basic_title"))}</span>
                    <span class="approach-tag-hint">${this.#escapeHtml(this.#at("approach_basic_hint"))}</span>
                  </div>
                  <p class="solution-body">${this.#escapeHtml(basicSol)}</p>
                </div>
              `
                  : ""
              }

              ${
                showShortcut
                  ? `
                <div class="solution-box shortcut-approach">
                  <div class="solution-box-header">
                    <span class="approach-badge shortcut">&#9889; ${this.#escapeHtml(this.#at("approach_shortcut_title"))}</span>
                    <span class="approach-tag-hint">${this.#escapeHtml(this.#at("approach_shortcut_hint"))}</span>
                  </div>
                  <p class="solution-body">${this.#escapeHtml(shortcutSol)}</p>
                </div>
              `
                  : ""
              }
            </div>
          </article>
        `;
      })
      .join("");

    this.elQuestionsList.innerHTML = cardsHtml;
  }

  #showToast(message) {
    if (!this.elPdfToast) return;
    this.elPdfToast.textContent = message;
    this.elPdfToast.hidden = false;
    window.clearTimeout(this._toastTimer);
    this._toastTimer = window.setTimeout(() => {
      this.elPdfToast.hidden = true;
    }, 3600);
  }

  async exportPdfReport() {
    if (!this.activeAttempt) return;
    const prevApproach = this.approachView;
    const prevFilter = this.statusFilter;

    // Ensure full dual-approach solutions and all questions are visible for the PDF export
    this.approachView = "dual";
    this.statusFilter = "all";
    this.#renderQuestionSolutions();

    const setButtonsBusy = (busy) => {
      [this.elBtnPdfTop, this.elBtnPdfInline].forEach((btn) => {
        if (!btn) return;
        btn.disabled = busy;
      });
    };

    setButtonsBusy(true);
    const filename = `SSC_PYQ_Analysis_${this.activeAttempt.attemptId || "Report"}.pdf`;

    try {
      // 1. Direct client-side PDF download if html2pdf is bundled/loaded
      if (typeof window.html2pdf === "function" && this.container) {
        await window
          .html2pdf()
          .set({
            margin: [10, 10, 10, 10],
            filename,
            image: { type: "jpeg", quality: 0.96 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
            pagebreak: { mode: ["avoid-all", "css", "legacy"] }
          })
          .from(this.container)
          .save();
        this.#showToast(`${filename} downloaded.`);
      } else {
        // 2. Zero-dependency native browser print-to-PDF engine with @media print layout
        const originalTitle = document.title;
        document.title = filename.replace(/\.pdf$/i, "");
        this.#showToast(this.#at("pdf_ready_msg"));
        window.print();
        document.title = originalTitle;
      }
    } finally {
      setButtonsBusy(false);
      this.approachView = prevApproach;
      this.statusFilter = prevFilter;
      this.#renderQuestionSolutions();
    }
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  if (!document.getElementById("analysis-module-root")) return;

  const controller = new AnalysisReportController();
  window.sscAnalysisReport = controller;

  let seedQuestions = [];
  try {
    const res = await fetch("data/database.json");
    if (res.ok) {
      const db = await res.json();
      store.setState({
        exams: db.exams || [],
        subjects: db.subjects || [],
        questions: db.questions || []
      });
      seedQuestions = db.questions || [];
    }
  } catch (_) {}

  controller.loadFromHistoryOrSeed(seedQuestions);
});
