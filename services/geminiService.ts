import { GoogleGenAI, Type } from "@google/genai";
import { QuizQuestion, ExtractionResult, PDFMetadata } from "../types";

const API_KEY = process.env.API_KEY || '';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: API_KEY });

const MODEL_NAME = 'gemini-3-flash-preview';

/**
 * Chat with the PDF context.
 */
export const chatWithPDF = async (
  pdfBase64: string,
  history: { role: 'user' | 'model'; content: string }[],
  message: string
): Promise<string> => {
  try {
    const parts: any[] = [
      {
        inlineData: {
          mimeType: 'application/pdf',
          data: pdfBase64
        }
      }
    ];
    
    // Constructing the prompt with history
    let contextPrompt = "You are a helpful PDF assistant. Use the provided document to answer the user's questions.\n\nConversation History:\n";
    history.forEach(msg => {
      contextPrompt += `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}\n`;
    });
    contextPrompt += `\nUser: ${message}\nAssistant:`;

    parts.push({ text: contextPrompt });

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: parts
      }
    });

    return response.text || "I couldn't generate a response.";
  } catch (error) {
    console.error("Error chatting with PDF:", error);
    throw new Error("Failed to communicate with the AI model.");
  }
};

/**
 * Generate a summary of the PDF.
 */
export const summarizePDF = async (pdfBase64: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'application/pdf',
              data: pdfBase64
            }
          },
          { text: "Provide a 3-sentence executive summary of this document. Then, provide a detailed breakdown using markdown formatting with headers and bullet points." }
        ]
      }
    });
    return response.text || "Could not summarize the document.";
  } catch (error) {
    console.error("Error summarizing PDF:", error);
    throw new Error("Failed to generate summary.");
  }
};

/**
 * Generate a quiz based on the PDF.
 */
export const generateQuiz = async (pdfBase64: string): Promise<QuizQuestion[]> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'application/pdf',
              data: pdfBase64
            }
          },
          { text: "Generate 5 multiple choice questions based on this document to test a student's understanding." }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "List of 4 possible answers"
              },
              correctAnswer: { type: Type.STRING, description: "The exact text of the correct option" }
            },
            required: ["question", "options", "correctAnswer"]
          }
        }
      }
    });
    
    const text = response.text || "[]";
    return JSON.parse(text) as QuizQuestion[];
  } catch (error) {
    console.error("Error generating quiz:", error);
    throw new Error("Failed to generate quiz.");
  }
};

/**
 * Extract key entities/data from the PDF.
 */
export const extractData = async (pdfBase64: string, query: string): Promise<ExtractionResult[]> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'application/pdf',
              data: pdfBase64
            }
          },
          { text: `Extract the following specific information from the document: ${query || "Key entities such as dates, names, email addresses, and monetary amounts"}.` }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              key: { type: Type.STRING, description: "Label of the extracted data point" },
              value: { type: Type.STRING, description: "The extracted value" }
            },
            required: ["key", "value"]
          }
        }
      }
    });

    const text = response.text || "[]";
    return JSON.parse(text) as ExtractionResult[];
  } catch (error) {
    console.error("Error extracting data:", error);
    throw new Error("Failed to extract data.");
  }
};

/**
 * Analyze PDF to suggest metadata tags and title.
 */
export const analyzeMetadata = async (pdfBase64: string): Promise<PDFMetadata> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'application/pdf',
              data: pdfBase64
            }
          },
          { text: "Analyze this document and generate metadata. Include a concise title, a 1-sentence subject description, and exactly 5 key topic tags." }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING },
                subject: { type: Type.STRING },
                keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                author: { type: Type.STRING, description: "Inferred author if visible, otherwise null" }
            },
            required: ["title", "subject", "keywords"]
        }
      }
    });

    const text = response.text;
    if (!text) return {};
    return JSON.parse(text) as PDFMetadata;
  } catch (error) {
    console.error("Error analyzing metadata:", error);
    throw new Error("Failed to analyze metadata.");
  }
};