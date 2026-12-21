// A small typed client for the NASGA Scores API. No packages needed to run it.
const BASE_URL = process.env.NASGA_API_URL ?? 'https://nasgascores.com';

export interface GameSummary {
  id: number; name: string | null; location: string | null; country: string | null;
  date: string | null; slug: string | null; athleteCount: number; organization: string | null;
}
export interface GameList { games: GameSummary[]; totalCount: number; page: number; pageSize: number }
export interface UpcomingGame { id: number; title: string | null; date: string | null; endDate: string | null; location: string | null }

type MarksOf<K extends string> = Record<K, string | null>;
/** Marks as games, athletes and the leaderboard give them. */
export type Marks = MarksOf<'braemar' | 'open' | 'hwd' | 'lwd' | 'hh' | 'lh' | 'sheaf' | 'wob' | 'caber'>;
/** Marks as the score sheet gives and takes them. */
export type SheetMarks = MarksOf<'braemar' | 'open' | 'hwfd' | 'lwfd' | 'hh' | 'lh' | 'sheaf' | 'wob' | 'caber'>;

export interface GameAthlete extends Marks { id: number; athleteId: number; athleteName: string | null; place: string | null }
export interface GameClass { id: number; className: string; isCustom: boolean; athletes: GameAthlete[] }
export interface Game {
  id: number; name: string | null; location: string | null; address: string | null; city: string | null;
  state: string | null; zip: string | null; country: string | null; measurementSystem: 'imperial' | 'metric';
  date: string | null; endDate: string | null; websiteUrl: string | null; registrationUrl: string | null;
  description: string | null; externalLinks: string | null; organization: string | null;
  allowAllNasga: boolean; classes: GameClass[];
}
export interface GameDetails {
  eventName: string; startDate?: string | null; endDate?: string | null; streetAddress?: string | null;
  city?: string | null; state?: string | null; zip?: string | null; country?: string | null;
  measurementSystem?: 'imperial' | 'metric'; description?: string | null; websiteUrl?: string | null;
  registrationUrl?: string | null; organization?: string | null; allowAllNasga?: boolean;
  externalLinks?: { url: string; label: string }[] | null;
}
export interface GameSaved { id: number; name: string; location: string | null; slug: string; message: string }

export interface SheetAthlete extends Partial<SheetMarks> {
  scoreId: number; athleteId: number; name: string; unplaced?: boolean; points?: number | null; isPro?: boolean | null;
}
export interface SheetClass {
  className: string; isCustom: boolean; notes?: string | null; weights?: Record<string, number> | null;
  caber?: { lengthFt?: number; weightLb?: number } | null; athletes: SheetAthlete[];
}
export interface ScoreSheet { gameId: number; measurementSystem: string; classes: SheetClass[]; unlinkedResults: number }
export interface SaveAnswer { message: string; classes: { id: number; athletes: { scoreId: number; athleteId: number }[] }[] }
export interface InvalidMark { className: string; name: string; event: string; value: string; reason: string }

export interface LeaderboardRow extends Marks { rank: number; athleteId: number; name: string; total: number; gamesPlayed: number }
export interface Leaderboard { athletes: LeaderboardRow[]; totalCount: number; page: number; pageSize: number }
export interface AthleteMatch { id: number; athleteName: string; classes: string[]; claimed: boolean }
export interface AthleteResult extends Marks { id: number; eventName: string; eventYear: string; class: string; place: string; gameId: number | null }
export interface Athlete { id: number; athleteName: string; hometown: string | null; scores: AthleteResult[] }
export interface PersonalBest { id: number; eventName: string; score: string }
export interface Ranks { year: number; pending?: boolean; ranks: { className: string; rank: number; fieldSize: number }[] }
export interface Achievements { wins: number; podiums: number; games: number; seasons: number; cabersTurned: number; perfectCabers: number }
export interface Organization { id: number; name: string }
export interface WorldRecord { id: number; className: string; event: string; displayValue: string; valueMeters: number; athleteName: string }

export class NasgaError extends Error {
  status: number;
  body: { message?: string; invalid?: InvalidMark[]; mergedInto?: number | null };
  requestId: string | null;

  constructor(status: number, message: string, body: NasgaError['body'] | null, requestId: string | null) {
    super(`${status}: ${message}${requestId ? ` (request ${requestId})` : ''}`);
    this.status = status;
    this.body = body ?? {};
    this.requestId = requestId;
  }
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  if (process.env.NASGA_API_KEY) headers['X-Api-Key'] = process.env.NASGA_API_KEY;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  // Only a GET is safe to repeat: a repeated POST could create a second game.
  const attempts = method === 'GET' ? 3 : 1;
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(BASE_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(60_000),
    });
    if ((res.status === 429 || res.status >= 500) && attempt < attempts) {
      const seconds = Number(res.headers.get('Retry-After')) || 2 ** attempt;
      await res.body?.cancel();
      await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
      continue;
    }

    const requestId = res.headers.get('X-Request-Id');
    const data = (await res.json().catch(() => null)) as (T & NasgaError['body']) | null;
    if (!res.ok) throw new NasgaError(res.status, data?.message ?? res.statusText, data, requestId);
    if (data === null) throw new NasgaError(res.status, `${path} didn't answer with JSON. Is the path right?`, null, requestId);
    return data;
  }
}

export const get = <T>(path: string, params: Record<string, string> = {}): Promise<T> => {
  const query = new URLSearchParams(params).toString();
  return call<T>('GET', query ? `${path}?${query}` : path);
};
export const post = <T>(path: string, body: unknown): Promise<T> => call<T>('POST', path, body);
export const put = <T>(path: string, body: unknown): Promise<T> => call<T>('PUT', path, body);
