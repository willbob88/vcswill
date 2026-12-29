/**
 * pipeline/connectors/http-client.js
 * Polite, resilient HTTP client for keyless public-domain & OER APIs.
 * Enforces:
 *  - Descriptive educational User-Agent header
 *  - Exponential backoff with jitter (max 3 attempts)
 *  - Per-request timeout (never stalls CI/CD)
 *  - Never throws unhandled rejections out of isolated connectors
 */

const USER_AGENT = "vcswill-oer-pipeline/2.0 (https://vcswill.com; Grades 6-12 Social Studies OER Platform)";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchJsonWithBackoff(url, { retries = 2, timeoutMs = 6000, headers = {} } = {}) {
  let lastError = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        method: "GET",
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "application/json",
          ...headers
        },
        signal: controller.signal
      });
      clearTimeout(timer);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} ${res.statusText}`);
      }
      const data = await res.json();
      return { ok: true, data, attempt };
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      if (attempt < retries) {
        const delayMs = Math.min(4000, 400 * Math.pow(2, attempt) + Math.floor(Math.random() * 150));
        await sleep(delayMs);
      }
    }
  }
  return { ok: false, error: lastError?.message || "Network unavailable", data: null };
}
