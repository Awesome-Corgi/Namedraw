export type EventStatus = 'open' | 'drawn' | 'closed';

/** A participant as seen by everyone holding the shared link. */
export interface PublicParticipant {
  id: string;
  name: string;
  claimed: boolean;
}

/** What a participant (and any visitor) can read about an exchange. */
export interface EventView {
  slug: string;
  title: string;
  details: string | null;
  status: EventStatus;
  participantCount: number;
  drawnAt: number | null;
  participants: PublicParticipant[];
  /** Present only when this browser holds a valid private access token. */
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
  /** Only after a draw, and only when the organizer asks to see the pairings. */
  pairs: PairView[] | null;
}

export interface CreateEventResponse {
  slug: string;
  title: string;
  details: string | null;
  participants: number;
}

export interface ApiErrorBody {
  error: string;
  code?: string;
}
