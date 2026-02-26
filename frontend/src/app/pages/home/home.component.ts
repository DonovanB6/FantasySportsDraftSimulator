import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { DraftSummary } from '../../models/draft.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  drafts: DraftSummary[] = [];
  selectedPosition = 0;
  selectedSport: 'nba' | 'nfl' = 'nba';
  loading = false;
  error = '';

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadDrafts();
  }

  loadDrafts(): void {
    this.apiService.getDrafts().subscribe({
      next: (drafts) => {
        this.drafts = drafts.sort((a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      },
      error: (err) => {
        console.error('Failed to load drafts:', err);
      }
    });
  }

  get filteredDrafts(): DraftSummary[] {
    return this.drafts.filter(d => (d.sport || 'nba') === this.selectedSport);
  }

  startNewDraft(): void {
    this.loading = true;
    this.error = '';

    this.apiService.createDraft(this.selectedPosition, this.selectedSport).subscribe({
      next: (draft) => {
        this.router.navigate(['/draft', draft.id]);
      },
      error: (err) => {
        this.error = 'Failed to create draft. Make sure the backend server is running.';
        this.loading = false;
        console.error('Failed to create draft:', err);
      }
    });
  }

  resumeDraft(id: string): void {
    this.router.navigate(['/draft', id]);
  }

  viewResults(id: string): void {
    this.router.navigate(['/results', id]);
  }

  deleteDraft(id: string, event: Event): void {
    event.stopPropagation();
    if (confirm('Are you sure you want to delete this draft?')) {
      this.apiService.deleteDraft(id).subscribe({
        next: () => {
          this.drafts = this.drafts.filter(d => d.id !== id);
        },
        error: (err) => {
          console.error('Failed to delete draft:', err);
        }
      });
    }
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getPositionLabel(pos: number): string {
    const labels = ['1st Pick', '2nd Pick', '3rd Pick', '4th Pick'];
    return labels[pos];
  }

  getDraftProgressText(draft: DraftSummary): string {
    const total = draft.totalPicks || (draft.sport === 'nfl' ? 60 : 52);
    return `Pick ${draft.currentPick} of ${total}`;
  }

  getDraftProgressPct(draft: DraftSummary): number {
    const total = draft.totalPicks || (draft.sport === 'nfl' ? 60 : 52);
    return (draft.currentPick / total) * 100;
  }
}
