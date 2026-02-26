import { Component, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Player } from '../../models/player.model';

@Component({
  selector: 'app-player-detail-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './player-detail-modal.component.html',
  styleUrl: './player-detail-modal.component.scss'
})
export class PlayerDetailModalComponent {
  @Input() player: Player | null = null;
  @Input() sport: 'nba' | 'nfl' = 'nba';
  @Output() close = new EventEmitter<void>();

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.close.emit();
  }

  onBackdropClick(event: Event): void {
    if ((event.target as HTMLElement).classList.contains('modal-backdrop')) {
      this.close.emit();
    }
  }

  // NBA fantasy score breakdown
  get nbaPtsContrib(): number {
    return Math.round((this.player?.ppg ?? 0) * 1.0 * 10) / 10;
  }
  get nbaRebContrib(): number {
    return Math.round((this.player?.rpg ?? 0) * 1.2 * 10) / 10;
  }
  get nbaAstContrib(): number {
    return Math.round((this.player?.apg ?? 0) * 1.5 * 10) / 10;
  }
  get nbaStlContrib(): number {
    return Math.round((this.player?.spg ?? 0) * 3.0 * 10) / 10;
  }
  get nbaBlkContrib(): number {
    return Math.round((this.player?.bpg ?? 0) * 3.0 * 10) / 10;
  }
  get nbaTovContrib(): number {
    return Math.round((this.player?.tpg ?? 0) * -1.0 * 10) / 10;
  }
  get nba3pmContrib(): number {
    return Math.round((this.player?.tpm ?? 0) * 0.5 * 10) / 10;
  }
  get nbaBaseScore(): number {
    return Math.round(
      (this.nbaPtsContrib + this.nbaRebContrib + this.nbaAstContrib +
       this.nbaStlContrib + this.nbaBlkContrib + this.nbaTovContrib + this.nba3pmContrib) * 10
    ) / 10;
  }
  get nbaDdBonus(): number {
    const score = this.player?.fantasyScore ?? 0;
    return Math.round((score - this.nbaBaseScore) * 10) / 10;
  }

  // NFL stats helpers
  get nflStats() {
    return (this.player?.stats2025 ?? {}) as Record<string, number>;
  }

  get isQB(): boolean { return this.player?.position === 'QB'; }
  get isRB(): boolean { return this.player?.position === 'RB'; }
  get isWR(): boolean { return this.player?.position === 'WR'; }
  get isTE(): boolean { return this.player?.position === 'TE'; }
  get isK(): boolean { return this.player?.position === 'K'; }
  get isDEF(): boolean { return this.player?.position === 'DEF'; }
}
