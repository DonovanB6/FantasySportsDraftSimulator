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

  startNewDraft(): void {
    this.loading = true;
    this.error = '';

    this.apiService.createDraft(this.selectedPosition).subscribe({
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
}
