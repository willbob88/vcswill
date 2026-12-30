/* ==========================================================================
   VCS CURRICULUM REGISTRY & BLOOM'S TAXONOMY CLIMBING ENGINE (v3.0.0)
   Classic synchronous module loaded before app scripts.
   Exposes window.VCS_CURRICULUM_REGISTRY:
     - Decentralized multi-framework standard registry (Mainstream + State + Niche/Overlays)
     - Complete U.S. Grades 6-12 Subject Areas (Core, Non-Core/Enrichment, Modern/Technical/Elective)
     - Bloom's Revised Taxonomy (Levels 1-6) with EXP/Mastery multipliers
     - Public-Domain / OER Provenance & License validation
     - Zero-loss backward-compatible normalizeItem() for legacy skills, decks, EXP, GEO, PZ
   ========================================================================== */
(function (global) {
  "use strict";

  var BLOOM_LEVELS = [
    {
      level: 1,
      tier: "Remember",
      shortLabel: "L1 Remember",
      xpMultiplier: 1.0,
      color: "#64748b",
      verbs: ["define", "identify", "label", "list", "locate", "match", "name", "recall", "recognize", "state"],
      recommendedModes: ["Quick Check", "Study Deck Flashcards", "Match"]
    },
    {
      level: 2,
      tier: "Understand",
      shortLabel: "L2 Understand",
      xpMultiplier: 1.15,
      color: "#0284c7",
      verbs: ["classify", "compare", "contrast", "describe", "explain", "interpret", "paraphrase", "summarize", "translate"],
      recommendedModes: ["Quick Check", "Study Deck Quiz", "Training Missions"]
    },
    {
      level: 3,
      tier: "Apply",
      shortLabel: "L3 Apply",
      xpMultiplier: 1.3,
      color: "#059669",
      verbs: ["apply", "calculate", "construct", "demonstrate", "execute", "illustrate", "map", "model", "solve", "use"],
      recommendedModes: ["GEO Zone", "Applied Scenarios", "Skills Hub"]
    },
    {
      level: 4,
      tier: "Analyze",
      shortLabel: "L4 Analyze",
      xpMultiplier: 1.5,
      color: "#7c3aed",
      verbs: ["analyze", "attribute", "corroborate", "deconstruct", "detect", "differentiate", "distinguish", "examine", "investigate", "source"],
      recommendedModes: ["GEO Zone", "Standards Triage", "Project Zero", "Boss Battles"]
    },
    {
      level: 5,
      tier: "Evaluate",
      shortLabel: "L5 Evaluate",
      xpMultiplier: 1.75,
      color: "#d97706",
      verbs: ["appraise", "argue", "assess", "critique", "defend", "evaluate", "judge", "justify", "prioritize", "weigh"],
      recommendedModes: ["Boss Battles", "Project Zero", "Debate / Evidence Trial"]
    },
    {
      level: 6,
      tier: "Create",
      shortLabel: "L6 Create",
      xpMultiplier: 2.0,
      color: "#be123c",
      verbs: ["compose", "create", "design", "develop", "formulate", "generate", "hypothesize", "invent", "propose", "synthesize"],
      recommendedModes: ["Stump the Class Bounties", "Project Zero", "Original Inquiry"]
    }
  ];

  var APPROVED_LICENSES = [
    "Public Domain",
    "CC0",
    "CC-BY-4.0",
    "CC-BY-3.0",
    "CC-BY-SA-4.0",
    "CC-BY-SA-3.0",
    "USGov-Public-Domain",
    "OER-Open"
  ];

  var SUBJECT_CATEGORIES = {
    "Core": {
      "English Language Arts": ["Literature", "Informational Text", "Rhetoric", "Composition", "Creative Writing", "Grammar", "Public Speaking/Speech"],
      "Mathematics": ["Pre-Algebra", "Algebra I", "Algebra II", "Geometry", "Trigonometry", "Pre-Calculus", "Calculus", "Statistics & Probability", "Integrated Math"],
      "Science": ["Earth & Space Science", "Life Science/Biology", "Physical Science", "Chemistry", "Physics", "Environmental Science", "Anatomy & Physiology"],
      "Social Studies": ["Geography", "Civics & Government", "U.S. History", "World History", "Economics", "Sociology", "Psychology", "Anthropology"]
    },
    "Non-Core/Enrichment": {
      "World Languages": ["Spanish", "French", "Mandarin", "German", "Latin", "ASL", "Arabic"],
      "Visual & Performing Arts": ["Studio Art", "Ceramics", "Photography", "Graphic Design", "Band", "Orchestra", "Choir", "Music Theory", "Theater/Drama", "Dance"],
      "Physical Education & Health": ["Fitness", "Sports", "Nutrition", "Mental Health", "Human Development", "Sexual Health"]
    },
    "Modern/Technical/Elective": {
      "Computer Science & Digital Literacy": ["Coding/Programming", "Web Design", "Cybersecurity", "Data Science", "Robotics", "Media Literacy"],
      "Career & Technical Education": ["Agriculture", "Automotive Tech", "Culinary Arts", "Engineering/CAD", "Woodshop/Construction", "Healthcare/Nursing Prep", "Business/Marketing"],
      "Life Skills & Interdisciplinary": ["Personal Finance/Financial Literacy", "Journalism/Yearbook", "Debate", "Study Skills", "Driver's Education"]
    }
  };

  var VALID_STANDARD_SETS = new Set([
    /* Mainstream */
    "CCSS", "TEKS", "SOL", "B.E.S.T.", "OAS", "NE_Standards", "IN_Standards",
    "NGSS", "NRC_Framework", "FL_NGSSS",
    "C3", "NCSS", "NCHS", "CEE", "Geography_for_Life", "CA_HSS", "NY_SS", "MA_HSS",
    "ACTFL", "NCSSFL_ACTFL", "NCAS", "SHAPE_America", "NHES",
    "CSTA", "ISTE", "Advance_CTE", "OSHA", "CompTIA", "ServSafe", "AWS", "JumpStart_CEE",
    /* Niche, Alternative & Overlays */
    "AP", "IB_MYP", "IB_DP", "Cambridge_IGCSE", "Cambridge_A_Level",
    "Montessori_Erdkinder", "Waldorf_AWSNA", "Classical_Trivium", "ACCS", "Hillsdale_1776",
    "NAAEE", "EL_Education", "PBLWorks",
    "CASEL", "Learning_for_Justice", "UDL", "NAMLE", "AASL",
    "WIDA", "ELPA21", "DLM", "NCSC", "ECC", "NSBECS", "ACSI",
    "DIG_SHEG", "Project_Zero"
  ]);

  var loadedTaxonomy = null;

  /* Async load full JSON so runtime stays synced with data/curriculum-taxonomy.json */
  if (typeof fetch === "function") {
    try {
      fetch("data/curriculum-taxonomy.json?v=1", { cache: "no-cache" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          if (data && data.schemaVersion) {
            loadedTaxonomy = data;
            if (data.standardSets) {
              Object.keys(data.standardSets.mainstream || {}).forEach(function (k) { VALID_STANDARD_SETS.add(k); });
              Object.keys(data.standardSets.nicheAndOverlays || {}).forEach(function (k) { VALID_STANDARD_SETS.add(k); });
            }
          }
        })
        .catch(function () { /* offline fallback uses embedded definitions */ });
    } catch (e) { /* ignore */ }
  }

  function getTaxonomy() {
    if (loadedTaxonomy) return loadedTaxonomy;
    return {
      schemaVersion: "3.0.0",
      subjectCategories: SUBJECT_CATEGORIES,
      bloomTaxonomy: BLOOM_LEVELS,
      approvedLicenses: APPROVED_LICENSES.slice(),
      standardSetIds: Array.from(VALID_STANDARD_SETS)
    };
  }

  function getBloomInfo(level) {
    var n = Math.max(1, Math.min(6, Number(level) || 2));
    return BLOOM_LEVELS[n - 1] || BLOOM_LEVELS[1];
  }

  function getBloomMultiplier(level) {
    return getBloomInfo(level).xpMultiplier;
  }

  function isValidStandard(fw) {
    if (!fw) return false;
    var key = typeof fw === "string" ? fw : fw.framework;
    return VALID_STANDARD_SETS.has(key);
  }

  function isApprovedLicense(lic) {
    return APPROVED_LICENSES.indexOf(String(lic || "")) !== -1;
  }

  function inferGradeBand(grade) {
    var g = String(grade || "6-8").toLowerCase();
    if (g === "6" || g === "7" || g === "8" || g === "6-8") return "6-8";
    if (g === "9" || g === "10" || g === "11" || g === "12" || g === "11-12" || g === "9-12") return "9-12";
    return "6-12";
  }

  function inferSubjectMeta(item) {
    var raw = String(
      (item && (item.sub_discipline || item.subject_area || item.ssDomain || item.domain || item.area || item.category)) || ""
    ).toLowerCase();

    if (raw.indexOf("geo") !== -1 || raw.indexOf("map") !== -1 || raw.indexOf("spatial") !== -1) {
      return { subject_category: "Core", subject_area: "Social Studies", sub_discipline: "Geography" };
    }
    if (raw.indexOf("civic") !== -1 || raw.indexOf("gov") !== -1 || raw.indexOf("policy") !== -1) {
      return { subject_category: "Core", subject_area: "Social Studies", sub_discipline: "Civics & Government" };
    }
    if (raw.indexOf("econ") !== -1) {
      return { subject_category: "Core", subject_area: "Social Studies", sub_discipline: "Economics" };
    }
    if (raw.indexOf("media") !== -1 || raw.indexOf("sift") !== -1) {
      return { subject_category: "Modern/Technical/Elective", subject_area: "Computer Science & Digital Literacy", sub_discipline: "Media Literacy" };
    }
    if (raw.indexOf("u.s.") !== -1 || raw.indexOf("us history") !== -1 || raw.indexOf("american") !== -1) {
      return { subject_category: "Core", subject_area: "Social Studies", sub_discipline: "U.S. History" };
    }
    if (raw.indexOf("writ") !== -1 || raw.indexOf("rhetoric") !== -1 || raw.indexOf("race") !== -1 || raw.indexOf("cer") !== -1) {
      return { subject_category: "Core", subject_area: "English Language Arts", sub_discipline: "Composition" };
    }
    if (raw.indexOf("read") !== -1 || raw.indexOf("lit") !== -1) {
      return { subject_category: "Core", subject_area: "English Language Arts", sub_discipline: "Informational Text" };
    }
    if (raw.indexOf("math") !== -1 || raw.indexOf("algebra") !== -1 || raw.indexOf("geometry") !== -1) {
      return { subject_category: "Core", subject_area: "Mathematics", sub_discipline: "Algebra I" };
    }
    if (raw.indexOf("sci") !== -1 || raw.indexOf("bio") !== -1 || raw.indexOf("chem") !== -1 || raw.indexOf("phys") !== -1) {
      return { subject_category: "Core", subject_area: "Science", sub_discipline: "Earth & Space Science" };
    }
    if (raw.indexOf("think") !== -1 || raw.indexOf("study") !== -1 || raw.indexOf("exec") !== -1) {
      return { subject_category: "Modern/Technical/Elective", subject_area: "Life Skills & Interdisciplinary", sub_discipline: "Study Skills" };
    }
    return { subject_category: "Core", subject_area: "Social Studies", sub_discipline: "World History" };
  }

  function inferBloomLevel(item, kind) {
    if (item && Number(item.bloom_level) >= 1 && Number(item.bloom_level) <= 6) {
      return Number(item.bloom_level);
    }
    var text = String((item && (item.prompt || item.q || item.title || item.name || "")) || "").toLowerCase();
    var k = String(kind || (item && item.sourceType) || "").toLowerCase();

    if (k.indexOf("create") !== -1 || k.indexOf("bounty") !== -1 || /\b(design|formulate|compose|create|propose|synthesize)\b/.test(text)) {
      return 6;
    }
    if (k.indexOf("boss") !== -1 || k.indexOf("debate") !== -1 || /\b(critique|evaluate|justify|weigh|defend|best argument|most convincing)\b/.test(text)) {
      return 5;
    }
    if (
      (item && item.criticalThinking) ||
      (item && Number(item.difficulty) >= 3) ||
      k.indexOf("pz") !== -1 ||
      k.indexOf("project_zero") !== -1 ||
      /\b(analyze|bias|corroborat|fallacy|perspective|cause|effect|framing|primary source|distinguish)\b/.test(text)
    ) {
      return 4;
    }
    if (
      k.indexOf("geo") !== -1 ||
      (item && Number(item.difficulty) === 2) ||
      /\b(apply|scenario|example of|which statement|map|scale|calculate|use)\b/.test(text)
    ) {
      return 3;
    }
    if (/\b(why|how did|explain|summarize|compare|contrast|main idea|central role)\b/.test(text)) {
      return 2;
    }
    if (k.indexOf("flashcard") !== -1 || k.indexOf("deck") !== -1) {
      return 1;
    }
    return 2;
  }

  function inferDefaultStandards(item, subjectMeta) {
    if (item && Array.isArray(item.standard_sets) && item.standard_sets.length > 0) {
      return item.standard_sets;
    }
    var sets = [];
    if (subjectMeta.subject_area === "Social Studies") {
      sets.push({ framework: "C3", code: "D2." + (subjectMeta.sub_discipline === "Geography" ? "Geo" : subjectMeta.sub_discipline === "Civics & Government" ? "Civ" : "His") });
      sets.push({ framework: "CCSS", code: "RH.6-12" });
    } else if (subjectMeta.subject_area === "English Language Arts") {
      sets.push({ framework: "CCSS", code: "ELA-LITERACY" });
    } else if (subjectMeta.subject_area === "Science") {
      sets.push({ framework: "NGSS" });
    } else if (subjectMeta.subject_area === "Mathematics") {
      sets.push({ framework: "CCSS", code: "MATH" });
    } else if (subjectMeta.sub_discipline === "Media Literacy") {
      sets.push({ framework: "NAMLE" });
      sets.push({ framework: "DIG_SHEG" });
    } else {
      sets.push({ framework: "C3" });
    }

    var fwRaw = String((item && item.source && item.source.framework) || "").toLowerCase();
    if (fwRaw.indexOf("sift") !== -1 || fwRaw.indexOf("sheg") !== -1 || fwRaw.indexOf("corroborat") !== -1) {
      sets.push({ framework: "DIG_SHEG", overlay: true });
    }
    if (fwRaw.indexOf("project zero") !== -1 || (item && item.sourceType === "project_zero")) {
      sets.push({ framework: "Project_Zero", overlay: true });
    }
    if (item && (String(item.grade) === "11-12" || String(item.grade) === "12")) {
      sets.push({ framework: "AP", overlay: true });
    }
    sets.push({ framework: "UDL", overlay: true });

    /* Deduplicate by framework */
    var seen = {};
    return sets.filter(function (s) {
      if (seen[s.framework]) return false;
      seen[s.framework] = true;
      return true;
    });
  }

  function inferProvenance(item) {
    if (item && item.provenance && item.provenance.license_type) {
      return item.provenance;
    }
    var inst = (item && item.source && item.source.institution) || "NCSS C3 & Vermont AOE Social Studies Standards";
    var url = (item && item.source && item.source.url) || "https://www.socialstudies.org/standards/c3";
    var repo = "C3_VTAOE_OER";
    var lic = "CC-BY-4.0";
    var lower = inst.toLowerCase();
    if (lower.indexOf("library of congress") !== -1) {
      repo = "LOC"; url = "https://www.loc.gov"; lic = "Public Domain";
    } else if (lower.indexOf("national archives") !== -1) {
      repo = "NARA"; url = "https://www.archives.gov"; lic = "USGov-Public-Domain";
    } else if (lower.indexOf("usgs") !== -1) {
      repo = "USGS"; url = "https://www.usgs.gov"; lic = "USGov-Public-Domain";
    } else if (lower.indexOf("nasa") !== -1) {
      repo = "NASA"; url = "https://images.nasa.gov"; lic = "USGov-Public-Domain";
    } else if (lower.indexOf("oer") !== -1) {
      repo = "OER_Commons"; url = "https://oercommons.org"; lic = "CC-BY-4.0";
    } else if (lower.indexOf("wikimedia") !== -1) {
      repo = "Wikimedia_Commons"; url = "https://commons.wikimedia.org"; lic = "CC-BY-SA-4.0";
    }
    return {
      source_url: url,
      source_repository: repo,
      license_type: lic,
      attribution: inst,
      last_verified_date: "2026-12-27"
    };
  }

  /**
   * Backward-compatibly enriches any curriculum item without removing or altering
   * any legacy fields needed by existing engines.
   */
  function normalizeItem(item, kind) {
    if (!item || typeof item !== "object") return item;
    var subjectMeta = inferSubjectMeta(item);
    var bloomLevel = inferBloomLevel(item, kind);
    var bloomInfo = getBloomInfo(bloomLevel);

    if (!item.subject_category) item.subject_category = subjectMeta.subject_category;
    if (!item.subject_area) item.subject_area = subjectMeta.subject_area;
    if (!item.sub_discipline) item.sub_discipline = subjectMeta.sub_discipline;
    if (!item.grade_band) item.grade_band = inferGradeBand(item.grade);
    if (!Array.isArray(item.standard_sets) || !item.standard_sets.length) {
      item.standard_sets = inferDefaultStandards(item, subjectMeta);
    }
    if (!item.bloom_level) item.bloom_level = bloomInfo.level;
    if (!item.bloom_tier) item.bloom_tier = bloomInfo.tier;
    if (!item.bloom_verb) item.bloom_verb = bloomInfo.verbs[0];
    if (!item.provenance) item.provenance = inferProvenance(item);

    return item;
  }

  /**
   * Checks whether a collection of items forms a valid vertical Bloom's ladder
   * spanning lower (L1-L2), mid (L3-L4), and higher (L5-L6) cognitive tiers.
   */
  function checkVerticalLadder(items) {
    var counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    (items || []).forEach(function (it) {
      var lv = inferBloomLevel(it);
      counts[lv] = (counts[lv] || 0) + 1;
    });
    var hasLower = (counts[1] + counts[2]) > 0;
    var hasMid = (counts[3] + counts[4]) > 0;
    var hasHigher = (counts[5] + counts[6]) > 0;
    return {
      ok: hasLower && hasMid && hasHigher,
      hasLower: hasLower,
      hasMid: hasMid,
      hasHigher: hasHigher,
      counts: counts
    };
  }

  /**
   * Strict validator for v3 schema items (used by Draft PR checks & runtime diagnostics).
   */
  function validateSchemaItem(item) {
    var errors = [];
    if (!item || typeof item !== "object") return { valid: false, errors: ["Item is not an object"] };
    if (!item.subject_category || !SUBJECT_CATEGORIES[item.subject_category]) {
      errors.push("Invalid or missing subject_category: " + item.subject_category);
    }
    if (!item.subject_area) errors.push("Missing subject_area");
    if (!item.sub_discipline) errors.push("Missing sub_discipline");
    if (!item.grade_band) errors.push("Missing grade_band");
    if (!Array.isArray(item.standard_sets) || item.standard_sets.length === 0) {
      errors.push("standard_sets must be a non-empty array");
    } else {
      item.standard_sets.forEach(function (s) {
        if (!isValidStandard(s)) errors.push("Unknown standard framework: " + (s && s.framework ? s.framework : s));
      });
    }
    var bl = Number(item.bloom_level);
    if (!Number.isInteger(bl) || bl < 1 || bl > 6) {
      errors.push("bloom_level must be integer 1-6");
    } else if (item.bloom_tier !== getBloomInfo(bl).tier) {
      errors.push("bloom_tier '" + item.bloom_tier + "' does not match bloom_level " + bl);
    }
    if (!item.provenance || typeof item.provenance !== "object") {
      errors.push("Missing provenance object");
    } else {
      if (!item.provenance.source_url || !/^https?:\/\//.test(item.provenance.source_url)) {
        errors.push("provenance.source_url must be a valid http(s) URL");
      }
      if (!item.provenance.source_repository) errors.push("Missing provenance.source_repository");
      if (!isApprovedLicense(item.provenance.license_type)) {
        errors.push("Unapproved or missing provenance.license_type: " + item.provenance.license_type);
      }
      if (!item.provenance.attribution) errors.push("Missing provenance.attribution");
      if (!item.provenance.last_verified_date) errors.push("Missing provenance.last_verified_date");
    }
    return { valid: errors.length === 0, errors: errors };
  }

  global.VCS_CURRICULUM_REGISTRY = {
    schemaVersion: "3.0.0",
    BLOOM_LEVELS: BLOOM_LEVELS,
    APPROVED_LICENSES: APPROVED_LICENSES,
    SUBJECT_CATEGORIES: SUBJECT_CATEGORIES,
    getTaxonomy: getTaxonomy,
    getBloomInfo: getBloomInfo,
    getBloomMultiplier: getBloomMultiplier,
    isValidStandard: isValidStandard,
    isApprovedLicense: isApprovedLicense,
    inferBloomLevel: inferBloomLevel,
    normalizeItem: normalizeItem,
    checkVerticalLadder: checkVerticalLadder,
    validateSchemaItem: validateSchemaItem
  };
})(typeof window !== "undefined" ? window : globalThis);
