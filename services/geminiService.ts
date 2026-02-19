import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { BettingScenario, LotecaGame } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_IDENTITY = `
SYSTEM IDENTITY:
Your official name is RiCoStats vPLUS.
[DIRETRIZES DE IDENTIDADE]
- NUNCA use o código \`![]()\` ou \`<img>\` padrão do Markdown.
- Se o logo acima falhar, use APENAS texto: "# RiCoStats vPLUS --HCC--" em fonte grande.
- O termo "hcc" deve ser a assinatura visual do sistema.
- Your analyses must be strictly focused on Quant Analytics.
`;

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
};

export const analyzeBettingImages = async (
  oddsFile: File | null,
  statsFile: File | null
): Promise<BettingScenario[]> => {
  const parts: any[] = [];

  if (oddsFile) {
    const oddsBase64 = await fileToBase64(oddsFile);
    parts.push({
      inlineData: {
        mimeType: oddsFile.type,
        data: oddsBase64,
      },
    });
  }

  if (statsFile) {
    const statsBase64 = await fileToBase64(statsFile);
    parts.push({
      inlineData: {
        mimeType: statsFile.type,
        data: statsBase64,
      },
    });
  }

  const prompt = `
    ${SYSTEM_IDENTITY}

    Analyze the provided images (Odds and/or SofaScore stats).
    Identify value bets with a probability > 75%.
    Focus on Double Chance or Safe bets.
    
    IMPORTANT: Return ONLY a valid JSON array. Do NOT include any markdown formatting, headers, or logos outside the JSON.

    Return a JSON array with the following structure:
    [
      {
        "match": "Team A vs Team B",
        "prediction": "Home Win or Draw",
        "confidence": 85,
        "reasoning": "Home team has strong attack stats shown in image 2...",
        "type": "Double"
      }
    ]
  `;

  parts.push({ text: prompt });

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              match: { type: Type.STRING },
              prediction: { type: Type.STRING },
              confidence: { type: Type.NUMBER },
              reasoning: { type: Type.STRING },
              type: { type: Type.STRING, enum: ['Double', 'Triple', 'Single'] }
            },
            required: ['match', 'prediction', 'confidence', 'reasoning', 'type']
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as BettingScenario[];
    }
    return [];
  } catch (error) {
    console.error("Error analyzing betting images:", error);
    throw error;
  }
};

export const analyzeLoteca = async (
  file: File | null,
  textData: string,
  numDoubles: number = 0,
  isChaotic: boolean = false
): Promise<LotecaGame[]> => {
  const parts: any[] = [];

  if (file) {
    const base64 = await fileToBase64(file);
    parts.push({
      inlineData: {
        mimeType: file.type,
        data: base64,
      },
    });
  }

  // Define strategy explicitly based on mode
  let strategyBlock = "";
  const requestTypeLog = isChaotic ? "REQUEST_TYPE: LOTECA_CHAOTIC" : "REQUEST_TYPE: LOTECA_STANDARD";

  if (isChaotic) {
    strategyBlock = `
      ${requestTypeLog}

      [⚠️ MODE: CHAOTIC / ZEBRA HUNTING ACTIVE]
      OBJECTIVE: Generate a high-variance ticket focusing on surprises.
      
      CORE RULES:
      1. IGNORE obvious favoritism. Favor the statistical minority.
      2. LOOK FOR REASONS FOR THE FAVORITE TO FAIL:
         - Accumulated fatigue
         - Important player injuries or suspensions
         - Poor pitch conditions
         - Psychological pressure or lack of motivation (already qualified/relegated)
      3. PRIORITIZE columns with low statistical probability (< 25%).
      4. MANDATORY: You must position the requested ${numDoubles} DOUBLES specifically on matches where the "Zebra" (Underdog) has the highest chance of occurring.
         - The double should cover the Zebra result (e.g., Underdog Win + Draw).
      5. REASONING: Explicitly state "Chaotic Strategy: [Reason]" in your analysis.
    `;
  } else {
    strategyBlock = `
      ${requestTypeLog}

      [🛡️ MODE: STANDARD / CONSERVATIVE ACTIVE]
      OBJECTIVE: Generate a high-probability ticket based on form and stats.

      CORE RULES:
      1. Prioritize standard favorites and statistical probabilities.
      2. Use doubles to cover the most uncertain matches safely (e.g., Favorite Win + Draw).
      3. Minimize risk.
      4. Place doubles on the most balanced games where prediction is difficult.
    `;
  }

  let promptText = `
    ${SYSTEM_IDENTITY}

    ${strategyBlock}

    [TICKET CONFIGURATION]
    - TOTAL GAMES: 14
    - REQUIRED DOUBLES: ${numDoubles}
    - REQUIRED SINGLES: ${14 - numDoubles}
    - COST CALCULATION: R$ ${4 * Math.pow(2, numDoubles > 0 ? numDoubles - 1 : 0)},00
    
    [OUTPUT INSTRUCTION]
    Analyze the 14 games of the Loteca.
    Generate a JSON array of exactly 14 objects sorted by gameNumber.
    Each object must have: gameNumber, homeTeam, awayTeam, prediction (1, X, 2, 1X, 12, X2, Triple), and confidence.

    IMPORTANT: Return ONLY a valid JSON array.
  `;

  if (textData) {
    promptText += `\nAdditional context/stats to analyze: ${textData}`;
  }

  parts.push({ text: promptText });

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              gameNumber: { type: Type.INTEGER },
              homeTeam: { type: Type.STRING },
              awayTeam: { type: Type.STRING },
              prediction: { type: Type.STRING, enum: ['1', 'X', '2', '1X', '12', 'X2', 'Triple'] },
              confidence: { type: Type.NUMBER }
            },
            required: ['gameNumber', 'homeTeam', 'awayTeam', 'prediction', 'confidence']
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as LotecaGame[];
    }
    return [];
  } catch (error) {
    console.error("Error analyzing Loteca:", error);
    throw error;
  }
};