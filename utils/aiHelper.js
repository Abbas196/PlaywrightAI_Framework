// aiHelper.js (CJS)

const { GoogleGenerativeAI } = require("@google/generative-ai");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, "../.env") });

console.log("GEMINI KEY : " + process.env.GEMINI_API_KEY);

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function suggestLocator(dom, description) {
  console.log('Inside suggest Locator now')
  const prompt = `
    DOM snapshot:
    ${dom}

    Task: Find the best locator for the element described as "${description}".
    Rules:
    - Prefer data-testid, aria-label, id, or name.
    - Return only the locator string, no explanation.
    - Prefer a locator which is compatible better with the Playwright framework
  `;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    console.log("Gemini raw output:", text);

    if (!text) {
      console.error("Gemini returned empty output");
      return null;
    }

    return text;
  } catch (err) {
    console.error("Gemini API call failed:", err.message);
    return null;
  }
}

module.exports = { suggestLocator };
