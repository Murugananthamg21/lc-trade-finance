import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isLoggedIn()) {
    router.navigate(['/signin']);
    return false;
  }

  const role = authService.getUserRole();
  const expectedRoles = route.data['roles'] as Array<string>;

  if (expectedRoles && !expectedRoles.includes(role || '')) {
    // Navigate based on what role they actually have
    if (role === 'Exporter') {
      router.navigate(['/exporter/dashboard']);
    } else if (role === 'Bank') {
      router.navigate(['/bank/dashboard']);
    } else if (role === 'Admin') {
      router.navigate(['/admin/dashboard']);
    } else {
      router.navigate(['/signin']);
    }
    return false;
  }

  return true;
};
