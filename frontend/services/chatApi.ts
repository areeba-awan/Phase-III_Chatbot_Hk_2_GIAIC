import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: Date;
}

export interface ChatResponse {
  success: boolean;
  message: string;
  data: {
    response: string;
    conversation_id: string;
    task_action: 'created' | 'listed' | 'completed' | 'deleted' | 'updated' | 'none';
    task?: {
      id: number;
      title: string;
      description?: string;
      completed: boolean;
    };
    tasks?: Array<{
      id: number;
      title: string;
      completed: boolean;
    }>;
  };
}

/**
 * Send message to AI chatbot
 */
export const sendMessage = async (
  message: string,
  conversationId?: string
): Promise<ChatResponse> => {
  const token = localStorage.getItem('auth-token');
  
  const response = await axios.post(
    `${API_URL}/api/chat`,
    {
      message,
      conversation_id: conversationId
    },
    {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    }
  );
  
  return response.data;
};
