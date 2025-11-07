
import { GoogleGenAI, Type, Chat } from '@google/genai';
import type { FoodAnalysis, RestaurantData, GroundingChunk, ChatMessage } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
let chatInstance: Chat | null = null;

const fileToGenerativePart = (base64Data: string, mimeType: string) => {
  return {
    inlineData: {
      data: base64Data,
      mimeType,
    },
  };
};

export const analyzeFoodImage = async (base64ImageData: string): Promise<FoodAnalysis> => {
  const imagePart = fileToGenerativePart(base64ImageData, 'image/jpeg');
  const textPart = {
    text: `Analiza la comida en esta imagen. Identifica el plato y proporciona los siguientes detalles en formato JSON. El 'dishName' debe ser el nombre común de la comida. 'recipe' y 'benefits' deben ser arreglos de strings, donde cada string es un paso o un punto.`,
  };

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: { parts: [textPart, imagePart] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          dishName: { type: Type.STRING, description: "Nombre del plato." },
          ingredients: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Lista de ingredientes." },
          recipe: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Instrucciones de la receta paso a paso." },
          benefits: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Beneficios para la salud del plato." },
          calories: { type: Type.STRING, description: "Valor calórico estimado (ej. 'Aprox. 500-600 kcal por porción')." },
        },
        required: ["dishName", "ingredients", "recipe", "benefits", "calories"],
      },
    }
  });

  const jsonString = response.text.trim();
  return JSON.parse(jsonString) as FoodAnalysis;
};

export const findRestaurants = async (dishName: string, location: { latitude: number; longitude: number }): Promise<RestaurantData> => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `Encuentra buenos restaurantes cerca de mí que sirvan ${dishName}. Proporciona un breve resumen de las opciones.`,
    config: {
      tools: [{googleMaps: {}}],
      toolConfig: {
        retrievalConfig: {
          latLng: {
            latitude: location.latitude,
            longitude: location.longitude,
          }
        }
      }
    },
  });

  const locations = (response.candidates?.[0]?.groundingMetadata?.groundingChunks || []) as GroundingChunk[];
  
  return {
    summary: response.text,
    locations: locations.filter(chunk => chunk.maps),
  };
};

const initializeChat = () => {
  if (!chatInstance) {
    chatInstance = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: 'Eres un asistente culinario amigable y experto. Responde preguntas sobre comida, recetas y técnicas de cocina.',
      },
    });
  }
};


export const streamChatResponse = async function* (history: ChatMessage[], newMessage: string) {
    initializeChat();

    // The Gemini Chat API doesn't directly take history in each call in the same way.
    // The `chatInstance` maintains its own history. We need to ensure it's in sync if we want to "reset" it.
    // For this app, we'll just continue the conversation.
    
    if (chatInstance) {
        const result = await chatInstance.sendMessageStream({ message: newMessage });
        for await (const chunk of result) {
            yield chunk.text;
        }
    }
};
