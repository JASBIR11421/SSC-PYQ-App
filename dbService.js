// js/dbService.js — Database Connectivity, Validation & Offline Resilience
const FALLBACK_DB = {
  schemaVersion: "1.0.0-fallback",
  lastUpdated: "2026-12-18",
  exams: [
    {
      id: "SSC_CGL_2024",
      code: "SSC CGL",
      name: { en: "SSC CGL Tier-1 (2024)", hi: "एसएससी सीजीएल टियर-1 (2024)" },
      shifts: [
        {
          id: "CGL_2024_09SEP_S1",
          date: "2024-09-09",
          shiftNumber: 1,
          label: { en: "09 Sep 2024 • Shift 1 (09:00 AM)", hi: "09 सितंबर 2024 • शिफ्ट 1 (सुबह 09:00)" }
        }
      ]
    }
  ],
  subjects: [
    { id: "QUANT", name: { en: "Quantitative Aptitude", hi: "संख्यात्मक अभियोग्यता (गणित)" } },
    { id: "GS", name: { en: "General Awareness", hi: "सामान्य जागरूकता (GS)" } }
  ],
  questions: [
    {
      id: "Q_CGL_001",
      examId: "SSC_CGL_2024",
      shiftId: "CGL_2024_09SEP_S1",
      subjectId: "QUANT",
      topic: { en: "Algebra • Reciprocal Identities", hi: "बीजगणित • व्युत्क्रम सर्वसमिकाएँ" },
      difficulty: "Moderate",
      idealTimeSec: 35,
      questionText: {
        en: "If x + (1/x) = 5, find the value of x³ + (1/x³).",
        hi: "यदि x + (1/x) = 5 है, तो x³ + (1/x³) का मान ज्ञात कीजिए।"
      },
      options: { en: ["110", "125", "140", "115"], hi: ["110", "125", "140", "115"] },
      correctIndex: 0,
      solutions: {
        basicMethod: { en: "Cube both sides: 5³ - 3(5) = 110.", hi: "दोनों पक्षों का घन करें: 5³ - 3(5) = 110।" },
        shortcutMethod: { en: "k³ - 3k = 125 - 15 = 110.", hi: "k³ - 3k = 125 - 15 = 110।" }
      }
    }
  ]
};

export class DatabaseService {
  constructor(endpoint = "data/database.json") {
    this.endpoint = endpoint;
    this.cache = null;
  }

  validateSchema(payload) {
    if (!payload || typeof payload !== "object") {
      throw new Error("Invalid database payload: expected JSON object.");
    }
    if (!Array.isArray(payload.exams) || !Array.isArray(payload.subjects) || !Array.isArray(payload.questions)) {
      throw new Error("Schema mismatch: 'exams', 'subjects', and 'questions' arrays are required.");
    }
    return true;
  }

  async connect({ forceRefresh = false } = {}) {
    if (this.cache && !forceRefresh) {
      return this.cache;
    }

    try {
      const response = await fetch(this.endpoint, {
        headers: { Accept: "application/json" },
        cache: "no-cache"
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status} while fetching ${this.endpoint}`);
      }

      const data = await response.json();
      this.validateSchema(data);

      this.cache = {
        status: "connected",
        source: this.endpoint,
        meta: {
          schemaVersion: data.schemaVersion || "1.0.0",
          lastUpdated: data.lastUpdated || new Date().toISOString().slice(0, 10)
        },
        exams: data.exams,
        subjects: data.subjects,
        questions: data.questions
      };
      return this.cache;
    } catch (err) {
      console.warn("[DatabaseService] Primary fetch failed, activating offline fallback:", err.message);
      this.validateSchema(FALLBACK_DB);
      this.cache = {
        status: "fallback",
        source: "embedded-offline-seed",
        errorMessage: err.message,
        meta: {
          schemaVersion: FALLBACK_DB.schemaVersion,
          lastUpdated: FALLBACK_DB.lastUpdated
        },
        exams: FALLBACK_DB.exams,
        subjects: FALLBACK_DB.subjects,
        questions: FALLBACK_DB.questions
      };
      return this.cache;
    }
  }
}

export const dbService = new DatabaseService("data/database.json");
