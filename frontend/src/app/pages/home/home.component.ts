import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { DraftSummary } from '../../models/draft.model';

interface Feature {
  icon: string;
  title: string;
  description: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  drafts: DraftSummary[] = [];
  selectedPosition = 0;
  loading = false;
  error = '';

  features: Feature[] = [
    {
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5"/></svg>',
      title: 'Snake Draft',
      description: 'Draft order reverses each round. Pick 1st in round 1, last in round 2, and back again.'
    },
    {
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"/></svg>',
      title: '13 Rounds',
      description: 'Build a complete roster: PG, SG, SF, PF, C, G, F, UTIL plus 5 bench spots.'
    },
    {
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5"/></svg>',
      title: 'Smart AI',
      description: 'Compete against AI that evaluates PPG, APG, RPG and prioritizes position needs.'
    }
  ];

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

  getPositionLabel(pos: number): string {
    const labels = ['1st Pick', '2nd Pick', '3rd Pick', '4th Pick'];
    return labels[pos];
  }
}
