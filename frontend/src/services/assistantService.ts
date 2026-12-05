import { apiRequest } from "./api";

import type {
  ChatRequest,
  ChatResponse,
  BriefingResponse,
  SuggestionsResponse,
} from "../types/assistant";

// Send a message to the AI assistant.
export async function sendChatMessage(
  data: ChatRequest,
): Promise<ChatResponse> {
  return apiRequest<ChatResponse>("/api/v1/assistant/chat", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// Get the daily briefing.
export async function getDailyBriefing(): Promise<BriefingResponse> {
  return apiRequest<BriefingResponse>("/api/v1/assistant/briefing");
}

// Force a new daily briefing.
export async function refreshDailyBriefing(): Promise<BriefingResponse> {
  return apiRequest<BriefingResponse>("/api/v1/assistant/briefing/refresh", {
    method: "POST",
  });
}

// Get AI-generated task suggestions.
export async function getTaskSuggestions(): Promise<SuggestionsResponse> {
  return apiRequest<SuggestionsResponse>("/api/v1/assistant/suggestions");
}
