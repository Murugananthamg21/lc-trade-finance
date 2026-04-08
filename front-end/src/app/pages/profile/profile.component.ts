
import { Component, inject } from '@angular/core';
import { PageBreadcrumbComponent } from '../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { UserMetaCardComponent } from '../../shared/components/user-profile/user-meta-card/user-meta-card.component';
import { UserInfoCardComponent } from '../../shared/components/user-profile/user-info-card/user-info-card.component';
import { AuthService } from '../../shared/services/auth.service';
import { finalize } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { CurrentUserProfile } from '../../shared/models/current-user.model';

@Component({
  selector: 'app-profile',
  imports: [
    PageBreadcrumbComponent,
    UserMetaCardComponent,
    UserInfoCardComponent,
  ],
  templateUrl: './profile.component.html',
  styles: ``
})
export class ProfileComponent {
  isLoading = false;
  currentUserProfile: CurrentUserProfile | null = null;
  private authService = inject(AuthService);
  private toaster = inject(ToastrService);

  ngOnInit() {
    this.loadLoanRequests();
  }

  loadLoanRequests(): void {
    this.isLoading = true;

    this.authService
      .getCurrentUserInformation()
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (user) => {
          this.currentUserProfile = user;
        },
        error: () => {
          this.currentUserProfile = null;
          this.toaster.error('Unable to load profile information.');
        },
      });
  }
}
