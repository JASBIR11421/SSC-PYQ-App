// js/performanceBooster.js — Performance Trends Dashboard & Calculation Booster Module
const STORAGE_KEYS = {
  HISTORY: 'ssc_pyq_history',
  LANG: 'ssc_pyq_lang',
  BOOSTER_STATS: 'ssc_pyq_booster_stats',
  SELECTED_ATTEMPT: 'ssc_pyq_selected_attempt_id',
};

const DICT = {
  en: {
    nav_back: 'Previous',
    app_title: 'SSC PYQ Portal',
    perf_mode_subtitle: 'Trends, Analytics & Calculation Booster',
    tab_perf_trends: 'Trends & History',
    tab_calc_booster: 'Calc Booster',
    perf_heading: 'Longitudinal Performance Trends & Exam Readiness',
    perf_subheading: 'Track SSC mock score trajectories (+2 / -0.50), accuracy progression, speed pace, and topic mastery across attempts.',
    btn_load_sample: 'Load Sample Trend Data',
    btn_open_booster: 'Launch Calc Booster →',
    perf_kpi_avg_score: 'Average Net Score',
    perf_kpi_accuracy: 'Cumulative Accuracy',
    perf_kpi_pace: 'Average Speed / Q',
    perf_kpi_streak: 'Booster Best & Streak',
    chart_score_title: 'Score & Accuracy Trajectory',
    chart_score_hint: 'Chronological normalized percentage & net score across tests',
    legend_score: 'Score %',
    legend_acc: 'Accuracy %',
    chart_subject_title: 'Subject-Wise Cumulative Mastery',
    chart_subject_hint: 'Accuracy & average solve time across SSC Tier-1 sections',
    history_log_title: 'Attempt History & Scorecard Log',
    history_log_hint: 'Click any attempt to inspect Dual-Approach Solutions in Analysis view',
    btn_clear_history: 'Clear History',
    col_date: 'Date',
    col_exam_shift: 'Exam & Shift',
    col_score: 'Net Score',
    col_accuracy: 'Accuracy',
    col_time: 'Avg Pace',
    col_action: 'Review',
    sub_speed_drill: '60s Rapid Fire Drill',
    sub_cheat_sheets: 'Tables, Squares & Fraction Values',
    drill_category_label: 'Drill Focus',
    drill_duration_label: 'Timer',
    btn_start_drill: 'Start Speed Drill',
    hud_time_left: 'Time Left',
    hud_score: 'Drill Score',
    hud_streak: 'Combo Streak',
    hud_qpm: 'Speed (Q/min)',
    btn_submit: 'Submit',
    btn_skip: 'Skip',
    btn_play_again: 'Run Another Sprint',
    drill_recent_title: 'Recent Speed Sprints',
    sheet_fractions: 'Percentage ↔ Fraction',
    sheet_squares: 'Squares (1–40) & Cubes (1–20)',
    sheet_tables: 'Prime Tables (13–29)',
    sheet_triplets: 'Pythagorean Triplets & Tricks',
    chk_memory_mode: 'Active Recall Mode (Hide Values — Hover/Tap to Reveal)',
    review_btn: 'View Solutions →',
    empty_history: 'No test attempts recorded yet. Take a practice test or click "Load Sample Trend Data" to preview trends.',
    empty_chart: 'Complete at least 1 test attempt to render your longitudinal score curve.',
    empty_sprints: 'No speed sprints yet. Start a 60s drill to set your baseline!',
  },
  hi: {
    nav_back: 'पिछला',
    app_title: 'SSC PYQ पोर्टल',
    perf_mode_subtitle: 'प्रदर्शन रुझान और कैलकुलेशन बूस्टर',
    tab_perf_trends: 'प्रदर्शन रुझान',
    tab_calc_booster: 'कैलकुलेशन बूस्टर',
    perf_heading: 'दीर्घकालिक प्रदर्शन रुझान और परीक्षा तैयारी',
    perf_subheading: 'एसएससी मॉक स्कोर (+2 / -0.50), सटीकता प्रगति, गति और विषयवार महारत को ट्रैक करें।',
    btn_load_sample: 'नमूना डेटा लोड करें',
    btn_open_booster: 'कैलकुलेशन बूस्टर खोलें →',
    perf_kpi_avg_score: 'औसत नेट स्कोर',
    perf_kpi_accuracy: 'कुल सटीकता',
    perf_kpi_pace: 'औसत गति / प्रश्न',
    perf_kpi_streak: 'बूस्टर सर्वश्रेष्ठ स्कोर',
    chart_score_title: 'स्कोर और सटीकता ग्राफ़',
    chart_score_hint: 'परीक्षाओं में कालानुक्रमिक प्रतिशत और नेट स्कोर',
    legend_score: 'स्कोर %',
    legend_acc: 'सटीकता %',
    chart_subject_title: 'विषयवार संचयी महारत',
    chart_subject_hint: 'एसएससी टियर-1 अनुभागों में सटीकता और औसत समय',
    history_log_title: 'प्रयास इतिहास और स्कोरकार्ड लॉग',
    history_log_hint: 'विस्तृत समाधान देखने के लिए किसी भी प्रयास पर क्लिक करें',
    btn_clear_history: 'इतिहास साफ़ करें',
    col_date: 'तिथि',
    col_exam_shift: 'परीक्षा और शिफ्ट',
    col_score: 'नेट स्कोर',
    col_accuracy: 'सटीकता',
    col_time: 'औसत समय',
    col_action: 'समीक्षा',
    sub_speed_drill: '60 सेकंड स्पीड ड्रिल',
    sub_cheat_sheets: 'पहाड़े, वर्ग और भिन्न मान',
    drill_category_label: 'अभ्यास प्रकार',
    drill_duration_label: 'टाइमर',
    btn_start_drill: 'स्पीड ड्रिल शुरू करें',
    hud_time_left: 'शेष समय',
    hud_score: 'ड्रिल स्कोर',
    hud_streak: 'लगातार सही',
    hud_qpm: 'गति (प्रश्न/मिनट)',
    btn_submit: 'जमा करें',
    btn_skip: 'छोड़ें',
    btn_play_again: 'फिर से अभ्यास करें',
    drill_recent_title: 'हालिया स्पीड स्प्रिंट',
    sheet_fractions: 'प्रतिशत ↔ भिन्न मान',
    sheet_squares: 'वर्ग (1–40) और घन (1–20)',
    sheet_tables: 'अभाज्य पहाड़े (13–29)',
    sheet_triplets: 'पाइथागोरस त्रिक और ट्रिक्स',
    chk_memory_mode: 'सक्रिय स्मरण मोड (मान छिपाएँ — देखने के लिए टैप करें)',
    review_btn: 'समाधान देखें →',
    empty_history: 'अभी तक कोई परीक्षा रिकॉर्ड नहीं है। रुझान देखने के लिए "नमूना डेटा लोड करें" पर क्लिक करें।',
    empty_chart: 'स्कोर ग्राफ़ देखने के लिए कम से कम 1 टेस्ट पूरा करें।',
    empty_sprints: 'अभी तक कोई स्पीड स्प्रिंट नहीं। अपनी गति जाँचने के लिए ड्रिल शुरू करें!',
  },
};

const SUBJECT_NAMES = {
  QUANT: { en: 'Quantitative Aptitude', hi: 'संख्यात्मक अभियोग्यता (गणित)' },
  REASONING: { en: 'General Intelligence & Reasoning', hi: 'सामान्य बुद्धिमत्ता एवं तर्कशक्ति' },
  ENGLISH: { en: 'English Comprehension', hi: 'अंग्रेजी भाषा एवं बोध' },
  GS: { en: 'General Awareness', hi: 'सामान्य जागरूकता (GS)' },
};

const CHEAT_SHEETS = {
  fractions: [
    { key: '1 / 2', val: '50%', note: 'Base half fraction' },
    { key: '1 / 3', val: '33.33% (33 1/3%)', note: '2/3 = 66.67%' },
    { key: '1 / 4', val: '25%', note: '3/4 = 75%' },
    { key: '1 / 5', val: '20%', note: '2/5 = 40%, 3/5 = 60%, 4/5 = 80%' },
    { key: '1 / 6', val: '16.67% (16 2/3%)', note: '5/6 = 83.33%' },
    { key: '1 / 7', val: '14.28% (14 2/7%)', note: '2/7 = 28.57%, 3/7 = 42.85%' },
    { key: '1 / 8', val: '12.5% (12 1/2%)', note: '3/8 = 37.5%, 5/8 = 62.5%, 7/8 = 87.5%' },
    { key: '1 / 9', val: '11.11% (11 1/9%)', note: '2/9 = 22.22%, 4/9 = 44.44%' },
    { key: '1 / 11', val: '9.09% (9 1/11%)', note: '2/11 = 18.18%, 3/11 = 27.27%' },
    { key: '1 / 12', val: '8.33% (8 1/3%)', note: '5/12 = 41.67%, 7/12 = 58.33%' },
    { key: '1 / 13', val: '7.69% (7 9/13%)', note: 'Frequent in SSC DI & Profit/Loss' },
    { key: '1 / 14', val: '7.14% (7 1/7%)', note: '3/14 = 21.42%' },
    { key: '1 / 15', val: '6.67% (6 2/3%)', note: '4/15 = 26.67%, 7/15 = 46.67%' },
    { key: '1 / 16', val: '6.25% (6 1/4%)', note: '3/16 = 18.75%, 5/16 = 31.25%' },
    { key: '1 / 17', val: '5.88% (5 15/17%)', note: 'High-yield CI/SI fraction' },
    { key: '1 / 19', val: '5.26% (5 5/19%)', note: 'Prime denominator benchmark' },
  ],
  squares: Array.from({ length: 25 }, (_, i) => {
    const n = i + 16;
    return {
      key: n + '²' + (n <= 20 ? '  |  ' + n + '³' : ''),
      val: String(n * n) + (n <= 20 ? '  |  ' + String(n * n * n) : ''),
      note: n <= 20 ? 'Square & Cube of ' + n : 'Square of ' + n + ' (Base 25/50 trick)',
    };
  }),
  tables: [13, 14, 16, 17, 18, 19, 21, 23, 24, 26, 27, 29].map((num) => ({
    key: 'Table of ' + num,
    val: [3, 4, 6, 7, 8, 9].map((m) => num + '×' + m + '=' + (num * m)).join(' • '),
    note: 'High-frequency SSC DI multipliers for ' + num,
  })),
  triplets: [
    { key: '3, 4, 5', val: '6, 8, 10 • 9, 12, 15 • 15, 20, 25', note: 'Base right-triangle family' },
    { key: '5, 12, 13', val: '10, 24, 26 • 15, 36, 39', note: 'Most repeated SSC Mensuration triplet' },
    { key: '8, 15, 17', val: '16, 30, 34', note: 'Trigonometry & Circle chord staple' },
    { key: '7, 24, 25', val: '14, 48, 50', note: 'Rhombus diagonal geometry favorite' },
    { key: '9, 40, 41', val: '18, 80, 82', note: 'Odd-number triplet (n, (n²-1)/2, (n²+1)/2)' },
    { key: '11, 60, 61', val: '22, 120, 122', note: 'High-value tier-2 geometry check' },
    { key: '12, 35, 37', val: '24, 70, 74', note: 'Frequent in ladder & height-distance' },
    { key: '20, 21, 29', val: '40, 42, 58', note: 'Near-isosceles right triangle' },
  ],
};

class PerformanceBoosterModule {
  constructor() {
    this.lang = localStorage.getItem(STORAGE_KEYS.LANG) || 'en';
    this.activeTab = 'trends';
    this.activeSubView = 'drill';
    this.activeSheet = 'fractions';
    this.examFilter = 'ALL';

    this.drillState = {
      running: false,
      timerId: null,
      durationSec: 60,
      remainingSec: 60,
      score: 0,
      streak: 0,
      maxStreak: 0,
      attempted: 0,
      correct: 0,
      category: 'MIXED',
      currentQ: null,
    };

    this.init();
  }

  init() {
    this.bindEvents();
    this.applyTranslations();
    this.renderDashboard();
    this.renderCheatSheet();
    this.renderBoosterRecords();
  }

  getHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  saveHistory(entries) {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(entries));
  }

  getBoosterStats() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.BOOSTER_STATS);
      const parsed = raw ? JSON.parse(raw) : null;
      if (parsed && typeof parsed === 'object') {
        return {
          bestScore: Number(parsed.bestScore) || 0,
          bestStreak: Number(parsed.bestStreak) || 0,
          sprints: Array.isArray(parsed.sprints) ? parsed.sprints : [],
        };
      }
    } catch {
      // ignore
    }
    return { bestScore: 0, bestStreak: 0, sprints: [] };
  }

  saveBoosterStats(stats) {
    localStorage.setItem(STORAGE_KEYS.BOOSTER_STATS, JSON.stringify(stats));
  }

  bindEvents() {
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.lang = btn.dataset.lang === 'hi' ? 'hi' : 'en';
        localStorage.setItem(STORAGE_KEYS.LANG, this.lang);
        this.applyTranslations();
        this.renderDashboard();
      });
    });

    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => this.switchMainTab(btn.dataset.tab));
    });

    document.getElementById('btn-jump-booster')?.addEventListener('click', () => {
      this.switchMainTab('booster');
    });

    document.getElementById('btn-nav-back')?.addEventListener('click', () => {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.href = 'index.html';
      }
    });

    document.getElementById('brand-home')?.addEventListener('click', () => {
      window.location.href = 'index.html';
    });

    document.getElementById('perf-exam-filter')?.addEventListener('change', (e) => {
      this.examFilter = e.target.value;
      this.renderDashboard();
    });

    document.getElementById('btn-seed-demo')?.addEventListener('click', () => {
      this.seedSampleAttempts();
    });

    document.getElementById('btn-clear-history')?.addEventListener('click', () => {
      this.saveHistory([]);
      this.renderDashboard();
    });

    document.querySelectorAll('[data-subview]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeSubView = btn.dataset.subview;
        document.querySelectorAll('[data-subview]').forEach((b) => {
          b.classList.toggle('active', b.dataset.subview === this.activeSubView);
        });
        document.getElementById('booster-drill-view').hidden = this.activeSubView !== 'drill';
        document.getElementById('booster-cheatsheet-view').hidden = this.activeSubView !== 'cheatsheet';
      });
    });

    document.getElementById('btn-start-drill')?.addEventListener('click', () => this.startDrill());
    document.getElementById('btn-restart-drill')?.addEventListener('click', () => this.startDrill());
    document.getElementById('btn-skip-drill')?.addEventListener('click', () => this.skipDrillQuestion());

    document.getElementById('drill-answer-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.submitDrillAnswer();
    });

    document.querySelectorAll('[data-sheet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeSheet = btn.dataset.sheet;
        document.querySelectorAll('[data-sheet]').forEach((b) => {
          b.classList.toggle('active', b.dataset.sheet === this.activeSheet);
        });
        this.renderCheatSheet();
      });
    });

    document.getElementById('chk-hide-answers')?.addEventListener('change', (e) => {
      document.getElementById('cheatsheet-grid')?.classList.toggle('recall-hidden', e.target.checked);
    });

    window.addEventListener('ssc:quiz-submitted', () => this.renderDashboard());
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEYS.HISTORY || e.key === STORAGE_KEYS.BOOSTER_STATS) {
        this.renderDashboard();
        this.renderBoosterRecords();
      }
      if (e.key === STORAGE_KEYS.LANG) {
        this.lang = localStorage.getItem(STORAGE_KEYS.LANG) || 'en';
        this.applyTranslations();
        this.renderDashboard();
      }
    });
  }

  switchMainTab(tab) {
    this.activeTab = tab === 'booster' ? 'booster' : 'trends';
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      const isActive = btn.dataset.tab === this.activeTab;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });
    document.getElementById('panel-trends').hidden = this.activeTab !== 'trends';
    document.getElementById('panel-booster').hidden = this.activeTab !== 'booster';
  }

  applyTranslations() {
    const strings = DICT[this.lang] || DICT.en;
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === this.lang);
    });
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (strings[key]) {
        el.textContent = strings[key];
      }
    });
  }

  seedSampleAttempts() {
    const existing = this.getHistory();
    const samples = [
      {
        id: 'ATT_DEMO_1',
        examId: 'SSC_CGL_2024',
        examTitle: 'SSC CGL Tier-1 (2024)',
        shiftLabel: '09 Sep 2024 • Shift 1',
        submittedAt: new Date(Date.now() - 4 * 86400000).toISOString(),
        totalQuestions: 10,
        correctCount: 6,
        wrongCount: 3,
        skippedCount: 1,
        netScore: 10.5,
        maxScore: 20,
        totalTimeSec: 410,
        subjectBreakdown: {
          QUANT: { correct: 2, wrong: 1, total: 3, timeSec: 155 },
          REASONING: { correct: 2, wrong: 1, total: 3, timeSec: 120 },
          ENGLISH: { correct: 1, wrong: 0, total: 2, timeSec: 70 },
          GS: { correct: 1, wrong: 1, total: 2, timeSec: 65 },
        },
      },
      {
        id: 'ATT_DEMO_2',
        examId: 'SSC_CGL_2024',
        examTitle: 'SSC CGL Tier-1 (2024)',
        shiftLabel: '09 Sep 2024 • Shift 2',
        submittedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
        totalQuestions: 10,
        correctCount: 7,
        wrongCount: 2,
        skippedCount: 1,
        netScore: 13.0,
        maxScore: 20,
        totalTimeSec: 350,
        subjectBreakdown: {
          QUANT: { correct: 2, wrong: 1, total: 3, timeSec: 130 },
          REASONING: { correct: 3, wrong: 0, total: 3, timeSec: 105 },
          ENGLISH: { correct: 1, wrong: 1, total: 2, timeSec: 60 },
          GS: { correct: 1, wrong: 0, total: 2, timeSec: 55 },
        },
      },
      {
        id: 'ATT_DEMO_3',
        examId: 'SSC_CHSL_2024',
        examTitle: 'SSC CHSL Tier-1 (2024)',
        shiftLabel: '02 Jul 2024 • Shift 1',
        submittedAt: new Date(Date.now() - 86400000).toISOString(),
        totalQuestions: 10,
        correctCount: 9,
        wrongCount: 1,
        skippedCount: 0,
        netScore: 17.5,
        maxScore: 20,
        totalTimeSec: 295,
        subjectBreakdown: {
          QUANT: { correct: 3, wrong: 0, total: 3, timeSec: 105 },
          REASONING: { correct: 3, wrong: 0, total: 3, timeSec: 90 },
          ENGLISH: { correct: 2, wrong: 0, total: 2, timeSec: 52 },
          GS: { correct: 1, wrong: 1, total: 2, timeSec: 48 },
        },
      },
    ];
    const merged = [...existing.filter((a) => !String(a.id).startsWith('ATT_DEMO_')), ...samples];
    this.saveHistory(merged);
    this.renderDashboard();
  }

  renderDashboard() {
    const allAttempts = this.getHistory();
    const filtered = this.examFilter === 'ALL'
      ? allAttempts
      : allAttempts.filter((a) => a.examId === this.examFilter);

    const chronological = [...filtered].sort(
      (a, b) => new Date(a.submittedAt || 0) - new Date(b.submittedAt || 0)
    );

    const booster = this.getBoosterStats();
    document.getElementById('perf-booster-best').textContent = booster.bestScore + ' pts';
    document.getElementById('perf-booster-meta').textContent = booster.sprints.length + ' Drills • Best Streak ' + booster.bestStreak + 'x';

    if (chronological.length === 0) {
      document.getElementById('perf-avg-score').textContent = '0.00';
      document.getElementById('perf-score-delta').textContent = 'Best: 0.00 • 0 Attempts';
      document.getElementById('perf-avg-accuracy').textContent = '0.0%';
      document.getElementById('perf-avg-pace').textContent = '0s';
      this.renderTrendSvg([]);
      this.renderSubjectMastery([]);
      this.renderHistoryTable([]);
      return;
    }

    let sumScore = 0;
    let bestScore = -Infinity;
    let totalCorrect = 0;
    let totalAttempted = 0;
    let totalQuestions = 0;
    let totalTimeSec = 0;

    chronological.forEach((att) => {
      const score = Number(att.netScore) || 0;
      const correct = Number(att.correctCount) || 0;
      const wrong = Number(att.wrongCount) || 0;
      const qCount = Number(att.totalQuestions) || (correct + wrong + (Number(att.skippedCount) || 0));
      sumScore += score;
      if (score > bestScore) bestScore = score;
      totalCorrect += correct;
      totalAttempted += correct + wrong;
      totalQuestions += qCount;
      totalTimeSec += Number(att.totalTimeSec) || 0;
    });

    const avgScore = sumScore / chronological.length;
    const accuracy = totalAttempted > 0 ? (totalCorrect / totalAttempted) * 100 : 0;
    const avgPace = totalQuestions > 0 ? Math.round(totalTimeSec / totalQuestions) : 0;

    document.getElementById('perf-avg-score').textContent = avgScore.toFixed(2);
    document.getElementById('perf-score-delta').textContent = 'Best: ' + bestScore.toFixed(2) + ' • ' + chronological.length + ' Attempts';
    document.getElementById('perf-avg-accuracy').textContent = accuracy.toFixed(1) + '%';
    document.getElementById('perf-avg-pace').textContent = avgPace + 's';

    this.renderTrendSvg(chronological);
    this.renderSubjectMastery(chronological);
    this.renderHistoryTable([...chronological].reverse());
  }

  renderTrendSvg(attempts) {
    const container = document.getElementById('trend-svg-container');
    if (!container) return;
    const strings = DICT[this.lang] || DICT.en;

    if (attempts.length === 0) {
      container.innerHTML = '<p class="panel-hint">' + strings.empty_chart + '</p>';
      return;
    }

    const width = 560;
    const height = 220;
    const padL = 36;
    const padR = 18;
    const padT = 18;
    const padB = 32;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const points = attempts.map((att, idx) => {
      const maxS = Number(att.maxScore) || (Number(att.totalQuestions) || 10) * 2;
      const netS = Number(att.netScore) || 0;
      const scorePct = Math.max(0, Math.min(100, maxS > 0 ? (netS / maxS) * 100 : 0));
      const c = Number(att.correctCount) || 0;
      const w = Number(att.wrongCount) || 0;
      const accPct = c + w > 0 ? (c / (c + w)) * 100 : 0;
      const x = attempts.length === 1
        ? padL + plotW / 2
        : padL + (idx / (attempts.length - 1)) * plotW;
      const yScore = padT + plotH - (scorePct / 100) * plotH;
      const yAcc = padT + plotH - (accPct / 100) * plotH;
      return { x, yScore, yAcc, scorePct, accPct, netS, label: '#' + (idx + 1) };
    });

    const gridLines = [0, 25, 50, 75, 100]
      .map((pct) => {
        const y = padT + plotH - (pct / 100) * plotH;
        return '<line x1="' + padL + '" y1="' + y + '" x2="' + (width - padR) + '" y2="' + y + '" stroke="#e2e8f0" stroke-dasharray="3 3" />' +
          '<text x="' + (padL - 6) + '" y="' + (y + 4) + '" text-anchor="end" font-size="10" fill="#64748b">' + pct + '%</text>';
      })
      .join('');

    const scorePath = points.map((p, i) => (i === 0 ? 'M' : 'L') + ' ' + p.x.toFixed(1) + ' ' + p.yScore.toFixed(1)).join(' ');
    const accPath = points.map((p, i) => (i === 0 ? 'M' : 'L') + ' ' + p.x.toFixed(1) + ' ' + p.yAcc.toFixed(1)).join(' ');

    const dots = points
      .map((p) => {
        return '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.yAcc.toFixed(1) + '" r="4.5" fill="#16a34a" stroke="#ffffff" stroke-width="1.5"><title>Accuracy: ' + p.accPct.toFixed(1) + '%</title></circle>' +
          '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.yScore.toFixed(1) + '" r="5" fill="#1d4ed8" stroke="#ffffff" stroke-width="1.5"><title>Net Score: ' + p.netS.toFixed(2) + ' (' + p.scorePct.toFixed(1) + '%)</title></circle>' +
          '<text x="' + p.x.toFixed(1) + '" y="' + (height - 10) + '" text-anchor="middle" font-size="10" font-weight="600" fill="#475569">' + p.label + '</text>';
      })
      .join('');

    container.innerHTML = '<svg viewBox="0 0 ' + width + ' ' + height + '" aria-hidden="true">' +
      gridLines +
      '<path d="' + accPath + '" fill="none" stroke="#16a34a" stroke-width="2.5" stroke-dasharray="5 3" />' +
      '<path d="' + scorePath + '" fill="none" stroke="#1d4ed8" stroke-width="3" />' +
      dots +
      '</svg>';
  }

  renderSubjectMastery(attempts) {
    const container = document.getElementById('subject-mastery-list');
    if (!container) return;

    const totals = {
      QUANT: { correct: 0, wrong: 0, total: 0, timeSec: 0 },
      REASONING: { correct: 0, wrong: 0, total: 0, timeSec: 0 },
      ENGLISH: { correct: 0, wrong: 0, total: 0, timeSec: 0 },
      GS: { correct: 0, wrong: 0, total: 0, timeSec: 0 },
    };

    attempts.forEach((att) => {
      const sb = att.subjectBreakdown || {};
      Object.keys(totals).forEach((subKey) => {
        if (sb[subKey]) {
          totals[subKey].correct += Number(sb[subKey].correct) || 0;
          totals[subKey].wrong += Number(sb[subKey].wrong) || 0;
          totals[subKey].total += Number(sb[subKey].total) || 0;
          totals[subKey].timeSec += Number(sb[subKey].timeSec) || 0;
        }
      });
    });

    container.innerHTML = Object.keys(totals)
      .map((subKey) => {
        const item = totals[subKey];
        const attempted = item.correct + item.wrong;
        const acc = attempted > 0 ? Math.round((item.correct / attempted) * 100) : 0;
        const avgSec = item.total > 0 ? Math.round(item.timeSec / item.total) : 0;
        const label = SUBJECT_NAMES[subKey]?.[this.lang] || subKey;
        const barClass = acc >= 80 ? 'high' : acc >= 55 ? '' : 'warn';

        return '<div class="mastery-row">' +
          '<div class="mastery-top"><span>' + label + '</span>' +
          '<span class="mastery-meta">' + acc + '% Acc (' + item.correct + '/' + attempted + ') &bull; ' + avgSec + 's/Q</span></div>' +
          '<div class="mastery-track"><div class="mastery-fill ' + barClass + '" style="width: ' + acc + '%"></div></div>' +
          '</div>';
      })
      .join('');
  }

  renderHistoryTable(attemptsDesc) {
    const tbody = document.getElementById('history-table-body');
    if (!tbody) return;
    const strings = DICT[this.lang] || DICT.en;

    if (attemptsDesc.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:1.25rem;">' + strings.empty_history + '</td></tr>';
      return;
    }

    tbody.innerHTML = attemptsDesc
      .map((att) => {
        const dateStr = att.submittedAt
          ? new Date(att.submittedAt).toLocaleDateString(this.lang === 'hi' ? 'hi-IN' : 'en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })
          : '--';
        const net = Number(att.netScore) || 0;
        const max = Number(att.maxScore) || (Number(att.totalQuestions) || 10) * 2;
        const c = Number(att.correctCount) || 0;
        const w = Number(att.wrongCount) || 0;
        const qCount = Number(att.totalQuestions) || c + w + (Number(att.skippedCount) || 0);
        const acc = c + w > 0 ? Math.round((c / (c + w)) * 100) : 0;
        const pace = qCount > 0 ? Math.round((Number(att.totalTimeSec) || 0) / qCount) : 0;
        const pillClass = acc >= 80 ? 'good' : acc >= 55 ? 'mid' : 'low';

        return '<tr>' +
          '<td>' + dateStr + '</td>' +
          '<td><strong>' + (att.examTitle || att.examId || 'SSC PYQ Set') + '</strong><br><small style="color:var(--text-muted)">' + (att.shiftLabel || '') + '</small></td>' +
          '<td><strong>' + net.toFixed(2) + '</strong> / ' + max.toFixed(2) + '</td>' +
          '<td><span class="badge-pill ' + pillClass + '">' + acc + '%</span></td>' +
          '<td>' + pace + 's / Q</td>' +
          '<td><button type="button" class="btn-secondary" data-review-id="' + att.id + '">' + strings.review_btn + '</button></td>' +
          '</tr>';
      })
      .join('');

    tbody.querySelectorAll('[data-review-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        localStorage.setItem(STORAGE_KEYS.SELECTED_ATTEMPT, btn.dataset.reviewId);
        window.location.href = 'analysis.html?attemptId=' + encodeURIComponent(btn.dataset.reviewId);
      });
    });
  }

  generateDrillQuestion(category) {
    const pick = category === 'MIXED'
      ? ['TABLES', 'SQUARES_CUBES', 'FRACTIONS', 'SIMPLIFICATION'][Math.floor(Math.random() * 4)]
      : category;

    if (pick === 'TABLES') {
      const a = Math.floor(Math.random() * 18) + 12;
      const b = Math.floor(Math.random() * 8) + 3;
      return {
        tag: 'Multiplication Speed (12–29)',
        prompt: a + ' × ' + b + ' = ?',
        answer: a * b,
        hint: 'Split: (' + (Math.floor(a / 10) * 10) + ' × ' + b + ') + (' + (a % 10) + ' × ' + b + ')',
      };
    }

    if (pick === 'SQUARES_CUBES') {
      if (Math.random() < 0.65) {
        const n = Math.floor(Math.random() * 29) + 12;
        return {
          tag: 'Squares Benchmark (12–40)',
          prompt: n + '² = ?',
          answer: n * n,
          hint: n >= 25 ? 'Base 50: (25 - ' + (50 - n) + ') | (' + (50 - n) + ')²' : 'Recall square of ' + n,
        };
      }
      const c = Math.floor(Math.random() * 14) + 6;
      return {
        tag: 'Cubes Benchmark (6–19)',
        prompt: c + '³ = ?',
        answer: c * c * c,
        hint: 'Unit digit of ' + c + '³ ends in ' + ((c * c * c) % 10),
      };
    }

    if (pick === 'FRACTIONS') {
      const bank = [
        { p: '12.5% of 640', a: 80, h: '12.5% = 1/8 → 640 / 8' },
        { p: '16.67% of 540', a: 90, h: '16.67% = 1/6 → 540 / 6' },
        { p: '14.28% of 490', a: 70, h: '14.28% = 1/7 → 490 / 7' },
        { p: '37.5% of 480', a: 180, h: '37.5% = 3/8 → 3 × 60' },
        { p: '62.5% of 320', a: 200, h: '62.5% = 5/8 → 5 × 40' },
        { p: '11.11% of 720', a: 80, h: '11.11% = 1/9 → 720 / 9' },
        { p: '9.09% of 880', a: 80, h: '9.09% = 1/11 → 880 / 11' },
        { p: '83.33% of 360', a: 300, h: '83.33% = 5/6 → 5 × 60' },
        { p: '6.25% of 960', a: 60, h: '6.25% = 1/16 → 960 / 16' },
      ];
      const item = bank[Math.floor(Math.random() * bank.length)];
      return {
        tag: 'Percentage ↔ Fraction Speed',
        prompt: item.p + ' = ?',
        answer: item.a,
        hint: item.h,
      };
    }

    const variant = Math.floor(Math.random() * 3);
    if (variant === 0) {
      const n = Math.floor(Math.random() * 75) + 21;
      return {
        tag: 'Vedic ×11 Trick',
        prompt: n + ' × 11 = ?',
        answer: n * 11,
        hint: 'Add adjacent digits in the middle',
      };
    }
    if (variant === 1) {
      const tens = Math.floor(Math.random() * 8) + 2;
      const num = tens * 10 + 5;
      return {
        tag: 'Ending in 5 Square Trick',
        prompt: num + '² = ?',
        answer: num * num,
        hint: tens + ' × ' + (tens + 1) + ' followed by 25',
      };
    }
    const mult = (Math.floor(Math.random() * 24) + 12) * 4;
    return {
      tag: 'Vedic ×25 Trick',
      prompt: mult + ' × 25 = ?',
      answer: mult * 25,
      hint: 'Divide ' + mult + ' by 4 and append 00',
    };
  }

  startDrill() {
    if (this.drillState.timerId) {
      clearInterval(this.drillState.timerId);
    }
    const duration = Number(document.getElementById('drill-duration-select')?.value) || 60;
    const category = document.getElementById('drill-category-select')?.value || 'MIXED';

    this.drillState = {
      running: true,
      timerId: null,
      durationSec: duration,
      remainingSec: duration,
      score: 0,
      streak: 0,
      maxStreak: 0,
      attempted: 0,
      correct: 0,
      category,
      currentQ: this.generateDrillQuestion(category),
    };

    document.getElementById('drill-summary-banner').hidden = true;
    const input = document.getElementById('drill-answer-input');
    input.disabled = false;
    input.value = '';
    document.getElementById('btn-submit-answer').disabled = false;
    document.getElementById('btn-skip-drill').disabled = false;
    document.getElementById('drill-feedback-strip').textContent = '';

    this.renderDrillQuestion();
    this.updateDrillHud();
    input.focus();

    this.drillState.timerId = setInterval(() => {
      this.drillState.remainingSec -= 1;
      this.updateDrillHud();
      if (this.drillState.remainingSec <= 0) {
        this.finishDrill();
      }
    }, 1000);
  }

  renderDrillQuestion() {
    const q = this.drillState.currentQ;
    if (!q) return;
    document.getElementById('drill-topic-tag').textContent = q.tag;
    document.getElementById('drill-expression').textContent = q.prompt;
    document.getElementById('drill-trick-hint').textContent = 'Trick: ' + q.hint;
  }

  updateDrillHud() {
    const s = this.drillState;
    const timerVal = document.getElementById('drill-timer-val');
    timerVal.textContent = s.remainingSec + 's';
    timerVal.parentElement?.classList.toggle('urgent', s.running && s.remainingSec <= 10);

    document.getElementById('drill-score-val').textContent = String(s.score);
    document.getElementById('drill-streak-val').textContent = s.streak + 'x';

    const elapsed = Math.max(1, s.durationSec - s.remainingSec);
    const qpm = ((s.correct / elapsed) * 60).toFixed(1);
    document.getElementById('drill-qpm-val').textContent = qpm;
  }

  submitDrillAnswer() {
    if (!this.drillState.running || !this.drillState.currentQ) return;
    const input = document.getElementById('drill-answer-input');
    const raw = input.value.trim();
    if (!raw) return;

    const userVal = Number(raw);
    const expected = this.drillState.currentQ.answer;
    const feedback = document.getElementById('drill-feedback-strip');
    this.drillState.attempted += 1;

    if (Math.abs(userVal - expected) < 0.01) {
      this.drillState.correct += 1;
      this.drillState.streak += 1;
      if (this.drillState.streak > this.drillState.maxStreak) {
        this.drillState.maxStreak = this.drillState.streak;
      }
      const bonus = this.drillState.streak >= 5 ? 2 : 0;
      this.drillState.score += 10 + bonus;
      feedback.className = 'drill-feedback-strip ok';
      feedback.textContent = bonus > 0 ? 'Correct! +10 (+' + bonus + ' Streak Bonus)' : 'Correct! +10';
    } else {
      this.drillState.streak = 0;
      this.drillState.score = Math.max(0, this.drillState.score - 2);
      feedback.className = 'drill-feedback-strip err';
      feedback.textContent = 'Wrong (' + this.drillState.currentQ.prompt.replace('?', String(expected)) + ') • -2 pts';
    }

    this.drillState.currentQ = this.generateDrillQuestion(this.drillState.category);
    this.renderDrillQuestion();
    this.updateDrillHud();
    input.value = '';
    input.focus();
  }

  skipDrillQuestion() {
    if (!this.drillState.running) return;
    this.drillState.streak = 0;
    this.drillState.currentQ = this.generateDrillQuestion(this.drillState.category);
    this.renderDrillQuestion();
    this.updateDrillHud();
    const input = document.getElementById('drill-answer-input');
    input.value = '';
    input.focus();
  }

  finishDrill() {
    if (this.drillState.timerId) {
      clearInterval(this.drillState.timerId);
      this.drillState.timerId = null;
    }
    this.drillState.running = false;

    const input = document.getElementById('drill-answer-input');
    input.disabled = true;
    document.getElementById('btn-submit-answer').disabled = true;
    document.getElementById('btn-skip-drill').disabled = true;

    const s = this.drillState;
    const acc = s.attempted > 0 ? Math.round((s.correct / s.attempted) * 100) : 0;
    const qpm = ((s.correct / s.durationSec) * 60).toFixed(1);

    const stats = this.getBoosterStats();
    if (s.score > stats.bestScore) stats.bestScore = s.score;
    if (s.maxStreak > stats.bestStreak) stats.bestStreak = s.maxStreak;

    stats.sprints.unshift({
      date: new Date().toISOString(),
      category: s.category,
      score: s.score,
      correct: s.correct,
      attempted: s.attempted,
      qpm,
    });
    stats.sprints = stats.sprints.slice(0, 10);
    this.saveBoosterStats(stats);

    const banner = document.getElementById('drill-summary-banner');
    banner.hidden = false;
    document.getElementById('drill-summary-stats').textContent =
      'Final Score: ' + s.score + ' pts • Solved: ' + s.correct + '/' + s.attempted + ' (' + acc + '% Accuracy) • Speed: ' + qpm + ' Q/min • Max Streak: ' + s.maxStreak + 'x';

    this.renderBoosterRecords();
    this.renderDashboard();
  }

  renderBoosterRecords() {
    const stats = this.getBoosterStats();
    document.getElementById('booster-pb-badge').textContent = 'Personal Best: ' + stats.bestScore;
    document.getElementById('booster-max-streak-badge').textContent = 'Max Streak: ' + stats.bestStreak + 'x';

    const list = document.getElementById('drill-sprint-list');
    if (!list) return;
    const strings = DICT[this.lang] || DICT.en;

    if (stats.sprints.length === 0) {
      list.innerHTML = '<li class="panel-hint">' + strings.empty_sprints + '</li>';
      return;
    }

    list.innerHTML = stats.sprints
      .map((sp) => {
        return '<li class="sprint-item">' +
          '<div><strong>' + sp.score + ' pts</strong> <span style="color:var(--text-muted)">(' + sp.qpm + ' Q/m)</span><br>' +
          '<small style="color:var(--text-muted)">' + sp.category + ' &bull; ' + sp.correct + '/' + sp.attempted + ' solved</small></div>' +
          '<span class="badge-pill good">' + new Date(sp.date).toLocaleDateString() + '</span>' +
          '</li>';
      })
      .join('');
  }

  renderCheatSheet() {
    const grid = document.getElementById('cheatsheet-grid');
    if (!grid) return;
    const items = CHEAT_SHEETS[this.activeSheet] || CHEAT_SHEETS.fractions;
    grid.innerHTML = items
      .map((item) => {
        return '<div class="cheat-card" tabindex="0">' +
          '<span class="cheat-key">' + item.key + '</span>' +
          '<strong class="cheat-val">' + item.val + '</strong>' +
          '<span class="cheat-note">' + item.note + '</span>' +
          '</div>';
      })
      .join('');

    grid.querySelectorAll('.cheat-card').forEach((card) => {
      card.addEventListener('click', () => card.classList.toggle('revealed'));
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.sscPerformanceBooster = new PerformanceBoosterModule();
});