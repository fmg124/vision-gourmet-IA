
export interface FoodAnalysis {
  dishName: string;
  ingredients: string[];
  recipe: string[];
  benefits: string[];
  calories: string;
}

export interface GroundingChunk {
  maps?: {
    uri: string;
    title: string;
    placeAnswerSources?: {
        reviewSnippets: {
            uri: string;
            text: string;
        }[];
    }[];
  };
}

export interface RestaurantData {
  summary: string;
  locations: GroundingChunk[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export type AppTab = 'analyzer' | 'chatbot';
