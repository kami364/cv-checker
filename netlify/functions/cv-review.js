const MAX_TEXT_LENGTH = 30000;
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

function respond(statusCode, body) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    },
    body: JSON.stringify(body)
  };
}

exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return respond(405, { error: "Method not allowed." });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return respond(500, { error: "The server is missing its OpenRouter API key configuration." });
  }

  let input;
  try {
    const rawBody = event.isBase64Encoded
      ? Buffer.from(event.body || "", "base64").toString("utf8")
      : event.body || "";
    input = JSON.parse(rawBody);
  } catch {
    return respond(400, { error: "Request body must be valid JSON." });
  }

  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return respond(400, { error: "Request body must be a JSON object." });
  }

  const cv = typeof input.cv === "string" ? input.cv.trim() : "";
  const job = typeof input.job === "string" ? input.job.trim() : "";
  if (!cv || !job) {
    return respond(400, { error: "Both CV text and job description are required." });
  }
  if (cv.length > MAX_TEXT_LENGTH || job.length > MAX_TEXT_LENGTH) {
    return respond(413, { error: "CV and job description must each be 30,000 characters or fewer." });
  }

  let upstream;
  try {
    upstream = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "openrouter/free",
        messages: [
          {
            role: "system",
            content: "You are a careful CV reviewer. Compare the candidate's CV with the supplied job description. Return a concise, useful report with these headings: MATCH ESTIMATE (0-100%, explicitly call it an approximate text-based estimate), WHAT ALREADY FITS, IMPORTANT GAPS, CV IMPROVEMENTS (specific and truthful; never invent experience), and NEXT EDITS (up to 3 prioritized actions). Base every observation on the provided text. Do not reproduce personal contact details."
          },
          {
            role: "user",
            content: `Review this CV against the job description.\n\nCV:\n${cv}\n\nJOB DESCRIPTION:\n${job}`
          }
        ],
        temperature: 0.3
      })
    });
  } catch {
    return respond(502, { error: "Could not connect to OpenRouter. Please try again." });
  }

  let result;
  try {
    result = await upstream.json();
  } catch {
    return respond(502, { error: "OpenRouter returned an unreadable response. Please try again." });
  }

  if (!upstream.ok) {
    const message = result && result.error && result.error.message;
    return respond(502, { error: message || `OpenRouter returned an error (${upstream.status}).` });
  }

  const content = result
    && result.choices
    && result.choices[0]
    && result.choices[0].message
    && result.choices[0].message.content;
  if (typeof content !== "string" || !content.trim()) {
    return respond(502, { error: "The selected free model returned an empty review. Please try again." });
  }

  return respond(200, { content: content.trim() });
};
