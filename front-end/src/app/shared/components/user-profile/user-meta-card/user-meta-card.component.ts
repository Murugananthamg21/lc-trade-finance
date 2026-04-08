import { Component, Input } from '@angular/core';
import { CurrentUserProfile } from '../../../models/current-user.model';

@Component({
  selector: 'app-user-meta-card',
  templateUrl: './user-meta-card.component.html',
  styles: ``
})
export class UserMetaCardComponent {
  @Input() user: CurrentUserProfile | null = null;

  get subtitle(): string {
    if (!this.user) {
      return '-';
    }

    if (this.user.role === 'Exporter') {
      return this.user.companyName || this.user.country || '-';
    }

    if (this.user.role === 'Bank') {
      return this.user.bankName || this.user.branch || '-';
    }

    return '-';
  }
}
