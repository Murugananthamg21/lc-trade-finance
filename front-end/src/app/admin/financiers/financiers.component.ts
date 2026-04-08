import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { finalize } from 'rxjs';
import { AuthService } from '../../shared/services/auth.service';

interface FinancierUser {
  email: string;
  fullName: string;
  isActive: boolean;
  bankName: string;
  branch: string;
  country: string | null;
  swiftCode: string;
}

@Component({
  selector: 'app-financiers',
  imports: [CommonModule],
  templateUrl: './financiers.component.html',
  styleUrl: './financiers.component.css',
})
export class FinanciersComponent implements OnInit {
  private readonly authService = inject(AuthService);

  financiers: FinancierUser[] = [];
  isLoading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadFinanciers();
  }

  loadFinanciers(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.authService
      .getFinanciersList()
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (response) => {
          this.financiers = response ?? [];
        },
        error: () => {
          this.financiers = [];
          this.errorMessage = 'Unable to load financiers list.';
        },
      });
  }
}
