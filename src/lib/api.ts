const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080';

export interface ApiResponse<T> {
    code: number;
    message: string;
    data: T;
}

function handleUnauthorized(code: number) {
    if (code === 401 || code === 99999) {
        localStorage.clear();

        console.log(21312)
        // window.location.href = '/signin';
    }
}

function getAuthHeaders(
    contentType: 'json' | 'form' = 'json',
    extraHeaders: HeadersInit = {}
): HeadersInit {
    const token = localStorage.getItem('accessToken');
    const baseHeaders: HeadersInit = {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...extraHeaders
    };

    if (contentType === 'json') {
        return {
            'Content-Type': 'application/json',
            ...baseHeaders
        };
    }
    return baseHeaders;
}

export async function apiGet<T>(endpoint: string): Promise<T> {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error(`HTTP error! status: ${res.status}`);
    }
    const response: ApiResponse<T> = await res.json();
    return response.data;
}

export async function apiPost<T, B = any>(endpoint: string, body?: B): Promise<T> {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error(`HTTP error! status: ${res.status}`);
    }
    const response: ApiResponse<T> = await res.json();
    return response.data;
}

export async function apiGetFile(endpoint: string): Promise<Blob> {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error(`HTTP error! status: ${res.status}`);
    }
    return await res.blob();
}

export async function apiPostForm<T>(endpoint: string, formData: FormData): Promise<T> {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: getAuthHeaders('form'),
        body: formData,
    });
    if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error(`HTTP error! status: ${res.status}`);
    }
    const response: ApiResponse<T> = await res.json();
    return response.data;
}


export async function apiPut<T, B = any>(endpoint: string, body?: B): Promise<T> {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error(`HTTP error! status: ${res.status}`);
    }
    const response: ApiResponse<T> = await res.json();
    return response.data;
}

export async function apiDelete<T>(endpoint: string): Promise<T> {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
    });
    if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error(`HTTP error! status: ${res.status}`);
    }
    const response: ApiResponse<T> = await res.json();
    return response.data;
}