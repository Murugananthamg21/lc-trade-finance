import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { LabelComponent } from '../../form/label/label.component';
import { CheckboxComponent } from '../../form/input/checkbox.component';
import { InputFieldComponent } from '../../form/input/input-field.component';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-signup-form',
  imports: [
    LabelComponent,
    InputFieldComponent,
    RouterModule,
    FormsModule,
    CommonModule
  ],
  templateUrl: './signup-form.component.html',
  styles: ``
})
export class SignupFormComponent {
  private http = inject(HttpClient);
  private router = inject(Router);
  private authService = inject(AuthService);

  protected isExporter = true;
  showPassword = false;
  isChecked = false;

  fullName = '';
  email = '';
  password = '';

  // Exporter fields
  companyName = '';
  iecCode = '';
  country = '';

  // Bank fields
  bankName = '';
  branch = '';
  swiftCode = '';

  isLoading = false;
  errorMessage = '';
  successMessage = '';

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  selectRole(isExporter: boolean) {
    this.isExporter = isExporter;
  }

  onSignUp(event?: Event) {
    if (event) {
      event.preventDefault();
    }

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.fullName || !this.email || !this.password) {
      this.errorMessage = 'Please fill in all common required fields (*)';
      return;
    }

    if (this.isExporter && (!this.companyName || !this.iecCode || !this.country)) {
      this.errorMessage = 'Please fill in all Exporter fields (*)';
      return;
    }

    if (!this.isExporter && (!this.bankName || !this.branch || !this.swiftCode)) {
      this.errorMessage = 'Please fill in all Bank fields (*)';
      return;
    }

    this.isLoading = true;

    // Use spread to conditionally assign variables
    const payload = {
      fullName: this.fullName,
      email: this.email,
      password: this.password,
      role: this.isExporter ? 'Exporter' : 'Bank',
      ...(this.isExporter 
        ? { companyName: this.companyName, iecCode: this.iecCode, country: this.country } 
        : { bankName: this.bankName, branch: this.branch, swiftCode: this.swiftCode })
    };

    this.http.post(`${this.authService.apiUrl}/auth/register`, payload).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.successMessage = res?.message || 'Registration successful!';
        setTimeout(() => {
          this.router.navigate(['/signin']);
        }, 2000);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || err.error?.[0] || 'Registration failed.';
      }
    });
  }
}
