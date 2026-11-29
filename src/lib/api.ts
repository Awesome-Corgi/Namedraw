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

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body !== undefined) headers.set('content-type', 'application/json');

  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers,
      credentials: 'same-origin'
    });
  } catch {
    throw new ApiError('Could not reach the site. Check your connection and try again.', 0);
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

  /** The one exchange this site runs, at /receiver. */
  getActiveEvent(): Promise<EventView> {
    return request<EventView>('/api/event');
  },

  getOrganizer(slug: string): Promise<OrganizerView> {
    return request<OrganizerView>(`/api/events/${slug}/organizer`);
  },

  claim(slug: string, participantId: string): Promise<{ ok: boolean }> {
    return request<{ ok: boolean }>(`/api/events/${slug}/claim`, {
      method: 'POST',
      body: JSON.stringify({ participantId })
    });
  },

  addParticipant(slug: string, name: string): Promise<ParticipantsResponse> {
    return request<ParticipantsResponse>(`/api/events/${slug}/participants`, {
      method: 'POST',
      body: JSON.stringify({ name })
    });
  },

  addParticipants(slug: string, list: string): Promise<ParticipantsResponse> {
    return request<ParticipantsResponse>(`/api/events/${slug}/participants`, {
      method: 'POST',
      body: JSON.stringify({ list })
    });
  },

  renameParticipant(slug: string, participantId: string, name: string): Promise<OrganizerView> {
    return request<OrganizerView>(`/api/events/${slug}/participants/${participantId}`, {
      method: 'PATCH',
      body: JSON.stringify({ name })
    });
  },

  releaseClaim(slug: string, participantId: string): Promise<OrganizerView> {
    return request<OrganizerView>(`/api/events/${slug}/release`, {
      method: 'POST',
      body: JSON.stringify({ participantId })
    });
  },

  removeParticipant(slug: string, participantId: string): Promise<OrganizerView> {
    return request<OrganizerView>(`/api/events/${slug}/participants/${participantId}`, {
      method: 'DELETE'
    });
  },

  addRule(
    slug: string,
    giverId: string,
    receiverId: string,
    mutual: boolean
  ): Promise<OrganizerView> {
    return request<OrganizerView>(`/api/events/${slug}/exclusions`, {
      method: 'POST',
      body: JSON.stringify({ giverId, receiverId, mutual })
    });
  },

  removeRule(
    slug: string,
    giverId: string,
    receiverId: string,
    mutual: boolean
  ): Promise<OrganizerView> {
    const query = new URLSearchParams({ giver: giverId, receiver: receiverId });
    if (mutual) query.set('mutual', '1');
    return request<OrganizerView>(`/api/events/${slug}/exclusions?${query.toString()}`, {
      method: 'DELETE'
    });
  },

  draw(slug: string): Promise<OrganizerView> {
    return request<OrganizerView>(`/api/events/${slug}/draw`, { method: 'POST' });
  },

  reset(slug: string): Promise<OrganizerView> {
    return request<OrganizerView>(`/api/events/${slug}/reset`, { method: 'POST' });
  },

  setClosed(slug: string, closed: boolean): Promise<OrganizerView> {
    return request<OrganizerView>(`/api/events/${slug}/status`, {
      method: 'POST',
      body: JSON.stringify({ closed })
    });
  }
};

export type { PairView };
