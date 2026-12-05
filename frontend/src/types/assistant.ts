export interface ChatRequest {
  message: string;
}

export interface ChatResponse {
  response: string;
}

export interface BriefingResponse {
  briefing: string;
  cached: boolean;
}

export interface SuggestionsResponse {
  suggestions: string;
}

export type ChatMessageRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatMessageRole;
  content: string;
  createdAt: Date;
}
