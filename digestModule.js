// js/digestModule.js — Daily Current Affairs Feed & Daily PYQ Vocabulary Digest Module
import { store } from "./state.js";
import { applyStaticTranslations, getLocalizedText } from "./i18n.js";

const DIGEST_STORAGE_KEYS = {
  LANG: "ssc_pyq_lang",
  READ_CA: "ssc_pyq_ca_read_ids",
  BOOKMARK_CA: "ssc_pyq_ca_bookmarks",
  CA_QUIZ_BEST: "ssc_pyq_ca_quiz_best",
  MASTERED_VOCAB: "ssc_pyq_vocab_mastered",
  BOOKMARK_VOCAB: "ssc_pyq_vocab_bookmarks"
};

const DIGEST_DICT = {
  en: {
    nav_back: "Previous",
    app_title: "SSC PYQ Portal",
    digest_mode_subtitle: "Daily Current Affairs & PYQ Vocab Digest",
    tab_ca_feed: "Current Affairs",
    tab_vocab_digest: "PYQ Vocab (10)",
    digest_hero_title: "Daily Current Affairs Feed & PYQ Vocabulary Digest",
    digest_hero_desc: "Curated Hindu & PIB exam-relevant capsules with a 5-minute TCS-pattern quiz, paired with 10 high-frequency SSC PYQ words, OWS, idioms, and active-recall flashcards.",
    kpi_ca_read: "CA Capsules Read",
    kpi_ca_quiz: "5-Min Quiz Best",
    kpi_vocab_mastered: "Vocab Mastered",
    kpi_bookmarks: "Saved Revision",
    lbl_edition_date: "Edition Date",
    filter_bookmarked: "Bookmarked Only",
    btn_start_ca_quiz: "5-Min CA Quiz (6 Qs)",
    ca_quiz_badge: "5-MIN RAPID REVISION QUIZ",
    btn_close_quiz: "Close",
    toggle_active_recall: "Active Recall (Hide Meanings)",
    btn_vocab_quiz: "Vocab Mini-Test",
    vocab_quiz_badge: "SSC ENGLISH PYQ DRILL",
    cat_all: "All Topics",
    cat_polity: "Polity & Governance",
    cat_economy: "Economy & Banking",
    cat_science: "Science & Space",
    cat_sports: "Sports & Awards",
    cat_intl: "International & Summits",
    vocab_all: "All 10 Words",
    vocab_ows: "One-Word Substitution",
    vocab_idiom: "Idioms & Phrases",
    vocab_syn_ant: "Synonyms & Antonyms",
    btn_mark_read: "Mark as Read",
    btn_marked_read: "Read",
    btn_bookmark: "Save",
    btn_bookmarked: "Saved",
    btn_mastered: "Mastered",
    btn_mark_mastered: "Mark Mastered",
    lbl_static_gk: "SSC Static GK Link:",
    lbl_synonyms: "Synonyms:",
    lbl_antonyms: "Antonyms:",
    empty_title: "No digest items match your current filter",
    empty_desc: "Try switching the category pill, clearing the search query, or turning off Bookmarked Only."
  },
  hi: {
    nav_back: "पिछला",
    app_title: "SSC PYQ पोर्टल",
    digest_mode_subtitle: "दैनिक करंट अफेयर्स और PYQ शब्दावली डाइजेस्ट",
    tab_ca_feed: "करंट अफेयर्स",
    tab_vocab_digest: "PYQ शब्दावली (10)",
    digest_hero_title: "दैनिक करंट अफेयर्स फीड और PYQ शब्दावली डाइजेस्ट",
    digest_hero_desc: "द हिंदू और PIB के परीक्षा-उपयोगी कैप्सूल व 5-मिनट TCS पैटर्न क्विज़, साथ में 10 बार-बार पूछे जाने वाले SSC PYQ शब्द, OWS, मुहावरे और एक्टिव-रिकॉल फ्लैशकार्ड।",
    kpi_ca_read: "पढ़े गए CA कैप्सूल",
    kpi_ca_quiz: "5-मिनट क्विज़ सर्वश्रेष्ठ",
    kpi_vocab_mastered: "तैयार शब्दावली",
    kpi_bookmarks: "सहेजे गए रिवीज़न",
    lbl_edition_date: "संस्करण तिथि",
    filter_bookmarked: "केवल बुकमार्क",
    btn_start_ca_quiz: "5-मिनट CA क्विज़ (6 प्रश्न)",
    ca_quiz_badge: "5-मिनट त्वरित रिवीज़न क्विज़",
    btn_close_quiz: "बंद करें",
    toggle_active_recall: "एक्टिव रिकॉल (अर्थ छिपाएँ)",
    btn_vocab_quiz: "शब्दावली मिनी-टेस्ट",
    vocab_quiz_badge: "SSC अंग्रेजी PYQ अभ्यास",
    cat_all: "सभी विषय",
    cat_polity: "राजव्यवस्था एवं शासन",
    cat_economy: "अर्थव्यवस्था एवं बैंकिंग",
    cat_science: "विज्ञान एवं अंतरिक्ष",
    cat_sports: "खेल एवं पुरस्कार",
    cat_intl: "अंतर्राष्ट्रीय एवं सम्मेलन",
    vocab_all: "सभी 10 शब्द",
    vocab_ows: "वाक्यांश के लिए एक शब्द (OWS)",
    vocab_idiom: "मुहावरे एवं वाक्यांश",
    vocab_syn_ant: "समानार्थी एवं विलोम",
    btn_mark_read: "पढ़ा हुआ चिह्नित करें",
    btn_marked_read: "पढ़ा गया",
    btn_bookmark: "सहेजें",
    btn_bookmarked: "सहेजा गया",
    btn_mastered: "तैयार है",
    btn_mark_mastered: "तैयार चिह्नित करें",
    lbl_static_gk: "SSC स्टैटिक GK लिंक:",
    lbl_synonyms: "समानार्थी (Synonyms):",
    lbl_antonyms: "विलोम (Antonyms):",
    empty_title: "वर्तमान फ़िल्टर से कोई सामग्री मेल नहीं खाती",
    empty_desc: "श्रेणी बदलें, खोज साफ़ करें, या 'केवल बुकमार्क' बंद करें।"
  }
};

const CA_EDITIONS = [
  {
    date: "2026-12-18",
    label: { en: "18 Dec 2026 (Today's Capsule)", hi: "18 दिसंबर 2026 (आज का कैप्सूल)" },
    articles: [
      {
        id: "CA_20261218_01",
        category: "science",
        source: "PIB • ISRO",
        title: {
          en: "ISRO Validates Next-Gen Indigenous Cryogenic Restart Stage for LVM3",
          hi: "ISRO ने LVM3 के लिए स्वदेशी क्रायोजेनिक रीस्टार्ट चरण का सफल परीक्षण किया"
        },
        summary: {
          en: "The Indian Space Research Organisation completed a hot-test of its upgraded CE-20 cryogenic engine enabling multiple in-orbit restarts for multi-orbit satellite deployment.",
          hi: "भारतीय अंतरिक्ष अनुसंधान संगठन (ISRO) ने उन्नत CE-20 क्रायोजेनिक इंजन का हॉट-टेस्ट पूरा किया, जिससे बहु-कक्षा उपग्रह प्रक्षेपण संभव होगा।"
        },
        bullets: {
          en: [
            "Propellants: Liquid Oxygen (LOX) at -183°C and Liquid Hydrogen (LH2) at -253°C.",
            "Tested at ISRO Propulsion Complex (IPRC), Mahendragiri, Tamil Nadu."
          ],
          hi: [
            "प्रणोदक: तरल ऑक्सीजन (-183°C) और तरल हाइड्रोजन (-253°C)।",
            "परीक्षण स्थल: इसरो प्रणोदन परिसर (IPRC), महेंद्रगिरि, तमिलनाडु।"
          ]
        },
        staticGk: {
          en: "ISRO HQ: Bengaluru • Founded: 15 Aug 1969 • LVM3 formerly GSLV Mk-III.",
          hi: "ISRO मुख्यालय: बेंगलुरु • स्थापना: 15 अगस्त 1969 • LVM3 का पूर्व नाम GSLV Mk-III।"
        }
      },
      {
        id: "CA_20261218_02",
        category: "economy",
        source: "The Hindu • RBI",
        title: {
          en: "RBI Expands UPI Lite Offline Wallet Limit & Cross-Border QR Interoperability",
          hi: "RBI ने UPI लाइट ऑफलाइन वॉलेट सीमा और सीमा-पार QR इंटरऑपरेबिलिटी का विस्तार किया"
        },
        summary: {
          en: "To accelerate low-value digital payments in rural corridors, the Reserve Bank of India enhanced per-transaction and cumulative offline UPI Lite thresholds.",
          hi: "ग्रामीण क्षेत्रों में छोटे डिजिटल भुगतानों को बढ़ावा देने के लिए भारतीय रिज़र्व बैंक ने ऑफलाइन UPI लाइट की सीमा बढ़ा दी है।"
        },
        bullets: {
          en: [
            "Operates via NPCI on-device wallet without requiring real-time core banking pin.",
            "Strengthens India's instant settlement linkages with ASEAN payment rails."
          ],
          hi: [
            "बिना रीयल-टाइम पिन के NPCI ऑन-डिवाइस वॉलेट के माध्यम से कार्य करता है।",
            "आसियान (ASEAN) भुगतान प्रणालियों के साथ भारत के त्वरित निपटान को मजबूत करता है।"
          ]
        },
        staticGk: {
          en: "RBI Established: 1 April 1935 (Hilton Young Commission) • Nationalized: 1 Jan 1949.",
          hi: "RBI स्थापना: 1 अप्रैल 1935 (हिल्टन यंग आयोग) • राष्ट्रीयकरण: 1 जनवरी 1949।"
        }
      },
      {
        id: "CA_20261218_03",
        category: "polity",
        source: "PIB • Law & Justice",
        title: {
          en: "Parliament Reviews E-Courts Phase III Digitization & AI Translation Bench",
          hi: "संसद में ई-कोर्ट चरण III डिजिटलीकरण और AI अनुवाद पीठ की समीक्षा"
        },
        summary: {
          en: "Over 3.5 crore legacy district court records have been digitized under E-Courts Phase III with automated judgment translation into 22 Eighth Schedule languages.",
          hi: "ई-कोर्ट चरण III के तहत 3.5 करोड़ से अधिक जिला न्यायालय अभिलेखों का डिजिटलीकरण और 8वीं अनुसूची की 22 भाषाओं में अनुवाद किया गया।"
        },
        bullets: {
          en: [
            "Aligned with Article 348 and Eighth Schedule linguistic accessibility goals.",
            "Enables paperless virtual hearings across subordinate judiciary."
          ],
          hi: [
            "अनुच्छेद 348 और आठवीं अनुसूची की भाषाई सुगम्यता के अनुरूप।",
            "अधीनस्थ न्यायपालिका में पेपरलेस वर्चुअल सुनवाई को सक्षम बनाता है।"
          ]
        },
        staticGk: {
          en: "Eighth Schedule originally had 14 languages; now 22 (92nd Amendment Act, 2003 added Bodo, Dogri, Maithili, Santhali).",
          hi: "आठवीं अनुसूची में मूल रूप से 14 भाषाएँ थीं; अब 22 हैं (92वें संशोधन 2003 द्वारा बोडो, डोगरी, मैथिली, संथाली जुड़ीं)।"
        }
      },
      {
        id: "CA_20261218_04",
        category: "sports",
        source: "The Hindu • Sports",
        title: {
          en: "India Clinches Mixed Team Gold at ISSF Shooting World Cup Final",
          hi: "भारत ने ISSF शूटिंग विश्व कप फाइनल में मिश्रित टीम स्वर्ण पदक जीता"
        },
        summary: {
          en: "Indian 10m Air Rifle mixed pair posted a qualification record before defeating Germany 16-10 in the gold medal match.",
          hi: "भारतीय 10 मीटर एयर राइफल मिश्रित जोड़ी ने क्वालीफिकेशन रिकॉर्ड बनाते हुए स्वर्ण पदक मुकाबले में जर्मनी को 16-10 से हराया।"
        },
        bullets: {
          en: [
            "Marks India's fourth consecutive podium finish in 10m Air Rifle mixed events.",
            "Major Dhyan Chand Khel Ratna eligibility points boosted ahead of Asian Games."
          ],
          hi: [
            "10 मीटर एयर राइफल मिश्रित स्पर्धा में भारत का लगातार चौथा पोडियम फिनिश।",
            "एशियाई खेलों से पहले मेजर ध्यानचंद खेल रत्न अंकों में बढ़ोतरी।"
          ]
        },
        staticGk: {
          en: "National Sports Day: 29 August • First Khel Ratna (1991-92): Viswanathan Anand.",
          hi: "राष्ट्रीय खेल दिवस: 29 अगस्त • प्रथम खेल रत्न (1991-92): विश्वनाथन आनंद।"
        }
      },
      {
        id: "CA_20261218_05",
        category: "intl",
        source: "The Hindu • MEA",
        title: {
          en: "BIMSTEC Maritime Transport Cooperation Agreement Enters Into Force",
          hi: "बिम्सटेक (BIMSTEC) समुद्री परिवहन सहयोग समझौता लागू हुआ"
        },
        summary: {
          en: "All seven Bay of Bengal Initiative member states ratified the pact to harmonize port customs, coastal shipping, and crew movement.",
          hi: "बंगाल की खाड़ी पहल के सभी सात सदस्य देशों ने बंदरगाह सीमा शुल्क और तटीय नौवहन को सुगम बनाने हेतु समझौते की पुष्टि की।"
        },
        bullets: {
          en: [
            "Reduces cargo turnaround time between Visakhapatnam, Chennai, Chittagong, and Ranong.",
            "BIMSTEC Permanent Secretariat is located in Dhaka, Bangladesh."
          ],
          hi: [
            "विशाखापत्तनम, चेन्नई, चटगाँव और रानोंग बंदरगाहों के बीच माल ढुलाई समय कम होगा।",
            "बिम्सटेक का स्थायी सचिवालय ढाका, बांग्लादेश में स्थित है।"
          ]
        },
        staticGk: {
          en: "BIMSTEC (1997): Bangladesh, Bhutan, India, Myanmar, Nepal, Sri Lanka, Thailand.",
          hi: "बिम्सटेक (1997): बांग्लादेश, भूटान, भारत, म्यांमार, नेपाल, श्रीलंका, थाईलैंड।"
        }
      },
      {
        id: "CA_20261218_06",
        category: "polity",
        source: "PIB • Environment",
        title: {
          en: "Two New Wetlands in Rajasthan & Tamil Nadu Designated as Ramsar Sites",
          hi: "राजस्थान और तमिलनाडु की दो नई आर्द्रभूमियाँ रामसर स्थल घोषित"
        },
        summary: {
          en: "With these additions under the Ramsar Convention on Wetlands, India strengthens its network of Wetlands of International Importance.",
          hi: "रामसर कन्वेंशन के तहत इन नए स्थलों के जुड़ने से भारत के अंतर्राष्ट्रीय महत्व की आर्द्रभूमियों का नेटवर्क और मजबूत हुआ है।"
        },
        bullets: {
          en: [
            "Tamil Nadu continues to hold the highest number of Ramsar sites among Indian states.",
            "World Wetlands Day is observed annually on 2 February."
          ],
          hi: [
            "भारतीय राज्यों में सर्वाधिक रामसर स्थल तमिलनाडु में स्थित हैं।",
            "विश्व आर्द्रभूमि दिवस प्रतिवर्ष 2 फरवरी को मनाया जाता है।"
          ]
        },
        staticGk: {
          en: "Ramsar Convention signed: 2 Feb 1971 (Iran) • First Indian sites (1981): Chilika Lake & Keoladeo.",
          hi: "रामसर संधि: 2 फरवरी 1971 (ईरान) • प्रथम भारतीय स्थल (1981): चिल्का झील और केवलादेव।"
        }
      }
    ],
    quiz: [
      {
        id: "CAQ_01",
        question: {
          en: "Where was ISRO's upgraded CE-20 cryogenic engine restart hot-test conducted?",
          hi: "ISRO के उन्नत CE-20 क्रायोजेनिक इंजन रीस्टार्ट का हॉट-टेस्ट कहाँ आयोजित किया गया?"
        },
        options: {
          en: ["IPRC Mahendragiri, Tamil Nadu", "Satish Dhawan Space Centre, Sriharikota", "VSSC Thiruvananthapuram", "URSC Bengaluru"],
          hi: ["IPRC महेंद्रगिरि, तमिलनाडु", "सतीश धवन अंतरिक्ष केंद्र, श्रीहरिकोटा", "VSSC तिरुवनंतपुरम", "URSC बेंगलुरु"]
        },
        correctIndex: 0,
        rationale: {
          en: "The CE-20 hot-test took place at ISRO Propulsion Complex (IPRC), Mahendragiri in Tamil Nadu.",
          hi: "CE-20 का हॉट-टेस्ट तमिलनाडु के महेंद्रगिरि स्थित इसरो प्रणोदन परिसर (IPRC) में किया गया।"
        }
      },
      {
        id: "CAQ_02",
        question: {
          en: "Which commission recommended the establishment of the Reserve Bank of India in 1935?",
          hi: "1935 में भारतीय रिज़र्व बैंक की स्थापना की सिफारिश किस आयोग ने की थी?"
        },
        options: {
          en: ["Sarkaria Commission", "Hilton Young Commission", "Kelkar Committee", "Narasimham Committee"],
          hi: ["सरकारिया आयोग", "हिल्टन यंग आयोग", "केलकर समिति", "नरसिम्हम समिति"]
        },
        correctIndex: 1,
        rationale: {
          en: "RBI was established on 1 April 1935 based on the Hilton Young Commission.",
          hi: "RBI की स्थापना 1 अप्रैल 1935 को हिल्टन यंग आयोग की सिफारिश पर हुई थी।"
        }
      },
      {
        id: "CAQ_03",
        question: {
          en: "Which four languages were added to the Eighth Schedule by the 92nd Constitutional Amendment Act, 2003?",
          hi: "92वें संविधान संशोधन अधिनियम, 2003 द्वारा आठवीं अनुसूची में कौन सी चार भाषाएँ जोड़ी गईं?"
        },
        options: {
          en: ["Konkani, Manipuri, Nepali, Sindhi", "Bodo, Dogri, Maithili, Santhali", "Bhojpuri, Rajasthani, Tulu, Bodo", "Sindhi, Dogri, Maithili, Nepali"],
          hi: ["कोंकणी, मणिपुरी, नेपाली, सिंधी", "बोडो, डोगरी, मैथिली, संथाली", "भोजपुरी, राजस्थानी, तुलु, बोडो", "सिंधी, डोगरी, मैथिली, नेपाली"]
        },
        correctIndex: 1,
        rationale: {
          en: "The 92nd Amendment Act (2003) added Bodo, Dogri, Maithili, and Santhali, raising the count to 22.",
          hi: "92वें संशोधन (2003) द्वारा बोडो, डोगरी, मैथिली और संथाली को जोड़ा गया, जिससे कुल संख्या 22 हो गई।"
        }
      },
      {
        id: "CAQ_04",
        question: {
          en: "Where is the Permanent Secretariat of BIMSTEC located?",
          hi: "बिम्सटेक (BIMSTEC) का स्थायी सचिवालय कहाँ स्थित है?"
        },
        options: {
          en: ["Kathmandu, Nepal", "Colombo, Sri Lanka", "Dhaka, Bangladesh", "Bangkok, Thailand"],
          hi: ["काठमांडू, नेपाल", "कोलंबो, श्रीलंका", "ढाका, बांग्लादेश", "बैंकॉक, थाईलैंड"]
        },
        correctIndex: 2,
        rationale: {
          en: "BIMSTEC Permanent Secretariat is in Dhaka, Bangladesh (whereas SAARC Secretariat is in Kathmandu).",
          hi: "बिम्सटेक का स्थायी सचिवालय ढाका, बांग्लादेश में है (जबकि सार्क सचिवालय काठमांडू में है)।"
        }
      },
      {
        id: "CAQ_05",
        question: {
          en: "Which Indian state holds the maximum number of Ramsar Wetlands of International Importance?",
          hi: "किस भारतीय राज्य में अंतर्राष्ट्रीय महत्व के रामसर आर्द्रभूमि स्थलों की संख्या सर्वाधिक है?"
        },
        options: {
          en: ["Uttar Pradesh", "Tamil Nadu", "Odisha", "Rajasthan"],
          hi: ["उत्तर प्रदेश", "तमिलनाडु", "ओडिशा", "राजस्थान"]
        },
        correctIndex: 1,
        rationale: {
          en: "Tamil Nadu leads all Indian states in total designated Ramsar sites.",
          hi: "भारत के सभी राज्यों में तमिलनाडु में सर्वाधिक रामसर स्थल स्थित हैं।"
        }
      },
      {
        id: "CAQ_06",
        question: {
          en: "National Sports Day in India is celebrated on 29 August to commemorate whom?",
          hi: "भारत में 29 अगस्त को राष्ट्रीय खेल दिवस किसकी स्मृति में मनाया जाता है?"
        },
        options: {
          en: ["Milkha Singh", "Major Dhyan Chand", "K. D. Jadhav", "P. T. Usha"],
          hi: ["मिल्खा सिंह", "मेजर ध्यानचंद", "के. डी. जाधव", "पी. टी. उषा"]
        },
        correctIndex: 1,
        rationale: {
          en: "29 August marks the birth anniversary of hockey legend Major Dhyan Chand.",
          hi: "29 अगस्त हॉकी के जादूगर मेजर ध्यानचंद की जयंती के रूप में मनाया जाता है।"
        }
      }
    ]
  },
  {
    date: "2026-12-17",
    label: { en: "17 Dec 2026 (Yesterday's Capsule)", hi: "17 दिसंबर 2026 (कल का कैप्सूल)" },
    articles: [
      {
        id: "CA_20261217_01",
        category: "polity",
        source: "The Hindu • Polity",
        title: {
          en: "Finance Commission Consults States on Vertical Tax Devolution Formula",
          hi: "वित्त आयोग ने ऊर्ध्वाधर कर हस्तांतरण फॉर्मूले पर राज्यों के साथ परामर्श किया"
        },
        summary: {
          en: "Discussions centered on balancing fiscal discipline, green transition incentives, and demographic performance weights under Article 280.",
          hi: "अनुच्छेद 280 के तहत राजकोषीय अनुशासन, हरित संक्रमण प्रोत्साहन और जनसांख्यिकीय प्रदर्शन पर चर्चा हुई।"
        },
        bullets: {
          en: [
            "16th Finance Commission is chaired by Dr. Arvind Panagariya.",
            "Constituted by the President of India every five years under Article 280."
          ],
          hi: [
            "16वें वित्त आयोग के अध्यक्ष डॉ. अरविंद पनगढ़िया हैं।",
            "अनुच्छेद 280 के तहत राष्ट्रपति द्वारा प्रत्येक पाँच वर्ष में गठित।"
          ]
        },
        staticGk: {
          en: "1st Finance Commission (1951): K. C. Neogy • 15th FC: N. K. Singh.",
          hi: "प्रथम वित्त आयोग (1951): के. सी. नियोगी • 15वाँ वित्त आयोग: एन. के. सिंह।"
        }
      },
      {
        id: "CA_20261217_02",
        category: "science",
        source: "PIB • DRDO",
        title: {
          en: "DRDO Successfully Flight-Tests Very Short Range Air Defence System (VSHORADS)",
          hi: "DRDO ने वेरी शॉर्ट रेंज एयर डिफेंस सिस्टम (VSHORADS) का सफल परीक्षण किया"
        },
        summary: {
          en: "The man-portable air-defence missile intercepted high-speed unmanned aerial targets off the Odisha coast at Chandipur.",
          hi: "मानव-वाहनीय वायु रक्षा मिसाइल ने ओडिशा तट के चांदीपुर में उच्च गति वाले मानवरहित लक्ष्यों को नष्ट किया।"
        },
        bullets: {
          en: [
            "Designed indigenously by Research Centre Imarat (RCI), Hyderabad.",
            "Powered by a dual-thrust solid motor for low-altitude aerial threats."
          ],
          hi: [
            "रिसर्च सेंटर इमारत (RCI), हैदराबाद द्वारा स्वदेशी रूप से विकसित।",
            "कम ऊँचाई वाले हवाई खतरों के लिए डुअल-थ्रस्ट सॉलिड मोटर से सुसज्जित।"
          ]
        },
        staticGk: {
          en: "DRDO Founded: 1958 • Motto: Balasya Mulam Vigyanam (Strength's Origin is in Science).",
          hi: "DRDO स्थापना: 1958 • ध्येय वाक्य: बलस्य मूलं विज्ञानम्।"
        }
      }
    ],
    quiz: [
      {
        id: "CAQ_17_01",
        question: {
          en: "Under which Article of the Indian Constitution is the Finance Commission constituted?",
          hi: "भारतीय संविधान के किस अनुच्छेद के तहत वित्त आयोग का गठन किया जाता है?"
        },
        options: {
          en: ["Article 263", "Article 280", "Article 315", "Article 324"],
          hi: ["अनुच्छेद 263", "अनुच्छेद 280", "अनुच्छेद 315", "अनुच्छेद 324"]
        },
        correctIndex: 1,
        rationale: {
          en: "Article 280 provides for a Finance Commission as a quasi-judicial body constituted every 5 years.",
          hi: "अनुच्छेद 280 प्रत्येक 5 वर्ष में एक अर्ध-न्यायिक निकाय के रूप में वित्त आयोग का प्रावधान करता है।"
        }
      },
      {
        id: "CAQ_17_02",
        question: {
          en: "Who is the Chairman of the 16th Finance Commission of India?",
          hi: "भारत के 16वें वित्त आयोग के अध्यक्ष कौन हैं?"
        },
        options: {
          en: ["N. K. Singh", "Dr. Arvind Panagariya", "Y. V. Reddy", "Vijay Kelkar"],
          hi: ["एन. के. सिंह", "डॉ. अरविंद पनगढ़िया", "वाई. वी. रेड्डी", "विजय केलकर"]
        },
        correctIndex: 1,
        rationale: {
          en: "Former NITI Aayog Vice-Chairman Dr. Arvind Panagariya chairs the 16th Finance Commission.",
          hi: "नीति आयोग के पूर्व उपाध्यक्ष डॉ. अरविंद पनगढ़िया 16वें वित्त आयोग के अध्यक्ष हैं।"
        }
      }
    ]
  }
];

const DAILY_VOCAB_LIST = [
  {
    id: "VOC_01",
    type: "ows",
    word: "Ephemeral",
    pos: "Adjective • One-Word Substitution",
    pyqTag: "SSC CGL 2024 • Repeated 6x",
    meaningEn: "Lasting for a very short time; transitory",
    meaningHi: "क्षणभंगुर / अल्पकालिक (जो बहुत कम समय तक रहे)",
    synonyms: ["Transient", "Fleeting", "Evanescent"],
    antonyms: ["Perpetual", "Eternal", "Enduring"],
    example: "Fame on social media is often ephemeral unless backed by real skill.",
    quizPrompt: "One-Word Substitution: Something lasting for a very short time",
    quizOptions: ["Ephemeral", "Perennial", "Infallible", "Ubiquitous"]
  },
  {
    id: "VOC_02",
    type: "ows",
    word: "Panacea",
    pos: "Noun • One-Word Substitution",
    pyqTag: "SSC CHSL 2024 • Repeated 8x",
    meaningEn: "A solution or remedy for all difficulties or diseases",
    meaningHi: "रामबाण औषधि / सर्व-रोग निवारक",
    synonyms: ["Cure-all", "Elixir", "Universal remedy"],
    antonyms: ["Poison", "Bane", "Affliction"],
    example: "Technology alone is not a panacea for every administrative bottleneck.",
    quizPrompt: "One-Word Substitution: A universal remedy for all diseases or problems",
    quizOptions: ["Panacea", "Placebo", "Amnesia", "Antidote"]
  },
  {
    id: "VOC_03",
    type: "idiom",
    word: "Burn the midnight oil",
    pos: "Idiom • SSC TCS Favourite",
    pyqTag: "SSC CGL 2023 • Repeated 5x",
    meaningEn: "To read, study, or work late into the night",
    meaningHi: "देर रात तक कठिन परिश्रम या पढ़ाई करना",
    synonyms: ["Work tirelessly", "Pull an all-nighter"],
    antonyms: ["Slack off", "Hit the sack early"],
    example: "SSC aspirants burn the midnight oil during the final month before Tier-1.",
    quizPrompt: "Idiom Meaning: 'To burn the midnight oil'",
    quizOptions: ["Work or study late into the night", "Waste money recklessly", "Create unnecessary panic", "Destroy evidence"]
  },
  {
    id: "VOC_04",
    type: "syn_ant",
    word: "Ubiquitous",
    pos: "Adjective • Synonym / Antonym",
    pyqTag: "SSC CPO 2024 • Repeated 5x",
    meaningEn: "Present, appearing, or found everywhere at the same time",
    meaningHi: "सर्वव्यापी (जो हर जगह मौजूद हो)",
    synonyms: ["Omnipresent", "Pervasive", "Universal"],
    antonyms: ["Rare", "Scarce", "Localized"],
    example: "UPI QR codes have become ubiquitous across small shops in India.",
    quizPrompt: "Select the best SYNONYM of: UBIQUITOUS",
    quizOptions: ["Omnipresent", "Clandestine", "Obsolete", "Frugal"]
  },
  {
    id: "VOC_05",
    type: "ows",
    word: "Fastidious",
    pos: "Adjective • One-Word Substitution",
    pyqTag: "SSC CGL 2024 • Repeated 7x",
    meaningEn: "Very attentive to accuracy and detail; hard to please",
    meaningHi: "अति-सावधान / तुनकमिज़ाज (जिसे प्रसन्न करना कठिन हो)",
    synonyms: ["Meticulous", "Punctilious", "Finicky"],
    antonyms: ["Careless", "Sloppy", "Indifferent"],
    example: "A fastidious editor checks every comma and citation before publication.",
    quizPrompt: "One-Word Substitution: One who is very selective and hard to please",
    quizOptions: ["Fastidious", "Gregarious", "Credulous", "Altruistic"]
  },
  {
    id: "VOC_06",
    type: "idiom",
    word: "Bite the bullet",
    pos: "Idiom • SSC PYQ",
    pyqTag: "SSC MTS 2024 • Repeated 4x",
    meaningEn: "To face a difficult or unpleasant situation with courage",
    meaningHi: "कठिन या अप्रिय परिस्थिति का साहसपूर्वक सामना करना",
    synonyms: ["Face the music", "Brave the storm"],
    antonyms: ["Chicken out", "Shirk responsibility"],
    example: "Instead of postponing mock analysis, bite the bullet and review your weak topics.",
    quizPrompt: "Idiom Meaning: 'To bite the bullet'",
    quizOptions: ["Endure a painful or difficult situation bravely", "Speak harshly without thinking", "Argue over trivial matters", "Accept defeat immediately"]
  },
  {
    id: "VOC_07",
    type: "syn_ant",
    word: "Magnanimous",
    pos: "Adjective • Synonym / Antonym",
    pyqTag: "SSC CGL 2023 • Repeated 6x",
    meaningEn: "Generous or forgiving, especially towards a rival or less powerful person",
    meaningHi: "उदार / महामना (क्षमाशील और बड़े दिल वाला)",
    synonyms: ["Benevolent", "Chivalrous", "Munificent"],
    antonyms: ["Petty", "Vindictive", "Parsimonious"],
    example: "The champion was magnanimous in victory and praised the runner-up's grit.",
    quizPrompt: "Select the best ANTONYM of: MAGNANIMOUS",
    quizOptions: ["Vindictive", "Generous", "Altruistic", "Benevolent"]
  },
  {
    id: "VOC_08",
    type: "ows",
    word: "Sycophant",
    pos: "Noun • One-Word Substitution",
    pyqTag: "SSC CHSL 2023 • Repeated 5x",
    meaningEn: "A person who flatters powerful people to gain advantage",
    meaningHi: "चापलूस / खुशामदी व्यक्ति",
    synonyms: ["Flatterer", "Toady", "Fawner"],
    antonyms: ["Critic", "Detractor", "Rebel"],
    example: "Wise leaders surround themselves with honest advisors rather than sycophants.",
    quizPrompt: "One-Word Substitution: A person who flatters someone important for personal gain",
    quizOptions: ["Sycophant", "Misanthrope", "Stoic", "Iconoclast"]
  },
  {
    id: "VOC_09",
    type: "idiom",
    word: "A bolt from the blue",
    pos: "Idiom • SSC TCS Favourite",
    pyqTag: "SSC CGL 2024 • Repeated 6x",
    meaningEn: "A sudden, completely unexpected shock or event",
    meaningHi: "अचानक आई विपत्ति / अप्रत्याशित घटना",
    synonyms: ["Out of the blue", "Sudden shock"],
    antonyms: ["Foreseen event", "Expected outcome"],
    example: "The sudden change in exam city came as a bolt from the blue.",
    quizPrompt: "Idiom Meaning: 'A bolt from the blue'",
    quizOptions: ["A sudden and unexpected shock", "A bright ray of hope", "A heavy thunderstorm", "A planned celebration"]
  },
  {
    id: "VOC_10",
    type: "syn_ant",
    word: "Pragmatic",
    pos: "Adjective • Synonym / Antonym",
    pyqTag: "SSC Steno & CGL 2024 • Repeated 5x",
    meaningEn: "Dealing with things sensibly and realistically rather than theoretically",
    meaningHi: "व्यावहारिक / यथार्थवादी",
    synonyms: ["Practical", "Realistic", "Utilitarian"],
    antonyms: ["Idealistic", "Quixotic", "Impractical"],
    example: "Skipping overly lengthy puzzles first is a pragmatic SSC exam strategy.",
    quizPrompt: "Select the best SYNONYM of: PRAGMATIC",
    quizOptions: ["Practical", "Quixotic", "Dogmatic", "Erratic"]
  }
];

function readIdSet(key) {
  try {
    const raw = localStorage.getItem(key);
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function writeIdSet(key, setObj) {
  try {
    localStorage.setItem(key, JSON.stringify([...setObj]));
  } catch {
    // Ignore storage quota errors
  }
}

export class DailyDigestController {
  constructor() {
    this.activeTab = "ca";
    this.selectedDate = CA_EDITIONS[0].date;
    this.caCategory = "all";
    this.caBookmarkedOnly = false;

    this.vocabType = "all";
    this.vocabSearch = "";
    this.vocabRecallMode = false;
    this.revealedVocabIds = new Set();

    this.readCaIds = readIdSet(DIGEST_STORAGE_KEYS.READ_CA);
    this.bookmarkedCaIds = readIdSet(DIGEST_STORAGE_KEYS.BOOKMARK_CA);
    this.masteredVocabIds = readIdSet(DIGEST_STORAGE_KEYS.MASTERED_VOCAB);
    this.bookmarkedVocabIds = readIdSet(DIGEST_STORAGE_KEYS.BOOKMARK_VOCAB);
    this.caQuizBest = localStorage.getItem(DIGEST_STORAGE_KEYS.CA_QUIZ_BEST) || null;

    this.caTimerHandle = null;
    this.caSecondsLeft = 300;
    this.caQuizAnswers = {};
    this.vocabQuizAnswers = {};
  }

  init() {
    this.#bindEvents();
    this.#populateDateSelector();
    store.subscribe(() => this.render());
    this.render();
  }

  #t(key) {
    const lang = store.getState().lang || "en";
    return (DIGEST_DICT[lang] && DIGEST_DICT[lang][key]) || DIGEST_DICT.en[key] || key;
  }

  #bindEvents() {
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        store.setLang(btn.getAttribute("data-lang"));
      });
    });

    document.querySelectorAll(".module-tabs .nav-pill").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        this.activeTab = tabBtn.getAttribute("data-tab") || "ca";
        this.render();
      });
    });

    const backAction = () => {
      if (window.history.length > 1 && document.referrer) {
        window.history.back();
      } else {
        window.location.href = "index.html";
      }
    };
    document.getElementById("btn-nav-back")?.addEventListener("click", backAction);
    document.getElementById("brand-home")?.addEventListener("click", () => {
      window.location.href = "index.html";
    });

    document.getElementById("ca-date-select")?.addEventListener("change", (e) => {
      this.selectedDate = e.target.value;
      this.#closeCaQuiz();
      this.render();
    });

    document.getElementById("chk-ca-bookmarked-only")?.addEventListener("change", (e) => {
      this.caBookmarkedOnly = Boolean(e.target.checked);
      this.render();
    });

    document.getElementById("btn-launch-ca-quiz")?.addEventListener("click", () => {
      this.#openCaQuiz();
    });
    document.getElementById("btn-close-ca-quiz")?.addEventListener("click", () => {
      this.#closeCaQuiz();
    });

    document.getElementById("vocab-search-input")?.addEventListener("input", (e) => {
      this.vocabSearch = (e.target.value || "").trim().toLowerCase();
      this.render();
    });

    document.getElementById("chk-vocab-recall-mode")?.addEventListener("change", (e) => {
      this.vocabRecallMode = Boolean(e.target.checked);
      this.revealedVocabIds.clear();
      this.render();
    });

    document.getElementById("btn-vocab-drill")?.addEventListener("click", () => {
      this.#openVocabQuiz();
    });
    document.getElementById("btn-close-vocab-quiz")?.addEventListener("click", () => {
      const drawer = document.getElementById("vocab-quiz-drawer");
      if (drawer) drawer.hidden = true;
    });
  }

  #populateDateSelector() {
    const select = document.getElementById("ca-date-select");
    if (!select) return;
    const lang = store.getState().lang || "en";
    select.innerHTML = CA_EDITIONS.map(
      (ed) => `<option value="${ed.date}" ${ed.date === this.selectedDate ? "selected" : ""}>${getLocalizedText(ed.label, lang)}</option>`
    ).join("");
  }

  render() {
    const lang = store.getState().lang || "en";
    applyStaticTranslations(lang);

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (k && DIGEST_DICT[lang] && DIGEST_DICT[lang][k]) {
        el.textContent = DIGEST_DICT[lang][k];
      }
    });

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-lang") === lang);
    });

    const isCa = this.activeTab === "ca";
    document.getElementById("tab-btn-ca")?.classList.toggle("active", isCa);
    document.getElementById("tab-btn-ca")?.setAttribute("aria-selected", String(isCa));
    document.getElementById("tab-btn-vocab")?.classList.toggle("active", !isCa);
    document.getElementById("tab-btn-vocab")?.setAttribute("aria-selected", String(!isCa));

    const panelCa = document.getElementById("panel-ca");
    const panelVocab = document.getElementById("panel-vocab");
    if (panelCa) panelCa.hidden = !isCa;
    if (panelVocab) panelVocab.hidden = isCa;

    this.#populateDateSelector();
    this.#renderKpis();
    this.#renderCaCategoryPills();
    this.#renderCaFeed(lang);
    this.#renderVocabTypePills();
    this.#renderVocabCards(lang);
  }

  #getActiveEdition() {
    return CA_EDITIONS.find((ed) => ed.date === this.selectedDate) || CA_EDITIONS[0];
  }

  #renderKpis() {
    const edition = this.#getActiveEdition();
    const readInEdition = edition.articles.filter((a) => this.readCaIds.has(a.id)).length;
    const totalSaved = this.bookmarkedCaIds.size + this.bookmarkedVocabIds.size;

    const elRead = document.getElementById("kpi-ca-read");
    const elQuiz = document.getElementById("kpi-ca-quiz");
    const elVocab = document.getElementById("kpi-vocab-mastered");
    const elSaved = document.getElementById("kpi-bookmarks");

    if (elRead) elRead.textContent = `${readInEdition} / ${edition.articles.length}`;
    if (elQuiz) elQuiz.textContent = this.caQuizBest ? `${this.caQuizBest}` : "--";
    if (elVocab) elVocab.textContent = `${this.masteredVocabIds.size} / ${DAILY_VOCAB_LIST.length}`;
    if (elSaved) elSaved.textContent = String(totalSaved);
  }

  #renderCaCategoryPills() {
    const host = document.getElementById("ca-category-pills");
    if (!host) return;
    const cats = [
      { id: "all", key: "cat_all" },
      { id: "polity", key: "cat_polity" },
      { id: "economy", key: "cat_economy" },
      { id: "science", key: "cat_science" },
      { id: "sports", key: "cat_sports" },
      { id: "intl", key: "cat_intl" }
    ];
    host.innerHTML = cats
      .map(
        (c) =>
          `<button type="button" class="cat-pill ${this.caCategory === c.id ? "active" : ""}" data-ca-cat="${c.id}">${this.#t(c.key)}</button>`
      )
      .join("");

    host.querySelectorAll("[data-ca-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.caCategory = btn.getAttribute("data-ca-cat") || "all";
        this.render();
      });
    });
  }

  #renderCaFeed(lang) {
    const grid = document.getElementById("ca-feed-grid");
    if (!grid) return;

    const edition = this.#getActiveEdition();
    const filtered = edition.articles.filter((art) => {
      if (this.caCategory !== "all" && art.category !== this.caCategory) return false;
      if (this.caBookmarkedOnly && !this.bookmarkedCaIds.has(art.id)) return false;
      return true;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state-card">
          <h3>${this.#t("empty_title")}</h3>
          <p>${this.#t("empty_desc")}</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered
      .map((art) => {
        const isRead = this.readCaIds.has(art.id);
        const isBookmarked = this.bookmarkedCaIds.has(art.id);
        const bullets = (art.bullets[lang] || art.bullets.en || [])
          .map((b) => `<li>${b}</li>`)
          .join("");

        return `
          <article class="ca-card ${isRead ? "is-read" : ""}" data-ca-id="${art.id}">
            <div>
              <div class="ca-card-top">
                <div class="ca-badges">
                  <span class="badge-ca-cat">${this.#t("cat_" + art.category)}</span>
                  <span class="badge-ca-source">${art.source}</span>
                </div>
              </div>
              <h2 class="ca-card-title">${getLocalizedText(art.title, lang)}</h2>
              <p class="ca-card-summary">${getLocalizedText(art.summary, lang)}</p>
              <ul class="ca-bullets">${bullets}</ul>
              <div class="ca-static-gk-box">
                <strong>${this.#t("lbl_static_gk")}</strong> ${getLocalizedText(art.staticGk, lang)}
              </div>
            </div>
            <div class="ca-card-footer">
              <button type="button" class="icon-action-btn ${isRead ? "active-read" : ""}" data-toggle-read="${art.id}">
                ${isRead ? "&#10003; " + this.#t("btn_marked_read") : this.#t("btn_mark_read")}
              </button>
              <button type="button" class="icon-action-btn ${isBookmarked ? "active-bookmark" : ""}" data-toggle-ca-bookmark="${art.id}">
                ${isBookmarked ? "&#9733; " + this.#t("btn_bookmarked") : "&#9734; " + this.#t("btn_bookmark")}
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-toggle-read]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-toggle-read");
        if (this.readCaIds.has(id)) this.readCaIds.delete(id);
        else this.readCaIds.add(id);
        writeIdSet(DIGEST_STORAGE_KEYS.READ_CA, this.readCaIds);
        this.render();
      });
    });

    grid.querySelectorAll("[data-toggle-ca-bookmark]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-toggle-ca-bookmark");
        if (this.bookmarkedCaIds.has(id)) this.bookmarkedCaIds.delete(id);
        else this.bookmarkedCaIds.add(id);
        writeIdSet(DIGEST_STORAGE_KEYS.BOOKMARK_CA, this.bookmarkedCaIds);
        this.render();
      });
    });
  }

  #openCaQuiz() {
    const drawer = document.getElementById("ca-quiz-drawer");
    if (!drawer) return;
    drawer.hidden = false;
    this.caQuizAnswers = {};
    this.caSecondsLeft = 300;
    this.#startCaTimer();
    this.#renderCaQuizBody();
    drawer.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  #closeCaQuiz() {
    const drawer = document.getElementById("ca-quiz-drawer");
    if (drawer) drawer.hidden = true;
    if (this.caTimerHandle) {
      clearInterval(this.caTimerHandle);
      this.caTimerHandle = null;
    }
  }

  #startCaTimer() {
    if (this.caTimerHandle) clearInterval(this.caTimerHandle);
    const updateLabel = () => {
      const el = document.getElementById("ca-quiz-timer");
      if (!el) return;
      const mins = String(Math.floor(this.caSecondsLeft / 60)).padStart(2, "0");
      const secs = String(this.caSecondsLeft % 60).padStart(2, "0");
      el.textContent = `${mins}:${secs}`;
    };
    updateLabel();
    this.caTimerHandle = setInterval(() => {
      if (this.caSecondsLeft <= 0) {
        clearInterval(this.caTimerHandle);
        this.caTimerHandle = null;
        return;
      }
      this.caSecondsLeft -= 1;
      updateLabel();
    }, 1000);
  }

  #renderCaQuizBody() {
    const body = document.getElementById("ca-quiz-body");
    const scorePill = document.getElementById("ca-quiz-score");
    if (!body) return;

    const lang = store.getState().lang || "en";
    const edition = this.#getActiveEdition();
    const questions = edition.quiz || [];

    let netScore = 0;
    questions.forEach((q) => {
      if (Object.prototype.hasOwnProperty.call(this.caQuizAnswers, q.id)) {
        netScore += this.caQuizAnswers[q.id] === q.correctIndex ? 2.0 : -0.5;
      }
    });

    if (scorePill) {
      scorePill.textContent = `Score: ${netScore.toFixed(2)} / ${(questions.length * 2).toFixed(2)}`;
    }

    if (Object.keys(this.caQuizAnswers).length === questions.length && questions.length > 0) {
      const formattedBest = `${netScore.toFixed(2)} / ${(questions.length * 2).toFixed(0)}`;
      this.caQuizBest = formattedBest;
      localStorage.setItem(DIGEST_STORAGE_KEYS.CA_QUIZ_BEST, formattedBest);
      this.#renderKpis();
    }

    body.innerHTML = questions
      .map((q, idx) => {
        const chosen = this.caQuizAnswers[q.id];
        const isAnswered = chosen !== undefined;
        const opts = q.options[lang] || q.options.en || [];
        return `
          <div class="mini-q-card">
            <p class="mini-q-stem">Q${idx + 1}. ${getLocalizedText(q.question, lang)}</p>
            <div class="mini-q-options">
              ${opts
                .map((optText, optIdx) => {
                  let cls = "mini-opt-btn";
                  if (isAnswered) {
                    if (optIdx === q.correctIndex) cls += " correct";
                    else if (optIdx === chosen) cls += " wrong";
                  }
                  return `<button type="button" class="${cls}" ${isAnswered ? "disabled" : ""} data-ca-q="${q.id}" data-opt-idx="${optIdx}">${String.fromCharCode(65 + optIdx)}. ${optText}</button>`;
                })
                .join("")}
            </div>
            ${
              isAnswered
                ? `<div class="mini-q-rationale">${getLocalizedText(q.rationale, lang)}</div>`
                : ""
            }
          </div>
        `;
      })
      .join("");

    body.querySelectorAll("[data-ca-q]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qId = btn.getAttribute("data-ca-q");
        const optIdx = Number(btn.getAttribute("data-opt-idx"));
        this.caQuizAnswers[qId] = optIdx;
        this.#renderCaQuizBody();
      });
    });
  }

  #renderVocabTypePills() {
    const host = document.getElementById("vocab-type-pills");
    if (!host) return;
    const types = [
      { id: "all", key: "vocab_all" },
      { id: "ows", key: "vocab_ows" },
      { id: "idiom", key: "vocab_idiom" },
      { id: "syn_ant", key: "vocab_syn_ant" }
    ];
    host.innerHTML = types
      .map(
        (tp) =>
          `<button type="button" class="cat-pill ${this.vocabType === tp.id ? "active" : ""}" data-vocab-type="${tp.id}">${this.#t(tp.key)}</button>`
      )
      .join("");

    host.querySelectorAll("[data-vocab-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.vocabType = btn.getAttribute("data-vocab-type") || "all";
        this.render();
      });
    });
  }

  #renderVocabCards(lang) {
    const grid = document.getElementById("vocab-cards-grid");
    if (!grid) return;

    const filtered = DAILY_VOCAB_LIST.filter((item) => {
      if (this.vocabType !== "all" && item.type !== this.vocabType) return false;
      if (this.vocabSearch) {
        const haystack = [
          item.word,
          item.meaningEn,
          item.meaningHi,
          ...(item.synonyms || []),
          ...(item.antonyms || [])
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(this.vocabSearch)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state-card">
          <h3>${this.#t("empty_title")}</h3>
          <p>${this.#t("empty_desc")}</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered
      .map((item, index) => {
        const isMastered = this.masteredVocabIds.has(item.id);
        const isBookmarked = this.bookmarkedVocabIds.has(item.id);
        const isRevealed = this.revealedVocabIds.has(item.id);
        const recallCls = this.vocabRecallMode ? `recall-hidden ${isRevealed ? "revealed" : ""}` : "";

        return `
          <article class="vocab-card ${isMastered ? "mastered" : ""} ${recallCls}" data-vocab-card="${item.id}">
            <div>
              <div class="vocab-head">
                <div>
                  <span class="vocab-pos-tag">#${index + 1} &bull; ${item.pos}</span>
                  <h2 class="vocab-word-title">${item.word}</h2>
                </div>
                <span class="vocab-pyq-tag">${item.pyqTag}</span>
              </div>

              <div class="vocab-meaning-block" data-reveal-vocab="${item.id}" title="Click to reveal meaning">
                <p class="vocab-meaning-en">${item.meaningEn}</p>
                <p class="vocab-meaning-hi">${item.meaningHi}</p>
              </div>

              <div class="vocab-syn-ant" style="margin-top:0.65rem;">
                <div><strong>${this.#t("lbl_synonyms")}</strong> ${item.synonyms.join(", ")}</div>
                <div><strong>${this.#t("lbl_antonyms")}</strong> ${item.antonyms.join(", ")}</div>
              </div>

              <p class="vocab-example" style="margin-top:0.55rem;">"${item.example}"</p>
            </div>

            <div class="ca-card-footer">
              <button type="button" class="icon-action-btn ${isMastered ? "active-read" : ""}" data-toggle-mastered="${item.id}">
                ${isMastered ? "&#10003; " + this.#t("btn_mastered") : this.#t("btn_mark_mastered")}
              </button>
              <button type="button" class="icon-action-btn ${isBookmarked ? "active-bookmark" : ""}" data-toggle-vocab-bookmark="${item.id}">
                ${isBookmarked ? "&#9733; " + this.#t("btn_bookmarked") : "&#9734; " + this.#t("btn_bookmark")}
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-reveal-vocab]").forEach((el) => {
      el.addEventListener("click", () => {
        if (!this.vocabRecallMode) return;
        const id = el.getAttribute("data-reveal-vocab");
        if (this.revealedVocabIds.has(id)) this.revealedVocabIds.delete(id);
        else this.revealedVocabIds.add(id);
        this.render();
      });
    });

    grid.querySelectorAll("[data-toggle-mastered]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-toggle-mastered");
        if (this.masteredVocabIds.has(id)) this.masteredVocabIds.delete(id);
        else this.masteredVocabIds.add(id);
        writeIdSet(DIGEST_STORAGE_KEYS.MASTERED_VOCAB, this.masteredVocabIds);
        this.render();
      });
    });

    grid.querySelectorAll("[data-toggle-vocab-bookmark]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-toggle-vocab-bookmark");
        if (this.bookmarkedVocabIds.has(id)) this.bookmarkedVocabIds.delete(id);
        else this.bookmarkedVocabIds.add(id);
        writeIdSet(DIGEST_STORAGE_KEYS.BOOKMARK_VOCAB, this.bookmarkedVocabIds);
        this.render();
      });
    });
  }

  #openVocabQuiz() {
    const drawer = document.getElementById("vocab-quiz-drawer");
    if (!drawer) return;
    drawer.hidden = false;
    this.vocabQuizAnswers = {};
    this.#renderVocabQuizBody();
    drawer.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  #renderVocabQuizBody() {
    const body = document.getElementById("vocab-quiz-body");
    const scorePill = document.getElementById("vocab-quiz-score");
    if (!body) return;

    const drillItems = DAILY_VOCAB_LIST.slice(0, 5);
    let score = 0;
    drillItems.forEach((item) => {
      if (Object.prototype.hasOwnProperty.call(this.vocabQuizAnswers, item.id)) {
        score += this.vocabQuizAnswers[item.id] === 0 ? 2.0 : -0.5;
      }
    });

    if (scorePill) {
      scorePill.textContent = `Score: ${score.toFixed(2)} / ${(drillItems.length * 2).toFixed(2)}`;
    }

    body.innerHTML = drillItems
      .map((item, idx) => {
        const chosen = this.vocabQuizAnswers[item.id];
        const isAnswered = chosen !== undefined;
        const shift = idx % 4;
        const rotated = item.quizOptions.map((_, i) => item.quizOptions[(i + shift) % 4]);
        const correctRotatedIdx = (4 - shift) % 4;

        return `
          <div class="mini-q-card">
            <p class="mini-q-stem">Q${idx + 1}. ${item.quizPrompt}</p>
            <div class="mini-q-options">
              ${rotated
                .map((optText, optIdx) => {
                  let cls = "mini-opt-btn";
                  if (isAnswered) {
                    if (optIdx === correctRotatedIdx) cls += " correct";
                    else if (optIdx === chosen) cls += " wrong";
                  }
                  return `<button type="button" class="${cls}" ${isAnswered ? "disabled" : ""} data-vq-id="${item.id}" data-vq-idx="${optIdx}" data-vq-correct="${correctRotatedIdx}">${String.fromCharCode(65 + optIdx)}. ${optText}</button>`;
                })
                .join("")}
            </div>
            ${
              isAnswered
                ? `<div class="mini-q-rationale"><strong>${item.word}:</strong> ${item.meaningEn} (${item.meaningHi})</div>`
                : ""
            }
          </div>
        `;
      })
      .join("");

    body.querySelectorAll("[data-vq-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-vq-id");
        const chosenIdx = Number(btn.getAttribute("data-vq-idx"));
        const correctIdx = Number(btn.getAttribute("data-vq-correct"));
        this.vocabQuizAnswers[id] = chosenIdx === correctIdx ? 0 : 1;
        this.#renderVocabQuizBody();
      });
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const controller = new DailyDigestController();
  controller.init();
});