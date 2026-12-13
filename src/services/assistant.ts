
const API_URL = process.env.EXPO_PUBLIC_API_URL;

export interface ChatRequest {
  message: string;
}

export interface ChatResponse {
  reply: string;
  model: string;
  actions: string[];
}

export interface ChatHistoryMessage {
  id: number;
  role: string;
  content: string | null;
  context_metadata: Record<string, unknown>;
  created_at: string;
}

export interface ChatHistoryCursor {
  before_created_at: string;
  before_id: number;
}

export interface ChatHistoryResponse {
  messages: ChatHistoryMessage[];
  has_more: boolean;
  next_cursor: ChatHistoryCursor | null;
}

export async function sendChatMessage(
  token: string,
  payload: ChatRequest
): Promise<ChatResponse> {
  const response = await fetch(`${API_URL}/chat/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof data.detail === 'string'
        ? data.detail
        : 'Failed to send message'
    );
  }

  return data as ChatResponse;
}

export async function getChatHistory(
  token: string,
  cursor?: ChatHistoryCursor | null,
  limit: number = 20
): Promise<ChatHistoryResponse> {
  const params = new URLSearchParams({
    limit: String(limit),
  });

    if (cursor !== undefined && cursor !== null) {
        if (!cursor.before_created_at || !Number.isInteger(cursor.before_id)) {
        throw new Error(
            `Invalid chat cursor: ${JSON.stringify(cursor)}`
        );
        }

        params.append('before_created_at', cursor.before_created_at);
        params.append('before_id', String(cursor.before_id));
    }

  const response = await fetch(
    `${API_URL}/chat/history?${params.toString()}`,
    {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof data.detail === 'string'
        ? data.detail
        : 'Failed to load chat history'
    );
  }

  return data as ChatHistoryResponse;
}
