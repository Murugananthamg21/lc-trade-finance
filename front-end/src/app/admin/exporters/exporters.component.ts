import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { finalize } from 'rxjs';
import { AuthService } from '../../shared/services/auth.service';

interface ExporterUser {
  email: string;
  fullName: string;
  isActive: boolean;
  companyName: string;
  country: string;
  iecCode: string;
}

@Component({
  selector: 'app-exporters',
  imports: [CommonModule],
  templateUrl: './exporters.component.html',
  styleUrl: './exporters.component.css',
})
export class ExportersComponent implements OnInit {
  private readonly authService = inject(AuthService);

  exporters: ExporterUser[] = [];
  isLoading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadExporters();
  }

  loadExporters(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.authService
      .getExportersList()
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (response) => {
          this.exporters = response ?? [];
        },
        error: () => {
          this.exporters = [];
          this.errorMessage = 'Unable to load exporters list.';
        },
      });
  }
}
