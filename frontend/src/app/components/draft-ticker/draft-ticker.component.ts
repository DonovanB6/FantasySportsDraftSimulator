import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TeamRoster } from '../../models/team.model';

@Component({
  selector: 'app-draft-ticker',
  standalone: true,
  imports: [CommonModule],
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

  onAutoPick(): void {
    this.autoPick.emit();
  }
}
