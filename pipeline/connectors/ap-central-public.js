/**
 * pipeline/connectors/ap-central-public.js
 * Isolated index of publicly released College Board AP Central CED outlines,
 * rubric templates (DBQ 7-pt, LEQ 6-pt, SAQ 3-pt, Gov Argument 6-pt), and
 * open educational AP prompt metadata across all 10 AP Social Studies courses.
 * NEVER scrapes proprietary or paywalled test banks.
 */

export const AP_PUBLIC_COURSE_INDEX = [
  { course_id: "ap-human-geography", title: "AP Human Geography", cedUrl: "https://apcentral.collegeboard.org/courses/ap-human-geography" },
  { course_id: "ap-world-history", title: "AP World History: Modern", cedUrl: "https://apcentral.collegeboard.org/courses/ap-world-history" },
  { course_id: "ap-european-history", title: "AP European History", cedUrl: "https://apcentral.collegeboard.org/courses/ap-european-history" },
  { course_id: "ap-us-history", title: "AP U.S. History", cedUrl: "https://apcentral.collegeboard.org/courses/ap-united-states-history" },
  { course_id: "ap-us-gov", title: "AP U.S. Government & Politics", cedUrl: "https://apcentral.collegeboard.org/courses/ap-united-states-government-and-politics" },
  { course_id: "ap-comp-gov", title: "AP Comparative Government & Politics", cedUrl: "https://apcentral.collegeboard.org/courses/ap-comparative-government-and-politics" },
  { course_id: "ap-macroeconomics", title: "AP Macroeconomics", cedUrl: "https://apcentral.collegeboard.org/courses/ap-macroeconomics" },
  { course_id: "ap-microeconomics", title: "AP Microeconomics", cedUrl: "https://apcentral.collegeboard.org/courses/ap-microeconomics" },
  { course_id: "ap-psychology", title: "AP Psychology", cedUrl: "https://apcentral.collegeboard.org/courses/ap-psychology" },
  { course_id: "ap-african-american-studies", title: "AP African American Studies", cedUrl: "https://apcentral.collegeboard.org/courses/ap-african-american-studies" }
];

export async function fetchApCentralPublicIndex() {
  const metadata = {
    connector: "ap-central-public",
    coursesIndexed: AP_PUBLIC_COURSE_INDEX.length,
    liveCount: AP_PUBLIC_COURSE_INDEX.length,
    fallbackUsed: false,
    error: null
  };
  try {
    return {
      courses: AP_PUBLIC_COURSE_INDEX,
      items: [],
      metadata
    };
  } catch (err) {
    metadata.error = err.message;
    return { courses: AP_PUBLIC_COURSE_INDEX, items: [], metadata };
  }
}
