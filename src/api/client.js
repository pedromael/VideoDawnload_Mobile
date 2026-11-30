import { API_BASE_URL, API_ENDPOINTS } from '../core/constants';
import { Platform } from 'react-native';

export class ApiClient {
  constructor(baseUrl) {
    const configuredUrl = baseUrl || process.env.EXPO_PUBLIC_API_BASE_URL;
    const defaultUrl =
      Platform.OS === 'android' ? 'http://10.0.2.2:5000' : API_BASE_URL;
    this.baseUrl = (configuredUrl || defaultUrl).replace(/\/+$/, '').replace(/\/api$/i, '');
  }

  async _request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 35000);
    const config = {
      headers: { 'Content-Type': 'application/json' },
      ...options,
      signal: controller.signal,
    };
    try {
      const response = await fetch(url, config);
      const body = await response.text();
      let data;
      try {
        data = body ? JSON.parse(body) : {};
      } catch {
        throw new Error(
          response.ok
            ? 'A API devolveu uma resposta inválida.'
            : `Erro HTTP ${response.status}`
        );
      }
      if (!response.ok) {
        throw new Error(data.error || `Erro HTTP ${response.status}`);
      }
      return data;
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('A ligação à API excedeu o tempo limite.');
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }

  async health() {
    return this._request(API_ENDPOINTS.HEALTH);
  }

  async getInfo(url) {
    return this._request(API_ENDPOINTS.INFO, {
      method: 'POST',
      body: JSON.stringify({ url }),
    });
  }

  async getDownload(url, formatId) {
    return this._request(API_ENDPOINTS.DOWNLOAD, {
      method: 'POST',
      body: JSON.stringify({ url, format_id: formatId }),
    });
  }
}

export const apiClient = new ApiClient();
