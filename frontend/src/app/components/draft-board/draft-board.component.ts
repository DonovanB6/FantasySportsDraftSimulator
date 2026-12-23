import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DraftPick } from '../../models/draft.model';
import { TeamRoster } from '../../models/team.model';

@Component({
  selector: 'app-draft-board',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './draft-board.component.html',
  styleUrl: './draft-board.component.scss'
})
export class DraftBoardComponent {
  @Input() picks: DraftPick[] = [];
  @Input() teams: TeamRoster[] = [];
  @Input() currentPick = 1;

  get rounds(): number[] {
    const maxRound = Math.max(...this.picks.map(p => p.round), 0);
    return Array.from({ length: maxRound }, (_, i) => i + 1);
  }

  getPickForCell(round: number, teamIndex: number): DraftPick | undefined {
    return this.picks.find(p => p.round === round && p.teamIndex === teamIndex);
  }

  isCurrentPick(pick: DraftPick): boolean {
    return pick.overallPick === this.currentPick;
  }

  getTeamName(teamIndex: number): string {
    return this.teams[teamIndex]?.teamName || `Team ${teamIndex + 1}`;
  }
}
