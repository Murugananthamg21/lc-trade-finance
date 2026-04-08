import { DatePipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { CurrentUserProfile } from '../../../models/current-user.model';

interface ProfileField {
  label: string;
  value: string;
}

@Component({
  selector: 'app-user-info-card',
  imports: [
    DatePipe
  ],
  templateUrl: './user-info-card.component.html',
  styles: ``
})
export class UserInfoCardComponent {
  @Input() user: CurrentUserProfile | null = null;

  get profileFields(): ProfileField[] {
    if (!this.user) {
      return [];
    }

    const commonFields: ProfileField[] = [
      { label: 'Full Name', value: this.formatValue(this.user.fullName) },
      { label: 'Role', value: this.formatValue(this.user.role) },
      { label: 'Email Address', value: this.formatValue(this.user.email) },
      { label: 'Status', value: this.user.isActive ? 'Active' : 'Inactive' },
      { label: 'Created Date', value: this.formatDate(this.user.createDate) },
    ];

    if (this.user.role === 'Exporter') {
      return [
        ...commonFields,
        { label: 'Company Name', value: this.formatValue(this.user.companyName) },
        { label: 'IEC Code', value: this.formatValue(this.user.iecCode) },
        { label: 'Country', value: this.formatValue(this.user.country) },
      ];
    }

    if (this.user.role === 'Bank') {
      return [
        ...commonFields,
        { label: 'Bank Name', value: this.formatValue(this.user.bankName) },
        { label: 'Branch', value: this.formatValue(this.user.branch) },
        { label: 'Swift Code', value: this.formatValue(this.user.swiftCode) },
      ];
    }

    return commonFields;
  }

  private formatValue(value: string | null | undefined): string {
    return value?.trim() || '-';
  }

  private formatDate(value: string | null | undefined): string {
    return value ? value : '-';
  }
}
