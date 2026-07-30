import { API_BASE_URL, API_ENDPOINTS } from '../core/constants';

class ApiClient {
  constructor(baseUrl = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  async _request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const config = {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    };
    const response = await fetch(url, config);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || `Erro HTTP ${response.status}`);
    }
    return data;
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
