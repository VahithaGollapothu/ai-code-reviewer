import { analyzeCodeLocally } from './mockReviewEngine';
import Groq from "groq-sdk";

/**
 * MAIN AI SERVICE ENTRYPOINT
 */
export async function analyzeCode(code, language) {

  console.log("Starting AI Analysis...");

  const openAiKey = import.meta.env.VITE_OPENAI_API_KEY;

  const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;

  const groqKey = import.meta.env.VITE_GROQ_API_KEY;

  const activeProvider = import.meta.env.VITE_AI_PROVIDER || 'groq';

  console.log("Current Provider:", activeProvider);

  /**
   * OPENAI
   */
  if (activeProvider === 'openai' && openAiKey) {

    try {

      return await analyzeWithOpenAI(
        code,
        language,
        openAiKey
      );

    } catch (error) {

      console.error(
        "OpenAI Review Error:",
        error
      );

      return {
        ...analyzeCodeLocally(code, language),

        error:
          `OpenAI Error: ${error.message}. Loaded local review instead.`
      };
    }
  }

  /**
   * GEMINI
   */
  if (activeProvider === 'gemini' && geminiKey) {

    try {

      return await analyzeWithGemini(
        code,
        language,
        geminiKey
      );

    } catch (error) {

      console.error(
        "Gemini Review Error:",
        error
      );

      return {
        ...analyzeCodeLocally(code, language),

        error:
          `Gemini Error: ${error.message}. Loaded local review instead.`
      };
    }
  }

  /**
   * GROQ
   */
  if (activeProvider === 'groq') {

    const activeKey =
      groqKey || import.meta.env.VITE_GROQ_API_KEY;

    try {

      if (!activeKey) {

        throw new Error(
          "Groq API Key is missing."
        );
      }

      return await analyzeWithGroq(
        code,
        language,
        activeKey
      );

    } catch (error) {

      console.error(
        "Groq Review Error:",
        error
      );

      return {
        ...analyzeCodeLocally(code, language),

        error:
          `Groq Error: ${error.message}. Loaded local review instead.`
      };
    }
  }

  /**
   * FALLBACK
   */
  await new Promise(resolve =>
    setTimeout(resolve, 1000)
  );

  return analyzeCodeLocally(code, language);
}

/**
 * OPENAI
 */
async function analyzeWithOpenAI(
  code,
  language,
  apiKey
) {

  const systemPrompt =
    getSystemPrompt(language);

  const response = await fetch(
    'https://api.openai.com/v1/chat/completions',
    {

      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },

      body: JSON.stringify({

        model: 'gpt-4o-mini',

        response_format: {
          type: "json_object"
        },

        messages: [

          {
            role: 'system',
            content: systemPrompt
          },

          {
            role: 'user',
            content:
              `Analyze this ${language} code:\n\n${code}`
          }
        ],

        temperature: 0.2
      })
    }
  );

  if (!response.ok) {

    const errorData =
      await response.json();

    throw new Error(
      errorData.error?.message ||
      `HTTP ${response.status}`
    );
  }

  const data =
    await response.json();

  return JSON.parse(
    data.choices[0].message.content
  );
}

/**
 * GEMINI
 */
async function analyzeWithGemini(
  code,
  language,
  apiKey
) {

  const systemPrompt =
    getSystemPrompt(language);

  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

  const response = await fetch(url, {

    method: 'POST',

    headers: {
      'Content-Type': 'application/json',
    },

    body: JSON.stringify({

      contents: [{
        parts: [{
          text:
            `${systemPrompt}\n\nAnalyze this ${language} code:\n\n${code}`
        }]
      }],

      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.2
      }
    })
  });

  if (!response.ok) {

    const text =
      await response.text();

    throw new Error(text);
  }

  const data =
    await response.json();

  const content =
    data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!content) {
    throw new Error(
      "Gemini returned empty response"
    );
  }

  return JSON.parse(content);
}

/**
 * GROQ
 */
/**
 * GROQ
 */
async function analyzeWithGroq(
  code,
  language,
  apiKey
) {

  console.log("Using Groq AI");

  const systemPrompt =
    getSystemPrompt(language);

  const groqClient = new Groq({

    apiKey: apiKey,

    dangerouslyAllowBrowser: true,
  });

  try {

    const completion =
      await groqClient.chat.completions.create({

        model: "llama-3.1-8b-instant",

        messages: [

          {
            role: "system",

            content:
              systemPrompt +
              "\nReturn ONLY valid JSON."
          },

          {
            role: "user",

            content:
              `Analyze this ${language} code:\n\n${code}`
          }
        ],

        temperature: 0.2,
      });

    const content =
      completion?.choices?.[0]?.message?.content;

    if (!content) {

      throw new Error(
        "Groq returned empty response"
      );
    }

    /**
     * CLEAN RESPONSE
     */
    const cleaned =
      content
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

    console.log(
      "Groq Raw Response:",
      cleaned
    );

    try {

      const parsed = JSON.parse(cleaned);

      if (typeof parsed.score !== "number") {
        parsed.score = 60;
      }

      return parsed;
      /**
       * SAFETY SCORE FIX
       */

    } catch (jsonError) {

      console.error(
        "Invalid JSON from Groq:",
        cleaned
      );

      throw new Error(
        "Groq returned invalid JSON"
      );
    }

  } catch (error) {

    console.error(
      "Groq Internal Error:",
      error
    );

    throw error;
  }
}

/**
 * SYSTEM PROMPT
 */
function getSystemPrompt(language) {

  return `
You are an elite AI Code Reviewer.

Analyze the provided ${language} code realistically.

IMPORTANT:

You MUST give HONEST scores.

SCORING GUIDE:

90-100:
- Production-ready
- Excellent structure
- No major issues
- Optimized
- Secure
- Clean architecture

75-89:
- Good code
- Minor improvements needed
- Some small optimization or readability issues

50-74:
- Average code
- Multiple warnings
- Medium complexity
- Repeated logic
- Weak structure

25-49:
- Poor code quality
- Bugs
- Bad practices
- Performance issues
- Unsafe patterns

0-24:
- Broken or extremely poor code
- Severe bugs
- Security risks
- Infinite loops
- Invalid syntax

VERY IMPORTANT:

- Do NOT always give high scores.
- Small beginner programs should usually score between 55-80.
- Only excellent professional code should score above 90.
- Deduct score for:
  - poor naming
  - repeated code
  - missing validation
  - nested loops
  - unused variables
  - bad formatting
  - high complexity
  - security risks
  - memory inefficiency

Return ONLY valid JSON.

Required JSON structure:

{
  "score": 0,
  "metrics": {
    "cyclomaticComplexity": 0,
    "maintainabilityIndex": 0,
    "cognitiveComplexity": 0,
    "estimatedBugs": 0
  },
  "counts": {
    "critical": 0,
    "warning": 0,
    "info": 0,
    "total": 0
  },
  "suggestions": [
    {
      "line": 1,
      "category": "performance",
      "severity": "warning",
      "title": "",
      "description": "",
      "originalCode": "",
      "optimizedCode": "",
      "fixDescription": ""
    }
  ],
  "explanation": {
    "beginner": "",
    "technical": "",
    "stepByStep": [],
    "timeComplexity": "",
    "spaceComplexity": "",
    "useCases": "",
    "dependencies": []
  }
}
`;
}