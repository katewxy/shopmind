export type Role = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  timestamp: string;
}

export interface ChatAction {
  type: 'navigate' | 'generate_listings' | 'open_inbox';
  label: string;
  path?: string;
}

export interface ChatResponse {
  message: string;
  action?: ChatAction;
}
