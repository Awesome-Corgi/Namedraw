import { shuffle } from './crypto';

export interface DrawParticipant {
  id: string;
  name: string;
}

export interface DrawnPair {
  giverId: string;
  receiverId: string;
}

export type DrawOutcome =
  | { ok: true; pairs: DrawnPair[] }
  | { ok: false; code: 'too_few' | 'impossible'; message: string };

const ATTEMPTS = 24;

function joinNames(names: string[]): string {
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/**
 * Finds a perfect matching where every giver gets exactly one receiver,
 * every receiver is used once, and no forbidden edge is used.
 * Uses augmenting paths (Kuhn) over shuffled orders so results vary.
 */
function match(
  order: string[],
  allowed: Map<string, string[]>
): Map<string, string> | null {
  const taken = new Map<string, string>(); // receiverId -> giverId

  const assign = (giver: string, seen: Set<string>): boolean => {
    const options = allowed.get(giver) ?? [];
    for (const receiver of options) {
      if (seen.has(receiver)) continue;
      seen.add(receiver);
      const holder = taken.get(receiver);
      if (holder === undefined || assign(holder, seen)) {
        taken.set(receiver, giver);
        return true;
      }
    }
    return false;
  };

  for (const giver of order) {
    if (!assign(giver, new Set())) return null;
  }
  return taken;
}

/** Smallest group whose combined options are fewer than the group itself. */
function findBlockedGroup(
  ids: string[],
  allowed: Map<string, string[]>,
  maxSize: number
): string[] | null {
  const current: string[] = [];

  const search = (start: number): string[] | null => {
    if (current.length >= 2) {
      const union = new Set<string>();
      for (const id of current) for (const r of allowed.get(id) ?? []) union.add(r);
      if (union.size < current.length) return [...current];
    }
    if (current.length === maxSize) return null;
    for (let i = start; i < ids.length; i++) {
      current.push(ids[i]);
      const found = search(i + 1);
      if (found) return found;
      current.pop();
    }
    return null;
  };

  return search(0);
}

export function runDraw(
  participants: DrawParticipant[],
  exclusions: { giverId: string; receiverId: string }[]
): DrawOutcome {
  if (participants.length < 2) {
    return {
      ok: false,
      code: 'too_few',
      message: 'A drawing needs at least two people. Add someone else and try again.'
    };
  }

  const ids = participants.map((p) => p.id);
  const nameById = new Map(participants.map((p) => [p.id, p.name]));

  const forbidden = new Map<string, Set<string>>();
  for (const id of ids) forbidden.set(id, new Set([id])); // nobody draws themselves
  for (const rule of exclusions) {
    if (!forbidden.has(rule.giverId) || !forbidden.has(rule.receiverId)) continue;
    forbidden.get(rule.giverId)!.add(rule.receiverId);
  }

  const allowed = new Map<string, string[]>();
  for (const id of ids) {
    allowed.set(id, ids.filter((r) => !forbidden.get(id)!.has(r)));
  }

  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const order = shuffle(ids);
    const options = new Map<string, string[]>();
    for (const id of ids) options.set(id, shuffle(allowed.get(id)!));
    const taken = match(order, options);
    if (taken) {
      const pairs: DrawnPair[] = [...taken.entries()].map(([receiverId, giverId]) => ({
        giverId,
        receiverId
      }));
      return { ok: true, pairs };
    }
  }

  // No perfect matching exists. Explain the most specific cause we can find.
  for (const id of ids) {
    if ((allowed.get(id) ?? []).length === 0) {
      const others = [...forbidden.get(id)!].filter((r) => r !== id).map((r) => nameById.get(r) ?? 'someone');
      return {
        ok: false,
        code: 'impossible',
        message: `${nameById.get(id) ?? 'One participant'} has no one left to draw — every other person is excluded for them${
          others.length ? ` (${joinNames(others)})` : ''
        }. Remove a restriction or add another participant.`
      };
    }
  }

  const blocked = findBlockedGroup(ids, allowed, ids.length <= 12 ? 4 : 3);
  if (blocked) {
    const union = new Set<string>();
    for (const id of blocked) for (const r of allowed.get(id) ?? []) union.add(r);
    const names = blocked.map((id) => nameById.get(id) ?? 'someone');
    const person = union.size === 1 ? 'person' : 'people';
    return {
      ok: false,
      code: 'impossible',
      message: `${joinNames(names)} can only draw from ${union.size} ${person} between them, but ${
        blocked.length
      } people need a partner. Add more participants or relax one of those restrictions.`
    };
  }

  return {
    ok: false,
    code: 'impossible',
    message:
      'No valid assignment exists with these restrictions. Removing one exclusion is usually enough — then try the draw again.'
  };
}

