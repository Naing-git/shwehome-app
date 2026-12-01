import { API_BASE_URL } from '@/lib/format';
import type {
  ApiErrorEnvelope,
  AuthResponse,
  ListingDetail,
  ListingSearchParams,
  ListingStatus,
  ListingSummary,
  ListingWritePayload,
  LocationInfo,
  PaginatedListingsResponse,
  ReceivedInquiry,
  User,
} from '@/types/api';

const TOKEN_STORAGE_KEY = 'shwehome_auth_token';
const LANG_STORAGE_KEY = 'shwehome_lang';

export function getStoredLang(): 'en' | 'my' {
  try {
    return window.localStorage.getItem(LANG_STORAGE_KEY) === 'my' ? 'my' : 'en';
  } catch {
    return 'en';
  }
}

export function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: Record<string, string[]>;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: Record<string, string[]>,
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(init.headers);

  if (!(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (!headers.has('Accept-Language')) {
    headers.set('Accept-Language', getStoredLang());
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const envelope = data as ApiErrorEnvelope | null;
    throw new ApiClientError(
      response.status,
      envelope?.error?.code ?? 'REQUEST_FAILED',
      envelope?.error?.message ?? `Request failed with status ${response.status}`,
      envelope?.error?.details,
    );
  }

  return data as T;
}

export const locationsApi = {
  list: async (): Promise<LocationInfo[]> => {
    const res = await request<{ locations: LocationInfo[] }>('/api/locations');
    return res.locations;
  },
};

export const authApi = {
  register: (payload: {
    name: string;
    email: string;
    password: string;
    phone: string;
  }): Promise<AuthResponse> =>
    request<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }): Promise<AuthResponse> =>
    request<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  me: async (): Promise<User> => {
    const res = await request<{ user: User }>('/api/auth/me');
    return res.user;
  },

  updateMe: async (payload: {
    name?: string;
    phone?: string;
    bio?: string | null;
  }): Promise<User> => {
    const res = await request<{ user: User }>('/api/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    return res.user;
  },
};

export const listingsApi = {
  search: (params: ListingSearchParams = {}): Promise<PaginatedListingsResponse> => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === '') continue;
      query.set(key, String(value));
    }
    const qs = query.toString();
    return request<PaginatedListingsResponse>(`/api/listings${qs ? `?${qs}` : ''}`);
  },

  getByIdOrSlug: async (idOrSlug: string): Promise<ListingDetail> => {
    const res = await request<{ listing: ListingDetail }>(
      `/api/listings/${encodeURIComponent(idOrSlug)}`,
    );
    return res.listing;
  },

  create: async (payload: ListingWritePayload): Promise<ListingDetail> => {
    const res = await request<{ listing: ListingDetail }>('/api/listings', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.listing;
  },

  update: async (
    id: string,
    payload: Partial<ListingWritePayload> & { status?: ListingStatus },
  ): Promise<ListingDetail> => {
    const res = await request<{ listing: ListingDetail }>(`/api/listings/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    return res.listing;
  },

  remove: (id: string): Promise<void> =>
    request<void>(`/api/listings/${id}`, {
      method: 'DELETE',
    }),

  favorite: (id: string): Promise<{ favorited: boolean }> =>
    request<{ favorited: boolean }>(`/api/listings/${id}/favorite`, {
      method: 'POST',
    }),

  unfavorite: (id: string): Promise<{ favorited: boolean }> =>
    request<{ favorited: boolean }>(`/api/listings/${id}/favorite`, {
      method: 'DELETE',
    }),

  sendInquiry: (
    id: string,
    payload: {
      senderName: string;
      senderPhone: string;
      senderEmail?: string;
      message: string;
    },
  ): Promise<{ inquiry: { id: string } }> =>
    request<{ inquiry: { id: string } }>(`/api/listings/${id}/inquiries`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const uploadsApi = {
  uploadPhotos: async (files: File[]): Promise<string[]> => {
    const formData = new FormData();
    for (const file of files) {
      formData.append('photos', file);
    }
    const res = await request<{ urls: string[] }>('/api/uploads/photos', {
      method: 'POST',
      body: formData,
    });
    return res.urls;
  },
};

export const meApi = {
  listings: async (): Promise<ListingSummary[]> => {
    const res = await request<{ data: ListingSummary[] }>('/api/me/listings');
    return res.data;
  },

  favorites: async (): Promise<ListingSummary[]> => {
    const res = await request<{ data: ListingSummary[] }>('/api/me/favorites');
    return res.data;
  },

  inquiries: async (): Promise<ReceivedInquiry[]> => {
    const res = await request<{ data: ReceivedInquiry[] }>('/api/me/inquiries');
    return res.data;
  },
};
