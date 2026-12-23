import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TeamRoster, RosterSlot } from '../../models/team.model';

@Component({
  selector: 'app-team-roster',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './team-roster.component.html',
  styleUrl: './team-roster.component.scss'
})
export class TeamRosterComponent {
  @Input() team!: TeamRoster;

  readonly startingSlots: RosterSlot[] = ['PG', 'SG', 'SF', 'PF', 'C', 'G', 'F', 'UTIL'];
  readonly benchSlots: RosterSlot[] = ['BE1', 'BE2', 'BE3', 'BE4', 'BE5'];

  getSlotLabel(slot: RosterSlot): string {
    if (slot.startsWith('BE')) {
      return 'BENCH';
    }
    return slot;
  }

  getPlayerForSlot(slot: RosterSlot) {
    return this.team.roster.find(r => r.slot === slot);
  }

  getFilledCount(slots: RosterSlot[]): number {
    return slots.filter(slot => this.getPlayerForSlot(slot)?.playerId).length;
  }
}
