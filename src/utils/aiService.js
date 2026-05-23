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

      const parsed =
        JSON.parse(cleaned);

      /**
       * SAFETY SCORE FIX
       */
      parsed.score = Math.max(
        0,
        Math.min(
          100,
          parsed.score || 75
        )
      );

      return parsed;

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

Analyze the provided ${language} source code deeply.

IMPORTANT SCORING RULES:

- 90-100 = Excellent production-grade clean code
- 75-89 = Good code with small improvements needed
- 50-74 = Average code with noticeable issues
- 25-49 = Poor quality code
- 0-24 = Very bad or broken code

The score MUST depend on:
- Bugs
- Performance
- Readability
- Maintainability
- Security
- Complexity
- Best practices
- Code structure

If code is simple and correct, NEVER give extremely low scores.

Return ONLY valid JSON.

Required JSON structure:

{
  "score": 85,

  "metrics": {
    "cyclomaticComplexity": 5,
    "maintainabilityIndex": 82,
    "cognitiveComplexity": 4,
    "estimatedBugs": 1
  },

  "counts": {
    "critical": 0,
    "warning": 1,
    "info": 2,
    "total": 3
  },

  "suggestions": [
    {
      "line": 1,
      "category": "performance",
      "severity": "info",
      "title": "Example Issue",
      "description": "Detailed explanation",
      "originalCode": "old code",
      "optimizedCode": "new code",
      "fixDescription": "Optimization explanation"
    }
  ],

  "explanation": {
    "beginner": "Simple beginner explanation",

    "technical": "Technical explanation",

    "stepByStep": [
      "Step 1",
      "Step 2"
    ],

    "timeComplexity": "O(N)",

    "spaceComplexity": "O(1)",

    "useCases": "Real world usage",

    "dependencies": [
      {
        "from": "main",
        "to": "helper"
      }
    ]
  }
}
`;
}