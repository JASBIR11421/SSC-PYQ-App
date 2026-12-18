// js/i18n.js — Global Bilingual Engine (EN | हिंदी) & UI Dictionary
const UI_STRINGS = {
  en: {
    nav_back: "Previous",
    app_title: "SSC PYQ Portal",
    app_subtitle: "CGL • CHSL • MTS • CPO",
    nav_dashboard: "Dashboard",
    nav_trends: "Trends & History",
    nav_booster: "Calc Booster",
    nav_digest: "Daily Digest",
    db_connecting: "Connecting DB...",
    db_connected: "DB Connected",
    db_fallback: "Offline Seed DB",
    db_error: "DB Error",
    hero_badge: "TCS Pattern Authentic PYQs",
    hero_title: "SSC Previous Year Question Bank & Mock Engine",
    hero_desc: "Filter authentic shift papers by Exam, Date/Shift, and Subject. Switch English and Hindi anytime without losing progress.",
    stat_questions: "PYQs Loaded",
    stat_shifts: "Exam Shifts",
    stat_attempts: "Tests Taken",
    digest_ca_title: "Daily Current Affairs",
    digest_ca_sub: "The Hindu & PIB Capsule + 5-Min Quiz",
    digest_vocab_title: "Daily PYQ Vocab (10 Words)",
    digest_vocab_sub: "OWS, Idioms, Synonyms & Antonyms",
    digest_calc_title: "Calculation Booster",
    digest_calc_sub: "Tables, Squares, Bar Values & Speed Drills",
    filter_title: "Cascading Exam, Shift & Subject Filters",
    filter_subtitle: "Step 1: Select Exam → Step 2: Narrow by Shift → Step 3: Choose Subject",
    btn_reset: "Reset Filters",
    lbl_exam: "Exam Category",
    lbl_shift: "Exam Date & Shift",
    lbl_subject: "Subject / Section",
    lbl_search: "Topic / Keyword",
    all_exams: "All SSC Exams",
    all_shifts: "All Available Shifts",
    all_subjects: "All Subjects",
    matching_sets: "Matching Question Sets & PYQs",
    btn_start_test: "Start Filtered Practice Test",
    btn_practice_shift: "Practice Shift",
    questions_unit: "Questions",
    no_results_title: "No PYQ sets match these cascading filters",
    no_results_desc: "Try resetting Shift or Subject filters, or clear your search keyword.",
    module_ready_badge: "Modular Foundation Hook Ready"
  },
  hi: {
    nav_back: "पिछला",
    app_title: "SSC PYQ पोर्टल",
    app_subtitle: "CGL • CHSL • MTS • CPO",
    nav_dashboard: "डैशबोर्ड",
    nav_trends: "प्रदर्शन रुझान",
    nav_booster: "कैलकुलेशन बूस्टर",
    nav_digest: "डेली डाइजेस्ट",
    db_connecting: "DB जुड़ रहा है...",
    db_connected: "DB कनेक्टेड",
    db_fallback: "ऑफ़लाइन बैकअप DB",
    db_error: "DB त्रुटि",
    hero_badge: "TCS पैटर्न प्रामाणिक PYQs",
    hero_title: "SSC पिछले वर्षों के प्रश्न बैंक एवं मॉक इंजन",
    hero_desc: "परीक्षा, तिथि/शिफ्ट और विषय के अनुसार प्रश्न पत्र फ़िल्टर करें। बिना प्रगति खोए कभी भी अंग्रेज़ी और हिंदी बदलें।",
    stat_questions: "कुल प्रश्न (PYQs)",
    stat_shifts: "परीक्षा शिफ्ट",
    stat_attempts: "पूर्ण टेस्ट",
    digest_ca_title: "दैनिक करंट अफेयर्स",
    digest_ca_sub: "द हिंदू व PIB कैप्सूल + 5-मिनट क्विज़",
    digest_vocab_title: "डेली PYQ शब्दावली (10 शब्द)",
    digest_vocab_sub: "OWS, मुहावरे, पर्यायवाची और विलोम",
    digest_calc_title: "कैलकुलेशन बूस्टर",
    digest_calc_sub: "पहाड़े, वर्ग, बार वैल्यू और स्पीड ड्रिल",
    filter_title: "कैस्केडिंग परीक्षा, शिफ्ट और विषय फ़िल्टर",
    filter_subtitle: "चरण 1: परीक्षा चुनें → चरण 2: शिफ्ट चुनें → चरण 3: विषय चुनें",
    btn_reset: "फ़िल्टर रीसेट करें",
    lbl_exam: "परीक्षा श्रेणी",
    lbl_shift: "परीक्षा तिथि एवं शिफ्ट",
    lbl_subject: "विषय / अनुभाग",
    lbl_search: "टॉपिक / कीवर्ड खोजें",
    all_exams: "सभी SSC परीक्षाएँ",
    all_shifts: "सभी उपलब्ध शिफ्ट",
    all_subjects: "सभी विषय",
    matching_sets: "मिलते-जुलते प्रश्न सेट और PYQs",
    btn_start_test: "फ़िल्टर किया गया अभ्यास टेस्ट शुरू करें",
    btn_practice_shift: "अभ्यास शुरू करें",
    questions_unit: "प्रश्न",
    no_results_title: "इन फ़िल्टर से कोई PYQ सेट मेल नहीं खाता",
    no_results_desc: "शिफ्ट या विषय फ़िल्टर रीसेट करें, या खोज शब्द साफ़ करें।",
    module_ready_badge: "मॉड्यूलर फ़ाउंडेशन हुक तैयार"
  }
};

export function t(key, lang = "en") {
  return (UI_STRINGS[lang] && UI_STRINGS[lang][key]) || UI_STRINGS.en[key] || key;
}

export function getLocalizedText(field, lang = "en") {
  if (!field) return "";
  if (typeof field === "string") return field;
  return field[lang] || field.en || Object.values(field)[0] || "";
}

export function applyStaticTranslations(lang = "en") {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    el.textContent = t(key, lang);
  });
}
