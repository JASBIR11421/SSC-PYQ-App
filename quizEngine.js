// js/quizEngine.js — Modular SSC PYQ Quiz Engine (Per-Question Timer, +2/-0.50 Scoring, Instant Green/Red Evaluation & Submit Trigger)
import { store } from "./state.js";
import { getLocalizedText, applyStaticTranslations } from "./i18n.js";

const SSC_MARKING = Object.freeze({
  CORRECT: 2.0,
  WRONG: -0.5,
  UNATTEMPTED: 0.0,
  DEFAULT_QUESTION_SEC: 35
});

const QUIZ_I18N = {
  en: {
    quiz_mode_subtitle: "TCS Pattern Live Mock Engine",
    quiz_live_score: "Score",
    quiz_time_left: "Time",
    quiz_prev: "Previous",
    quiz_next: "Save & Next",
    quiz_mark_review: "Mark for Review",
    quiz_unmark_review: "Unmark Review",
    quiz_submit_test: "Submit Test",
    quiz_final_submit: "Finish & Submit Test",
    quiz_live_scorecard: "Real-Time SSC Scorecard",
    quiz_net_marks: "Net Marks",
    quiz_correct: "Correct (+2)",
    quiz_wrong: "Wrong (-0.5)",
    quiz_skipped: "Unattempted",
    quiz_palette: "Question Palette",
    legend_correct: "Correct",
    legend_wrong: "Wrong",
    legend_review: "Review",
    legend_timeout: "Time Out",
    modal_submit_title: "Submit Final SSC Mock Test?",
    modal_submit_desc: "Once submitted, timers will lock and your final SSC scorecard and detailed solutions will be generated.",
    modal_continue_test: "Continue Test",
    modal_confirm_submit: "Confirm & View Result",
    eval_correct_title: "Correct Answer!",
    eval_wrong_title: "Incorrect Answer",
    eval_timeout_title: "Time Expired for Question",
    tag_your_choice: "Your Choice",
    tag_correct_ans: "Correct Answer"
  },
  hi: {
    quiz_mode_subtitle: "TCS पैटर्न लाइव मॉक इंजन",
    quiz_live_score: "स्कोर",
    quiz_time_left: "समय",
    quiz_prev: "पिछला",
    quiz_next: "सहेजें और अगला",
    quiz_mark_review: "समीक्षा हेतु चिह्नित",
    quiz_unmark_review: "चिह्न हटाएँ",
    quiz_submit_test: "टेस्ट सबमिट करें",
    quiz_final_submit: "टेस्ट समाप्त और सबमिट करें",
    quiz_live_scorecard: "रियल-टाइम SSC स्कोरकार्ड",
    quiz_net_marks: "कुल अंक",
    quiz_correct: "सही (+2)",
    quiz_wrong: "गलत (-0.5)",
    quiz_skipped: "अनुत्तरित",
    quiz_palette: "प्रश्न पैलेट",
    legend_correct: "सही",
    legend_wrong: "गलत",
    legend_review: "समीक्षा",
    legend_timeout: "समय समाप्त",
    modal_submit_title: "क्या आप अंतिम SSC मॉक टेस्ट सबमिट करना चाहते हैं?",
    modal_submit_desc: "सबमिट करने के बाद टाइमर लॉक हो जाएगा और आपका अंतिम SSC स्कोरकार्ड व विस्तृत समाधान तैयार हो जाएगा।",
    modal_continue_test: "टेस्ट जारी रखें",
    modal_confirm_submit: "पुष्टि करें और परिणाम देखें",
    eval_correct_title: "सही उत्तर!",
    eval_wrong_title: "गलत उत्तर",
    eval_timeout_title: "इस प्रश्न का समय समाप्त हो गया",
    tag_your_choice: "आपका चयन",
    tag_correct_ans: "सही उत्तर"
  }
};

export class QuizEngineController {
  constructor(options = {}) {
    this.container = options.container || document.getElementById("quiz-view");
    this.onSubmitCallback = typeof options.onSubmit === "function" ? options.onSubmit : null;

    this.session = null;
    this.timerInterval = null;
    this.totalElapsedSec = 0;

    this.#cacheElements();
    this.#bindEvents();
  }

  #qt(key) {
    const lang = store.getState().lang || "en";
    return (QUIZ_I18N[lang] && QUIZ_I18N[lang][key]) || QUIZ_I18N.en[key] || key;
  }

  #formatSeconds(sec) {
    const safe = Math.max(0, Math.floor(Number(sec) || 0));
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  #cacheElements() {
    this.elLiveScorePill = document.getElementById("quiz-live-score-pill");
    this.elLiveScore = document.getElementById("quiz-live-score");
    this.elTimerPill = document.getElementById("quiz-timer-pill");
    this.elTimerDisplay = document.getElementById("quiz-timer-display");
    this.elTimerBar = document.getElementById("quiz-q-timer-bar");

    this.elExamBadge = document.getElementById("quiz-exam-badge");
    this.elSubjectBadge = document.getElementById("quiz-subject-badge");
    this.elTopicLabel = document.getElementById("quiz-topic-label");
    this.elProgressText = document.getElementById("quiz-progress-text");
    this.elStatsInline = document.getElementById("quiz-stats-inline");
    this.elProgressBar = document.getElementById("quiz-progress-bar");
    this.elProgressFill = document.getElementById("quiz-progress-fill");

    this.elQNumber = document.getElementById("quiz-q-number");
    this.elQDifficulty = document.getElementById("quiz-q-difficulty");
    this.elQStem = document.getElementById("quiz-question-stem");
    this.elOptionsList = document.getElementById("quiz-options-list");

    this.elFeedbackBanner = document.getElementById("quiz-feedback-banner");
    this.elFeedbackIcon = document.getElementById("quiz-feedback-icon");
    this.elFeedbackTitle = document.getElementById("quiz-feedback-title");
    this.elFeedbackDelta = document.getElementById("quiz-feedback-delta");
    this.elFeedbackExplanation = document.getElementById("quiz-feedback-explanation");

    this.elBtnPrev = document.getElementById("btn-quiz-prev");
    this.elBtnReview = document.getElementById("btn-quiz-mark-review");
    this.elBtnNext = document.getElementById("btn-quiz-next");
    this.elBtnSubmit = document.getElementById("btn-quiz-submit");
    this.elBtnSidebarSubmit = document.getElementById("btn-sidebar-submit");

    this.elScNet = document.getElementById("sc-net-score");
    this.elScCorrect = document.getElementById("sc-correct-count");
    this.elScWrong = document.getElementById("sc-wrong-count");
    this.elScUnattempted = document.getElementById("sc-unattempted-count");
    this.elTotalElapsed = document.getElementById("quiz-total-elapsed");
    this.elPaletteGrid = document.getElementById("quiz-palette-grid");

    this.elSubmitModal = document.getElementById("quiz-submit-modal");
    this.elModalSummary = document.getElementById("modal-submit-summary");
    this.elBtnModalClose = document.getElementById("btn-modal-close");
    this.elBtnModalCancel = document.getElementById("btn-modal-cancel");
    this.elBtnModalConfirm = document.getElementById("btn-modal-confirm-submit");
  }

  #bindEvents() {
    window.addEventListener("ssc:start-quiz", (e) => {
      const detail = e.detail || {};
      this.startSession(detail.questions || [], detail);
    });

    store.subscribe((state) => {
      this.#applyBilingualLabels(state.lang);
      if (this.session) {
        this.render();
      }
    });

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        store.setLang(btn.getAttribute("data-lang"));
      });
    });

    this.elBtnPrev?.addEventListener("click", () => this.goToQuestion(this.session.currentIndex - 1));
    this.elBtnNext?.addEventListener("click", () => {
      if (this.session.currentIndex < this.session.questions.length - 1) {
        this.goToQuestion(this.session.currentIndex + 1);
      } else {
        this.openSubmitConfirmation();
      }
    });

    this.elBtnReview?.addEventListener("click", () => this.toggleMarkForReview());
    this.elBtnSubmit?.addEventListener("click", () => this.openSubmitConfirmation());
    this.elBtnSidebarSubmit?.addEventListener("click", () => this.openSubmitConfirmation());

    this.elBtnModalClose?.addEventListener("click", () => this.closeSubmitConfirmation());
    this.elBtnModalCancel?.addEventListener("click", () => this.closeSubmitConfirmation());
    this.elBtnModalConfirm?.addEventListener("click", () => this.submitTest("USER_CONFIRMED"));
  }

  startSession(questions, meta = {}) {
    if (!Array.isArray(questions) || questions.length === 0) return;

    this.stopTimer();
    this.totalElapsedSec = 0;

    this.session = {
      id: `ATTEMPT_${Date.now()}`,
      startedAt: new Date().toISOString(),
      submittedAt: null,
      isSubmitted: false,
      meta,
      questions,
      currentIndex: 0,
      responses: questions.map((q) => {
        const allocatedSec = Number(q.idealTimeSec) > 0 ? Number(q.idealTimeSec) : SSC_MARKING.DEFAULT_QUESTION_SEC;
        return {
          questionId: q.id,
          selectedIndex: null,
          isEvaluated: false,
          isCorrect: false,
          isTimedOut: false,
          markedForReview: false,
          marksAwarded: 0,
          allocatedSec,
          remainingSec: allocatedSec,
          timeSpentSec: 0
        };
      })
    };

    this.render();
    this.#startQuestionCountdown();
  }

  #startQuestionCountdown() {
    this.stopTimer();
    if (!this.session || this.session.isSubmitted) return;

    this.timerInterval = window.setInterval(() => {
      if (!this.session || this.session.isSubmitted) {
        this.stopTimer();
        return;
      }

      this.totalElapsedSec += 1;
      const idx = this.session.currentIndex;
      const resp = this.session.responses[idx];

      if (resp && !resp.isEvaluated && !resp.isTimedOut) {
        resp.timeSpentSec += 1;
        resp.remainingSec = Math.max(0, resp.remainingSec - 1);

        if (resp.remainingSec === 0) {
          this.#handleQuestionTimeout(idx);
          return;
        }
      }

      this.#updateTimerUI();
    }, 1000);
  }

  stopTimer() {
    if (this.timerInterval !== null) {
      window.clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  #handleQuestionTimeout(index) {
    const resp = this.session.responses[index];
    if (!resp || resp.isEvaluated) return;

    resp.isTimedOut = true;
    resp.isEvaluated = true;
    resp.isCorrect = false;
    resp.marksAwarded = SSC_MARKING.UNATTEMPTED;

    this.render();
  }

  selectOption(optionIndex) {
    if (!this.session || this.session.isSubmitted) return;
    const idx = this.session.currentIndex;
    const question = this.session.questions[idx];
    const resp = this.session.responses[idx];

    if (!question || !resp || resp.isEvaluated || resp.isTimedOut) return;

    const isCorrect = optionIndex === question.correctIndex;
    resp.selectedIndex = optionIndex;
    resp.isEvaluated = true;
    resp.isCorrect = isCorrect;
    resp.marksAwarded = isCorrect ? SSC_MARKING.CORRECT : SSC_MARKING.WRONG;

    this.render();
  }

  toggleMarkForReview() {
    if (!this.session || this.session.isSubmitted) return;
    const resp = this.session.responses[this.session.currentIndex];
    if (!resp) return;
    resp.markedForReview = !resp.markedForReview;
    this.render();
  }

  goToQuestion(nextIndex) {
    if (!this.session) return;
    if (nextIndex < 0 || nextIndex >= this.session.questions.length) return;
    this.session.currentIndex = nextIndex;
    this.render();
  }

  computeLiveScorecard() {
    if (!this.session) {
      return { netScore: 0, correct: 0, wrong: 0, unattempted: 0, timedOut: 0, accuracy: 0 };
    }

    let netScore = 0;
    let correct = 0;
    let wrong = 0;
    let unattempted = 0;
    let timedOut = 0;

    for (const r of this.session.responses) {
      if (r.selectedIndex === null) {
        unattempted += 1;
        if (r.isTimedOut) timedOut += 1;
      } else if (r.isCorrect) {
        correct += 1;
        netScore += SSC_MARKING.CORRECT;
      } else {
        wrong += 1;
        netScore += SSC_MARKING.WRONG;
      }
    }

    const attempted = correct + wrong;
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 1000) / 10 : 0;

    return {
      netScore: Number(netScore.toFixed(2)),
      correct,
      wrong,
      unattempted,
      timedOut,
      attempted,
      accuracy
    };
  }

  openSubmitConfirmation() {
    if (!this.session || this.session.isSubmitted) return;
    const stats = this.computeLiveScorecard();
    const total = this.session.questions.length;

    if (this.elModalSummary) {
      this.elModalSummary.innerHTML = `
        <div><strong>Total Questions:</strong> ${total}</div>
        <div><strong>Net SSC Score:</strong> ${stats.netScore.toFixed(2)}</div>
        <div style="color:var(--success)"><strong>Correct (+2):</strong> ${stats.correct}</div>
        <div style="color:var(--danger)"><strong>Wrong (-0.50):</strong> ${stats.wrong}</div>
        <div><strong>Unattempted (0):</strong> ${stats.unattempted}</div>
        <div><strong>Time Taken:</strong> ${this.#formatSeconds(this.totalElapsedSec)}</div>
      `;
    }

    if (this.elSubmitModal) {
      this.elSubmitModal.hidden = false;
    }
  }

  closeSubmitConfirmation() {
    if (this.elSubmitModal) {
      this.elSubmitModal.hidden = true;
    }
  }

  submitTest(triggerSource = "USER_CONFIRMED") {
    if (!this.session || this.session.isSubmitted) return;

    this.stopTimer();
    this.closeSubmitConfirmation();
    this.session.isSubmitted = true;
    this.session.submittedAt = new Date().toISOString();

    const scorecard = this.computeLiveScorecard();
    const attemptSummary = {
      attemptId: this.session.id,
      triggerSource,
      startedAt: this.session.startedAt,
      submittedAt: this.session.submittedAt,
      totalTimeSec: this.totalElapsedSec,
      markingScheme: { positive: SSC_MARKING.CORRECT, negative: SSC_MARKING.WRONG },
      scorecard,
      questions: this.session.questions,
      responses: this.session.responses
    };

    const prevHistory = store.getState().attemptHistory || [];
    const nextHistory = [attemptSummary, ...prevHistory];
    try {
      localStorage.setItem("ssc_pyq_history", JSON.stringify(nextHistory));
    } catch (_) {}

    store.setState({
      attemptHistory: nextHistory,
      lastSubmittedAttempt: attemptSummary
    });

    window.dispatchEvent(
      new CustomEvent("ssc:quiz-submitted", {
        detail: attemptSummary
      })
    );

    if (this.onSubmitCallback) {
      this.onSubmitCallback(attemptSummary);
    }

    this.render();
  }

  #applyBilingualLabels(lang) {
    applyStaticTranslations(lang);
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-lang") === lang);
    });
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (QUIZ_I18N.en[key]) {
        el.textContent = this.#qt(key);
      }
    });
  }

  #updateTimerUI() {
    if (!this.session) return;
    const resp = this.session.responses[this.session.currentIndex];
    const rem = resp ? resp.remainingSec : 0;
    const alloc = resp ? resp.allocatedSec : SSC_MARKING.DEFAULT_QUESTION_SEC;
    const pct = alloc > 0 ? Math.max(0, Math.min(100, (rem / alloc) * 100)) : 0;

    if (this.elTimerDisplay) {
      this.elTimerDisplay.textContent = this.#formatSeconds(rem);
    }
    if (this.elTotalElapsed) {
      this.elTotalElapsed.textContent = this.#formatSeconds(this.totalElapsedSec);
    }

    const isPaused = resp.isEvaluated || resp.isTimedOut || this.session.isSubmitted;
    const stateClass = rem <= 5 ? "danger" : rem <= 12 ? "warning" : "";

    if (this.elTimerPill) {
      this.elTimerPill.className = `quiz-timer-pill ${stateClass} ${isPaused ? "paused" : ""}`.trim();
    }
    if (this.elTimerBar) {
      this.elTimerBar.style.width = `${pct}%`;
      this.elTimerBar.className = `q-timer-bar-fill ${stateClass}`.trim();
    }
  }

  render() {
    if (!this.session) return;
    const state = store.getState();
    const lang = state.lang || "en";
    const { questions, responses, currentIndex, isSubmitted } = this.session;
    const question = questions[currentIndex];
    const resp = responses[currentIndex];
    const stats = this.computeLiveScorecard();

    this.#applyBilingualLabels(lang);

    const formattedScore = stats.netScore.toFixed(2);
    if (this.elLiveScore) this.elLiveScore.textContent = formattedScore;
    if (this.elLiveScorePill) {
      this.elLiveScorePill.classList.toggle("negative-score", stats.netScore < 0);
    }
    if (this.elScNet) this.elScNet.textContent = formattedScore;
    if (this.elScCorrect) this.elScCorrect.textContent = String(stats.correct);
    if (this.elScWrong) this.elScWrong.textContent = String(stats.wrong);
    if (this.elScUnattempted) this.elScUnattempted.textContent = String(stats.unattempted);

    const examObj = (state.exams || []).find((e) => e.id === question.examId);
    const subObj = (state.subjects || []).find((s) => s.id === question.subjectId);
    if (this.elExamBadge) this.elExamBadge.textContent = examObj ? examObj.code : question.examId;
    if (this.elSubjectBadge) {
      this.elSubjectBadge.textContent = subObj ? getLocalizedText(subObj.name, lang) : question.subjectId;
    }
    if (this.elTopicLabel) {
      this.elTopicLabel.textContent = getLocalizedText(question.topic, lang);
    }

    const total = questions.length;
    const pctDone = Math.round(((currentIndex + 1) / total) * 100);
    if (this.elProgressText) {
      this.elProgressText.textContent =
        lang === "hi" ? `प्रश्न ${currentIndex + 1} / ${total}` : `Question ${currentIndex + 1} of ${total}`;
    }
    if (this.elStatsInline) {
      this.elStatsInline.textContent =
        lang === "hi"
          ? `सही: ${stats.correct} • गलत: ${stats.wrong} • अनुत्तरित: ${stats.unattempted}`
          : `Correct: ${stats.correct} • Wrong: ${stats.wrong} • Unattempted: ${stats.unattempted}`;
    }
    if (this.elProgressFill) this.elProgressFill.style.width = `${pctDone}%`;
    if (this.elProgressBar) this.elProgressBar.setAttribute("aria-valuenow", String(pctDone));

    if (this.elQNumber) this.elQNumber.textContent = `Q${currentIndex + 1}`;
    if (this.elQDifficulty) this.elQDifficulty.textContent = question.difficulty || "Moderate";
    if (this.elQStem) this.elQStem.textContent = getLocalizedText(question.questionText, lang);

    const optionLetters = ["A", "B", "C", "D"];
    const localizedOptions =
      (question.options && (question.options[lang] || question.options.en)) || [];

    if (this.elOptionsList) {
      this.elOptionsList.innerHTML = localizedOptions
        .map((optText, optIdx) => {
          let stateClass = "";
          let statusBadge = "";

          if (resp.isEvaluated || resp.isTimedOut || isSubmitted) {
            if (optIdx === question.correctIndex) {
              stateClass = "opt-correct";
              statusBadge = `<span class="opt-status-tag">${this.#qt("tag_correct_ans")} (+2.00)</span>`;
            } else if (optIdx === resp.selectedIndex && !resp.isCorrect) {
              stateClass = "opt-wrong";
              statusBadge = `<span class="opt-status-tag">${this.#qt("tag_your_choice")} (-0.50)</span>`;
            }
          }

          const disabledAttr = resp.isEvaluated || resp.isTimedOut || isSubmitted ? "disabled" : "";
          return `
            <button
              type="button"
              class="quiz-option-btn ${stateClass}"
              data-option-index="${optIdx}"
              role="radio"
              aria-checked="${resp.selectedIndex === optIdx}"
              ${disabledAttr}
            >
              <span class="opt-main">
                <span class="opt-key">${optionLetters[optIdx] || optIdx + 1}</span>
                <span class="opt-text">${optText}</span>
              </span>
              ${statusBadge}
            </button>
          `;
        })
        .join("");

      this.elOptionsList.querySelectorAll(".quiz-option-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const chosen = Number(btn.getAttribute("data-option-index"));
          this.selectOption(chosen);
        });
      });
    }

    if (this.elFeedbackBanner) {
      if (resp.isEvaluated || resp.isTimedOut) {
        this.elFeedbackBanner.hidden = false;
        const shortcutText = getLocalizedText(question.solutions?.shortcutMethod, lang);
        const basicText = getLocalizedText(question.solutions?.basicMethod, lang);

        if (resp.isTimedOut && resp.selectedIndex === null) {
          this.elFeedbackBanner.className = "quiz-feedback-banner is-timeout";
          this.elFeedbackIcon.textContent = "⏱️";
          this.elFeedbackTitle.textContent = this.#qt("eval_timeout_title");
          this.elFeedbackDelta.textContent = "0.00 Marks";
        } else if (resp.isCorrect) {
          this.elFeedbackBanner.className = "quiz-feedback-banner is-correct";
          this.elFeedbackIcon.textContent = "✅";
          this.elFeedbackTitle.textContent = this.#qt("eval_correct_title");
          this.elFeedbackDelta.textContent = "+2.00 Marks";
        } else {
          this.elFeedbackBanner.className = "quiz-feedback-banner is-wrong";
          this.elFeedbackIcon.textContent = "❌";
          this.elFeedbackTitle.textContent = this.#qt("eval_wrong_title");
          this.elFeedbackDelta.textContent = "-0.50 Marks";
        }

        this.elFeedbackExplanation.textContent = shortcutText || basicText || "";
      } else {
        this.elFeedbackBanner.hidden = true;
      }
    }

    if (this.elBtnPrev) this.elBtnPrev.disabled = currentIndex === 0;
    if (this.elBtnReview) {
      this.elBtnReview.textContent = resp.markedForReview
        ? this.#qt("quiz_unmark_review")
        : this.#qt("quiz_mark_review");
    }

    if (this.elPaletteGrid) {
      this.elPaletteGrid.innerHTML = responses
        .map((r, i) => {
          let cls = "palette-num-btn";
          if (i === currentIndex) cls += " current";
          if (r.selectedIndex !== null && r.isCorrect) cls += " status-correct";
          else if (r.selectedIndex !== null && !r.isCorrect) cls += " status-wrong";
          else if (r.isTimedOut) cls += " status-timeout";
          else if (r.markedForReview) cls += " status-review";

          return `<button type="button" class="${cls}" data-jump-index="${i}">${i + 1}</button>`;
        })
        .join("");

      this.elPaletteGrid.querySelectorAll("[data-jump-index]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.goToQuestion(Number(btn.getAttribute("data-jump-index")));
        });
      });
    }

    this.#updateTimerUI();
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  if (!document.getElementById("quiz-engine-root")) return;
  const controller = new QuizEngineController();
  window.sscQuizEngine = controller;

  if (!controller.session) {
    try {
      const res = await fetch("data/database.json");
      if (res.ok) {
        const db = await res.json();
        store.setState({
          exams: db.exams || [],
          subjects: db.subjects || [],
          questions: db.questions || []
        });
        if (Array.isArray(db.questions) && db.questions.length > 0) {
          controller.startSession(db.questions, { source: "standalone_bootstrap" });
        }
      }
    } catch (_) {}
  }
});
