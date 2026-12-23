import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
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
import { PlayerDetailModalComponent } from '../../components/player-detail-modal/player-detail-modal.component';

@Component({
  selector: 'app-draft',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    PlayerListComponent,
    DraftBoardComponent,
    TeamRosterComponent,
    DraftTickerComponent,
    PlayerDetailModalComponent
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './draft.component.html',
  styleUrl: './draft.component.scss'
})
export class DraftComponent implements OnInit, OnDestroy {
  draft: DraftState | null = null;
  availablePlayers: Player[] = [];
  loading = true;
  error = '';
  makingPick = false;
  aiPicking = false;
  timeRemaining = 120;
  selectedPlayerForDetail: Player | null = null;

  private timerInterval: ReturnType<typeof setInterval> | null = null;
  private readonly AI_PICK_DELAY_MIN = 1500; // 1.5 seconds
  private readonly AI_PICK_DELAY_MAX = 3500; // 3.5 seconds
  private readonly USER_TIME_LIMIT = 120; // 2 minutes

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

  ngOnDestroy(): void {
    this.clearTimer();
  }

  loadDraft(id: string): void {
    this.loading = true;
    this.apiService.getDraft(id).subscribe({
      next: (draft) => {
        this.draft = draft;
        this.loading = false;
        if (draft.status === 'completed') {
          this.navigateToResults(draft.id);
        } else {
          this.loadAvailablePlayers();
          this.handleTurnChange();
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
        this.availablePlayers = [...players]; // Create new array reference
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

  get currentRound(): number {
    if (!this.draft) return 1;
    return Math.ceil(this.draft.currentPick / 4);
  }

  // Handle turn changes - start timer for user, start AI loop for AI
  private handleTurnChange(): void {
    if (!this.draft || this.draft.status === 'completed') return;

    if (this.isUserTurn) {
      this.startUserTimer();
    } else {
      this.clearTimer();
      this.startAIPickLoop();
    }
  }

  // User timer logic
  private startUserTimer(): void {
    this.clearTimer();
    this.timeRemaining = this.USER_TIME_LIMIT;

    this.timerInterval = setInterval(() => {
      this.timeRemaining--;

      if (this.timeRemaining <= 0) {
        this.clearTimer();
        this.forceAutoPick();
      }
    }, 1000);
  }

  private clearTimer(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  private forceAutoPick(): void {
    if (!this.draft || this.makingPick) return;
    this.onAutoPick();
  }

  // AI pick loop with delays
  private async startAIPickLoop(): Promise<void> {
    if (!this.draft || this.draft.status === 'completed') return;

    this.aiPicking = true;

    while (this.draft && this.draft.status === 'in_progress' && !this.isUserTurn) {
      // Random delay for realism
      const delay = this.AI_PICK_DELAY_MIN +
        Math.random() * (this.AI_PICK_DELAY_MAX - this.AI_PICK_DELAY_MIN);

      await this.sleep(delay);

      if (!this.draft || this.draft.status !== 'in_progress') break;

      try {
        const updatedDraft = await this.executeAIPick();
        this.draft = updatedDraft;
        this.loadAvailablePlayers();

        if (updatedDraft.status === 'completed') {
          this.aiPicking = false;
          this.navigateToResults(updatedDraft.id);
          return;
        }
      } catch (err) {
        console.error('AI pick failed:', err);
        this.aiPicking = false;
        this.error = 'AI pick failed. Please refresh.';
        return;
      }
    }

    this.aiPicking = false;

    // After AI loop ends, start user timer if it's user's turn
    if (this.draft && this.draft.status === 'in_progress' && this.isUserTurn) {
      this.startUserTimer();
    }
  }

  private executeAIPick(): Promise<DraftState> {
    return new Promise((resolve, reject) => {
      if (!this.draft) {
        reject(new Error('No draft'));
        return;
      }
      this.apiService.autoPick(this.draft.id).subscribe({
        next: (draft) => resolve(draft),
        error: (err) => reject(err)
      });
    });
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private navigateToResults(draftId: string): void {
    // Small delay to ensure state is saved
    setTimeout(() => {
      this.router.navigate(['/results', draftId], { replaceUrl: true });
    }, 500);
  }

  get sport(): 'nba' | 'nfl' {
    return this.draft?.settings.sport ?? 'nba';
  }

  onPlayerDetail(player: Player): void {
    this.selectedPlayerForDetail = player;
  }

  closePlayerDetail(): void {
    this.selectedPlayerForDetail = null;
  }

  onPlayerSelect(player: Player): void {
    if (!this.draft || !this.isUserTurn || this.makingPick) return;

    this.clearTimer();
    this.makingPick = true;

    this.apiService.makePick(this.draft.id, player.id).subscribe({
      next: (updatedDraft) => {
        this.draft = updatedDraft;
        this.makingPick = false;
        this.loadAvailablePlayers();

        if (updatedDraft.status === 'completed') {
          this.navigateToResults(updatedDraft.id);
        } else {
          this.handleTurnChange();
        }
      },
      error: (err) => {
        this.error = 'Failed to make pick';
        this.makingPick = false;
        console.error(err);
        // Restart timer on error
        if (this.isUserTurn) {
          this.startUserTimer();
        }
      }
    });
  }

  onAutoPick(): void {
    if (!this.draft || this.makingPick) return;

    this.clearTimer();
    this.makingPick = true;

    this.apiService.autoPick(this.draft.id).subscribe({
      next: (updatedDraft) => {
        this.draft = updatedDraft;
        this.makingPick = false;
        this.loadAvailablePlayers();

        if (updatedDraft.status === 'completed') {
          this.navigateToResults(updatedDraft.id);
        } else {
          this.handleTurnChange();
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
    this.clearTimer();
    this.router.navigate(['/']);
  }
}
