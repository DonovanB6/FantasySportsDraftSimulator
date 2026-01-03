import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { DraftState } from '../../models/draft.model';
import { Player } from '../../models/player.model';
import { PlayerListComponent } from '../../components/player-list/player-list.component';
import { DraftBoardComponent } from '../../components/draft-board/draft-board.component';
import { TeamRosterComponent } from '../../components/team-roster/team-roster.component';
import { DraftTickerComponent } from '../../components/draft-ticker/draft-ticker.component';

@Component({
  selector: 'app-draft',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    PlayerListComponent,
    DraftBoardComponent,
    TeamRosterComponent,
    DraftTickerComponent
  ],
  templateUrl: './draft.component.html',
  styleUrl: './draft.component.scss'
})
export class DraftComponent implements OnInit {
  draft: DraftState | null = null;
  availablePlayers: Player[] = [];
  loading = true;
  error = '';
  makingPick = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    const draftId = this.route.snapshot.paramMap.get('id');
    if (draftId) {
      this.loadDraft(draftId);
    }
  }

  loadDraft(id: string): void {
    this.loading = true;
    this.apiService.getDraft(id).subscribe({
      next: (draft) => {
        this.draft = draft;
        this.loading = false;
        if (draft.status === 'completed') {
          this.router.navigate(['/results', draft.id]);
        } else {
          this.loadAvailablePlayers();
        }
      },
      error: (err) => {
        this.error = 'Failed to load draft';
        this.loading = false;
        console.error(err);
      }
    });
  }

  loadAvailablePlayers(): void {
    if (!this.draft) return;
    this.apiService.getAvailablePlayers(this.draft.id).subscribe({
      next: (players) => {
        this.availablePlayers = players;
      },
      error: (err) => {
        console.error('Failed to load available players:', err);
      }
    });
  }

  get isUserTurn(): boolean {
    if (!this.draft || this.draft.status === 'completed') return false;
    const currentTeamIndex = this.draft.draftOrder[this.draft.currentPick - 1];
    return currentTeamIndex === this.draft.settings.userTeamIndex;
  }

  get currentTeamIndex(): number {
    if (!this.draft) return -1;
    return this.draft.draftOrder[this.draft.currentPick - 1] ?? -1;
  }

  get userTeam() {
    if (!this.draft) return null;
    return this.draft.teams.find(t => t.isUser);
  }

  onPlayerSelect(player: Player): void {
    if (!this.draft || !this.isUserTurn || this.makingPick) return;

    this.makingPick = true;
    this.apiService.makePick(this.draft.id, player.id).subscribe({
      next: (updatedDraft) => {
        this.draft = updatedDraft;
        this.makingPick = false;
        if (updatedDraft.status === 'completed') {
          this.router.navigate(['/results', updatedDraft.id]);
        } else {
          this.loadAvailablePlayers();
        }
      },
      error: (err) => {
        this.error = 'Failed to make pick';
        this.makingPick = false;
        console.error(err);
      }
    });
  }

  onAutoPick(): void {
    if (!this.draft || this.makingPick) return;

    this.makingPick = true;
    this.apiService.autoPick(this.draft.id).subscribe({
      next: (updatedDraft) => {
        this.draft = updatedDraft;
        this.makingPick = false;
        if (updatedDraft.status === 'completed') {
          this.router.navigate(['/results', updatedDraft.id]);
        } else {
          this.loadAvailablePlayers();
        }
      },
      error: (err) => {
        this.error = 'Failed to auto-pick';
        this.makingPick = false;
        console.error(err);
      }
    });
  }

  goHome(): void {
    this.router.navigate(['/']);
  }
}
