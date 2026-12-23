import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Player } from '../models/player.model';
import { DraftState, DraftSummary } from '../models/draft.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly baseUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  // Player endpoints
  getPlayers(sport: 'nba' | 'nfl' = 'nba'): Observable<Player[]> {
    return this.http.get<Player[]>(`${this.baseUrl}/players?sport=${sport}`);
  }

  getAvailablePlayers(draftId: string): Observable<Player[]> {
    return this.http.get<Player[]>(`${this.baseUrl}/draft/${draftId}/available`);
  }

  // Draft endpoints
  getDrafts(): Observable<DraftSummary[]> {
    return this.http.get<DraftSummary[]>(`${this.baseUrl}/drafts`);
  }

  createDraft(userTeamIndex: number, sport: 'nba' | 'nfl' = 'nba'): Observable<DraftState> {
    return this.http.post<DraftState>(`${this.baseUrl}/draft/new`, { userTeamIndex, sport });
  }

  getDraft(id: string): Observable<DraftState> {
    return this.http.get<DraftState>(`${this.baseUrl}/draft/${id}`);
  }

  makePick(draftId: string, playerId: string): Observable<DraftState> {
    return this.http.post<DraftState>(`${this.baseUrl}/draft/${draftId}/pick`, { playerId });
  }

  autoPick(draftId: string): Observable<DraftState> {
    return this.http.post<DraftState>(`${this.baseUrl}/draft/${draftId}/auto-pick`, {});
  }

  deleteDraft(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/draft/${id}`);
  }
}
