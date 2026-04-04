const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:14000/api/v1';

type QueryValue = string | number | boolean | null | undefined;
type QueryParams = Record<string, QueryValue>;

type RequestConfig = {
    params?: QueryParams;
    timeout?: number;
    headers?: Record<string, string>;
};

class ApiError extends Error {
    status: number;
    data: unknown;

    constructor(message: string, status: number, data: unknown) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.data = data;
    }
}

class ApiClient {
    private async request<T>(
        method: string,
        url: string,
        body?: unknown,
        config: RequestConfig = {},
        allowRefresh = true,
    ): Promise<T> {
        const requestUrl = this.buildUrl(url, config.params);
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            ...(config.headers || {}),
        };

        const token = localStorage.getItem('accessToken');
        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        const controller = new AbortController();
        const timeoutMs = method === 'POST' && url.includes('/analysis/') ? 300000 : config.timeout ?? 30000;
        const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

        try {
            const response = await fetch(requestUrl, {
                method,
                headers,
                body: body === undefined ? undefined : JSON.stringify(body),
                signal: controller.signal,
            });

            if (response.status === 401 && allowRefresh && !url.includes('/auth/')) {
                const retried = await this.tryRefreshToken();
                if (retried) {
                    return this.request<T>(method, url, body, config, false);
                }
            }

            const data = await this.parseResponse(response);
            if (!response.ok) {
                throw new ApiError(this.getErrorMessage(data, response.status), response.status, data);
            }

            return data as T;
        } catch (error) {
            if (error instanceof ApiError) {
                throw error;
            }

            if (error instanceof DOMException && error.name === 'AbortError') {
                throw new Error(`Request timed out after ${timeoutMs}ms`);
            }

            if (error instanceof Error) {
                throw error;
            }

            throw new Error('Network request failed');
        } finally {
            window.clearTimeout(timeoutId);
        }
    }

    private buildUrl(url: string, params?: QueryParams): string {
        let target: URL;
        if (url.startsWith('http')) {
            target = new URL(url);
        } else {
            const normalizedBase = API_BASE_URL.endsWith('/') ? API_BASE_URL.slice(0, -1) : API_BASE_URL;
            const normalizedPath = url.startsWith('/') ? url : `/${url}`;
            target = new URL(`${normalizedBase}${normalizedPath}`);
        }

        if (params) {
            Object.entries(params).forEach(([key, value]) => {
                if (value !== undefined && value !== null && value !== '') {
                    target.searchParams.set(key, String(value));
                }
            });
        }

        return target.toString();
    }

    private async parseResponse(response: Response): Promise<unknown> {
        if (response.status === 204) {
            return undefined;
        }

        const contentType = response.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
            return response.json();
        }

        const text = await response.text();
        return text ? text : undefined;
    }

    private getErrorMessage(data: unknown, status: number): string {
        if (typeof data === 'object' && data !== null && 'message' in data) {
            const message = data.message;
            if (Array.isArray(message)) {
                return message.join(', ');
            }
            if (typeof message === 'string') {
                return message;
            }
        }

        return `Request failed with status ${status}`;
    }

    private async tryRefreshToken(): Promise<boolean> {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
            this.clearAuthAndRedirect();
            return false;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ refreshToken }),
            });

            const data = await this.parseResponse(response);
            if (!response.ok || typeof data !== 'object' || data === null || !('tokens' in data)) {
                this.clearAuthAndRedirect();
                return false;
            }

            const tokens = data.tokens as { accessToken: string; refreshToken?: string };
            localStorage.setItem('accessToken', tokens.accessToken);
            if (tokens.refreshToken) {
                localStorage.setItem('refreshToken', tokens.refreshToken);
            }

            return true;
        } catch {
            this.clearAuthAndRedirect();
            return false;
        }
    }

    private clearAuthAndRedirect() {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
    }

    async get<T>(url: string, config: RequestConfig = {}) {
        return this.request<T>('GET', url, undefined, config);
    }

    async post<T>(url: string, data?: unknown, config: RequestConfig = {}) {
        return this.request<T>('POST', url, data, config);
    }

    async put<T>(url: string, data?: unknown, config: RequestConfig = {}) {
        return this.request<T>('PUT', url, data, config);
    }

    async patch<T>(url: string, data?: unknown, config: RequestConfig = {}) {
        return this.request<T>('PATCH', url, data, config);
    }

    async delete<T>(url: string, config: RequestConfig = {}) {
        return this.request<T>('DELETE', url, undefined, config);
    }
}

export const apiClient = new ApiClient();
export default apiClient;
