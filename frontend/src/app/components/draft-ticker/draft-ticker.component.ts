import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TeamRoster } from '../../models/team.model';

@Component({
  selector: 'app-draft-ticker',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './draft-ticker.component.html',
  styleUrl: './draft-ticker.component.scss'
})
export class DraftTickerComponent {
  @Input() currentPick = 1;
  @Input() totalPicks = 52;
  @Input() currentTeamIndex = 0;
  @Input() isUserTurn = false;
  @Input() teams: TeamRoster[] = [];
  @Input() makingPick = false;
  @Input() timeRemaining = 120;
  @Input() aiPicking = false;
  @Output() autoPick = new EventEmitter<void>();

  get currentRound(): number {
    return Math.ceil(this.currentPick / 4);
  }

  get pickInRound(): number {
    return ((this.currentPick - 1) % 4) + 1;
  }

  get currentTeamName(): string {
    if (this.currentTeamIndex < 0 || this.currentTeamIndex >= this.teams.length) {
      return '';
    }
    return this.teams[this.currentTeamIndex]?.teamName || '';
  }

  get formattedTime(): string {
    const minutes = Math.floor(this.timeRemaining / 60);
    const seconds = this.timeRemaining % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  get timerUrgency(): 'normal' | 'warning' | 'danger' {
    if (this.timeRemaining <= 10) return 'danger';
    if (this.timeRemaining <= 30) return 'warning';
    return 'normal';
  }

  onAutoPick(): void {
    this.autoPick.emit();
  }
}
