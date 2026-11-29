export type EventStatus = 'open' | 'drawn' | 'closed';

/** A participant as seen by everyone holding the shared link. */
export interface PublicParticipant {
  id: string;
  name: string;
  claimed: boolean;
}

/** What a participant (and any visitor) can read about an event. */
export interface EventView {
  slug: string;
  title: string;
  details: string | null;
  status: EventStatus;
  participantCount: number;
  drawnAt: number | null;
  participants: PublicParticipant[];
  /** Present only when this browser holds a valid private access key. */
  me: { participantId: string; name: string; result: string | null } | null;
}

export interface OrganizerParticipant extends PublicParticipant {
  claimedAt: number | null;
}

export interface ExclusionView {
  giverId: string;
  receiverId: string;
}

export interface PairView {
  giverId: string;
  giverName: string;
  receiverId: string;
  receiverName: string;
}

export interface OrganizerView {
  slug: string;
  title: string;
  details: string | null;
  status: EventStatus;
  createdAt: number;
  drawnAt: number | null;
  participants: OrganizerParticipant[];
  exclusions: ExclusionView[];
  /** Only ever returned to the organizer, and only after a draw. */
  pairs: PairView[] | null;
}

export interface CreateEventResponse {
  slug: string;
  title: string;
  details: string | null;
  organizerToken: string;
  participants: number;
}

export interface ApiErrorBody {
  error: string;
  code?: string;
}
