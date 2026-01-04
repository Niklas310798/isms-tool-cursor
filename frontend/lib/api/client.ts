const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

export const api = {
  async request<T>(
    endpoint: string,
    options: RequestInit = {},
    token?: string | null
  ): Promise<T> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const url = `${API_URL}${endpoint}`;
    console.log(`[API] ${options.method || 'GET'} ${url}`, { hasToken: !!token });

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        credentials: 'include',
      });

      console.log(`[API] Response status: ${response.status} for ${url}`);

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = `API Error: ${response.status} ${response.statusText}`;
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.message || errorMessage;
        } catch {
          errorMessage = errorText || errorMessage;
        }
        console.error(`[API] Error for ${url}:`, errorMessage);
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log(`[API] Success for ${url}:`, data);
      return data;
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('fetch')) {
        console.error(`[API] Network error for ${url}:`, error);
        throw new Error(`Netzwerkfehler: Backend nicht erreichbar (${API_URL}). Bitte prüfen Sie, ob das Backend läuft.`);
      }
      throw error;
    }
  },
};

// Export specific API modules
export { assetsApi } from './assets';
export { bsiApi } from './bsi';
export { protectionNeedsApi } from './protection-needs';
export { measuresApi } from './measures';
export { verbundApi } from './verbund';
