import type {
  CreateEventResponse,
  EventView,
  OrganizerView,
  PairView
} from '../../shared/types';

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  organizerToken?: string
): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body !== undefined) headers.set('content-type', 'application/json');
  if (organizerToken) headers.set('x-organizer-token', organizerToken);

  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers,
      credentials: 'same-origin'
    });
  } catch {
    throw new ApiError('Could not reach the drawing. Check your connection and try again.', 0);
  }

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const body = (payload ?? {}) as { error?: unknown; code?: unknown };
    const message = typeof body.error === 'string' ? body.error : 'Something went wrong. Please try again.';
    const code = typeof body.code === 'string' ? body.code : undefined;
    throw new ApiError(message, response.status, code);
  }

  return payload as T;
}

export interface ParticipantsResponse extends OrganizerView {
  skipped?: string[];
}

export const api = {
  createEvent(title: string, details = '', names = ''): Promise<CreateEventResponse> {
    return request<CreateEventResponse>('/api/events', {
      method: 'POST',
      body: JSON.stringify({ title, details, names })
    });
  },

  getEvent(slug: string): Promise<EventView> {
    return request<EventView>(`/api/events/${slug}`);
  },

  getOrganizer(slug: string, token: string): Promise<OrganizerView> {
    return request<OrganizerView>(`/api/events/${slug}/organizer`, {}, token);
  },

  claim(slug: string, participantId: string): Promise<{ ok: boolean }> {
    return request<{ ok: boolean }>(`/api/events/${slug}/claim`, {
      method: 'POST',
      body: JSON.stringify({ participantId })
    });
  },

  addParticipant(slug: string, token: string, name: string): Promise<ParticipantsResponse> {
    return request<ParticipantsResponse>(
      `/api/events/${slug}/participants`,
      { method: 'POST', body: JSON.stringify({ name }) },
      token
    );
  },

  addParticipants(slug: string, token: string, list: string): Promise<ParticipantsResponse> {
    return request<ParticipantsResponse>(
      `/api/events/${slug}/participants`,
      { method: 'POST', body: JSON.stringify({ list }) },
      token
    );
  },

  renameParticipant(
    slug: string,
    token: string,
    participantId: string,
    name: string
  ): Promise<OrganizerView> {
    return request<OrganizerView>(
      `/api/events/${slug}/participants/${participantId}`,
      { method: 'PATCH', body: JSON.stringify({ name }) },
      token
    );
  },

  releaseClaim(slug: string, token: string, participantId: string): Promise<OrganizerView> {
    return request<OrganizerView>(
      `/api/events/${slug}/release`,
      { method: 'POST', body: JSON.stringify({ participantId }) },
      token
    );
  },

  removeParticipant(slug: string, token: string, participantId: string): Promise<OrganizerView> {
    return request<OrganizerView>(
      `/api/events/${slug}/participants/${participantId}`,
      { method: 'DELETE' },
      token
    );
  },

  addRule(
    slug: string,
    token: string,
    giverId: string,
    receiverId: string,
    mutual: boolean
  ): Promise<OrganizerView> {
    return request<OrganizerView>(
      `/api/events/${slug}/exclusions`,
      { method: 'POST', body: JSON.stringify({ giverId, receiverId, mutual }) },
      token
    );
  },

  removeRule(
    slug: string,
    token: string,
    giverId: string,
    receiverId: string,
    mutual: boolean
  ): Promise<OrganizerView> {
    const query = new URLSearchParams({ giver: giverId, receiver: receiverId });
    if (mutual) query.set('mutual', '1');
    return request<OrganizerView>(
      `/api/events/${slug}/exclusions?${query.toString()}`,
      { method: 'DELETE' },
      token
    );
  },

  draw(slug: string, token: string): Promise<OrganizerView> {
    return request<OrganizerView>(`/api/events/${slug}/draw`, { method: 'POST' }, token);
  },

  reset(slug: string, token: string): Promise<OrganizerView> {
    return request<OrganizerView>(`/api/events/${slug}/reset`, { method: 'POST' }, token);
  },

  setClosed(slug: string, token: string, closed: boolean): Promise<OrganizerView> {
    return request<OrganizerView>(
      `/api/events/${slug}/status`,
      { method: 'POST', body: JSON.stringify({ closed }) },
      token
    );
  }
};

export type { PairView };
