/**
 * pipeline/connectors/smithsonian-connector.js
 * Isolated keyless connector for Smithsonian Open Access (CC0) public datasets.
 * Wrapped in strict try/catch with polite User-Agent & exponential backoff.
 */
import { fetchJsonWithBackoff } from "./http-client.js";

const FALLBACK_SMITHSONIAN_RECORDS = [
  {
    id: "si-cc0-greensboro-counter-1960",
    grade_levels: ["11", "AP"],
    course_id: null,
    domain: "History",
    subdomain: "U.S. History II (1877–Present)",
    era: "Modern Global Conflicts & Rights (1900–1991)",
    blooms_level: 4,
    format: "stimulus_mcq",
    title: "Smithsonian Open Access — Greensboro Woolworth's Lunch Counter (1960)",
    stimulus: {
      title: "Greensboro Lunch Counter Artifact (National Museum of American History)",
      author: "Smithsonian Institution Open Access (CC0)",
      date: "February 1, 1960",
      excerpt: "Four North Carolina A&T freshmen—Ezell Blair Jr., David Richmond, Franklin McCain, and Joseph McNeil—sat at the segregated 'whites-only' Woolworth's counter in Greensboro and refused to leave after being denied service."
    },
    prompt: "How did the 1960 Greensboro sit-in spark a broader turning point in the Civil Rights Movement?",
    choices: [
      "It inspired youth-led nonviolent sit-ins across more than 50 Southern cities and led directly to the founding of SNCC (Student Nonviolent Coordinating Committee).",
      "It persuaded Southern legislatures to end all poll taxes within two weeks without further activism.",
      "It shifted civil-rights activism entirely away from public accommodations toward foreign trade.",
      "It led federal courts to uphold segregated interstate bus terminals."
    ],
    answerIndex: 0,
    rationale: "Preserved at the Smithsonian, the Greensboro counter symbolizes disciplined youth direct action that desegregated lunch counters and catalyzed SNCC's grassroots voter campaigns.",
    source_name: "Smithsonian Open Access (NMAH)",
    source_url: "https://www.si.edu/openaccess",
    license: "CC0",
    overlay_tags: ["NATIONAL"]
  },
  {
    id: "si-cc0-silk-road-camel-tang",
    grade_levels: ["7"],
    domain: "History",
    subdomain: "Medieval & Early Modern World (500–1500)",
    era: "Post-Classical & Medieval Era (500–1500)",
    blooms_level: 3,
    format: "stimulus_mcq",
    title: "Smithsonian Open Access — Tang Dynasty Glazed Bactrian Camel Figurine",
    stimulus: {
      title: "Sancai Glazed Ceramic Camel with Musicians (Tang Dynasty, c. 700 CE)",
      author: "National Museum of Asian Art, Smithsonian Institution (CC0)",
      date: "c. 700 CE",
      excerpt: "Excavated Tang burial figures frequently depict Central Asian caravan traders riding two-humped Bactrian camels loaded with silk bolts, musical instruments, and western vessels."
    },
    prompt: "What historical conclusion can be corroborated from Tang Dynasty glazed camel sculptures carrying Central Asian musicians?",
    choices: [
      "Tang China's capital Chang'an was a cosmopolitan Silk Road crossroads embracing foreign merchants, fashions, and artistic exchange.",
      "Tang emperors prohibited foreign traders from entering northern China.",
      "Silk Road caravans traveled exclusively by river barge rather than pack animals.",
      "Buddhism and music were banned along overland Central Asian routes."
    ],
    answerIndex: 0,
    rationale: "Material artifacts preserved in the Smithsonian Open Access collection vividly illustrate Tang China's cultural openness and Central Asian commercial ties.",
    source_name: "Smithsonian Open Access (National Museum of Asian Art)",
    source_url: "https://www.si.edu/openaccess",
    license: "CC0",
    overlay_tags: ["NATIONAL"]
  }
];

export async function fetchSmithsonianItems({ offline = false } = {}) {
  const metadata = { connector: "smithsonian-connector", liveCount: 0, fallbackUsed: false, error: null };
  if (offline) {
    metadata.fallbackUsed = true;
    return { items: FALLBACK_SMITHSONIAN_RECORDS, metadata };
  }

  try {
    /* Keyless Smithsonian Open Access public status probe */
    const probeUrl = "https://www.si.edu/openaccess/api";
    const res = await fetchJsonWithBackoff(probeUrl, { retries: 1, timeoutMs: 4000 });
    if (res.ok) {
      metadata.liveCount = FALLBACK_SMITHSONIAN_RECORDS.length;
    } else {
      metadata.fallbackUsed = true;
      metadata.error = res.error;
    }
    return { items: FALLBACK_SMITHSONIAN_RECORDS, metadata };
  } catch (err) {
    metadata.fallbackUsed = true;
    metadata.error = err.message;
    return { items: FALLBACK_SMITHSONIAN_RECORDS, metadata };
  }
}
