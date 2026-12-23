import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Player, Position, NBAPosition, NFLPosition } from '../../models/player.model';

@Component({
  selector: 'app-player-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './player-list.component.html',
  styleUrl: './player-list.component.scss'
})
export class PlayerListComponent {
  @Input() players: Player[] = [];
  @Input() isUserTurn = false;
  @Input() makingPick = false;
  private _sport: 'nba' | 'nfl' = 'nba';
  @Input() set sport(value: 'nba' | 'nfl') {
    if (this._sport !== value) {
      this._sport = value;
      this.positionFilter = '';
      this.sortColumn = 'fantasyScore';
      this.sortDirection = 'desc';
    }
  }
  get sport(): 'nba' | 'nfl' { return this._sport; }
  @Output() playerSelected = new EventEmitter<Player>();
  @Output() playerDetailRequested = new EventEmitter<Player>();

  searchTerm = '';
  positionFilter: Position | '' = '';
  sortColumn: keyof Player = 'fantasyScore';
  sortDirection: 'asc' | 'desc' = 'desc';

  readonly nbaPositions: NBAPosition[] = ['PG', 'SG', 'SF', 'PF', 'C', 'G', 'F', 'GF', 'FC'];
  readonly nflPositions: NFLPosition[] = ['QB', 'RB', 'WR', 'TE', 'K', 'DEF'];

  get positions(): Position[] {
    return this.sport === 'nfl' ? this.nflPositions : this.nbaPositions;
  }

  get filteredPlayers(): Player[] {
    let result = [...this.players];

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(term) ||
        p.teamName?.toLowerCase().includes(term)
      );
    }

    if (this.positionFilter) {
      result = result.filter(p => p.position === this.positionFilter);
    }

    result.sort((a, b) => {
      const aVal = a[this.sortColumn];
      const bVal = b[this.sortColumn];
      // Treat undefined/null as lowest value so they sort to the bottom on desc
      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return this.sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
      }
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return this.sortDirection === 'asc'
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      return 0;
    });

    return result;
  }

  sort(column: keyof Player): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'desc';
    }
  }

  getSortIcon(column: keyof Player): string {
    if (this.sortColumn !== column) return '';
    return this.sortDirection === 'asc' ? ' ▲' : ' ▼';
  }

  selectPlayer(player: Player): void {
    if (this.isUserTurn && !this.makingPick) {
      this.playerSelected.emit(player);
    }
  }

  openDetail(player: Player, event: Event): void {
    event.stopPropagation();
    this.playerDetailRequested.emit(player);
  }

  trackByPlayerId(index: number, player: Player): string {
    return player.id;
  }
}
