import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { DraftState } from '../../models/draft.model';
import { TeamRoster } from '../../models/team.model';

@Component({
  selector: 'app-results',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './results.component.html',
  styleUrl: './results.component.scss'
})
export class ResultsComponent implements OnInit {
  draft: DraftState | null = null;
  loading = true;
  error = '';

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
    this.apiService.getDraft(id).subscribe({
      next: (draft) => {
        this.draft = draft;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load draft results';
        this.loading = false;
        console.error(err);
      }
    });
  }

  get sortedTeams(): TeamRoster[] {
    if (!this.draft) return [];
    return [...this.draft.teams].sort((a, b) => b.totalFantasyScore - a.totalFantasyScore);
  }

  getPlacement(team: TeamRoster): number {
    return this.sortedTeams.findIndex(t => t.teamIndex === team.teamIndex) + 1;
  }

  getPlacementSuffix(n: number): string {
    if (n === 1) return 'st';
    if (n === 2) return 'nd';
    if (n === 3) return 'rd';
    return 'th';
  }

  get sport(): 'nba' | 'nfl' {
    return this.draft?.settings.sport ?? 'nba';
  }

  get scoreLabel(): string {
    return this.sport === 'nfl' ? 'PPR Points' : 'Fantasy Points';
  }

  startNewDraft(): void {
    this.router.navigate(['/']);
  }
}
