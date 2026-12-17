export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  originalContent?: string; // For assistant: the raw content before sanitization
  sanitizationResult?: SanitizationResult;
  timestamp: number;
}

export interface SanitizationResult {
  blocked: boolean;
  reason?: string;
  piiDetected?: string[];
  injectionDetected?: boolean;
  originalText?: string;
  sanitizedText?: string;
}

export interface ChatRequest {
  messages: { role: 'user' | 'assistant', content: string }[];
  useModelArmor: boolean;
  config?: {
    projectId?: string;
    location?: string;
    templateId?: string;
  };
}
