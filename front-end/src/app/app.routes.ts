import { Routes } from '@angular/router';
import { authGuard } from './shared/guards/auth.guard';
import { ProfileComponent } from './pages/profile/profile.component';
import { NotFoundComponent } from './pages/other-page/not-found/not-found.component';
import { AppLayoutComponent } from './shared/layout/app-layout/app-layout.component';
import { SignInComponent } from './pages/auth-pages/sign-in/sign-in.component';
import { SignUpComponent } from './pages/auth-pages/sign-up/sign-up.component';
import { LoanListComponent } from './exporter/loan-list/loan-list.component';
import { AddComponent } from './exporter/loan-list/add/add.component';
import { DashboardComponent } from './exporter/dashboard/dashboard.component';
import { AdminDashboardComponent } from './admin/admin-dashboard/admin-dashboard.component';
import { ExportersComponent } from './admin/exporters/exporters.component';
import { FinanciersComponent } from './admin/financiers/financiers.component';
import { AcceptedOffersComponent } from './admin/accepted-offers/accepted-offers.component';
import { LoanOffersComponent } from './exporter/loan-offers/loan-offers.component';
import { OffersAcceptedComponent } from './exporter/offers-accepted/offers-accepted.component';
import { FinancierDashboardComponent } from './financier/financier-dashboard/financier-dashboard.component';
import { FinancierLoanListComponent } from './financier/financier-loan-list/financier-loan-list.component';
import { FinancierLoanDetailsComponent } from './financier/financier-loan-details/financier-loan-details.component';
import { FinancierLoanOffersComponent } from './financier/financier-loan-offers/financier-loan-offers.component';
import { FinancierOffersAcceptedComponent } from './financier/financier-offers-accepted/financier-offers-accepted.component';

export const routes: Routes = [

  // DEFAULT
  {
    path: '',
    redirectTo: 'signin',
    pathMatch: 'full'
  },

  // AUTH ROUTES
  {
    path: 'signin',
    component: SignInComponent,
    title: 'Sign In'
  },
  {
    path: 'signup',
    component: SignUpComponent,
    title: 'Sign Up'
  },

  // EXPORTER MODULE
  {
    path: 'exporter',
    component: AppLayoutComponent,
    canActivate: [authGuard],
    data: { roles: ['Exporter'] },
    children: [

      {
        path: 'dashboard',
        component: DashboardComponent,
        title: 'Exporter Dashboard'
      },

      {
        path: 'profile',
        component: ProfileComponent,
        title: 'Exporter Profile'
      },
      {
        path: 'loan-list',
        component: LoanListComponent,
        title: 'Loan List'
      },
      {
        path: 'create',
        component: AddComponent,
        title: 'Create Loan'
      },
      {
        path: ':id/edit',
        component: AddComponent,
        title: 'Edit Loan'
      },
      {
        path: 'loan-offers',
        component: LoanOffersComponent,
        title: 'Loan Offers'
      },
      {
        path: 'offers-accepted',
        component: OffersAcceptedComponent,
        title: 'Accepted Offers'
      }
    ]
  },

  // BANK MODULE
  {
    path: 'bank',
    component: AppLayoutComponent,
    canActivate: [authGuard],
    data: { roles: ['Bank'] },
    children: [

      {
        path: 'dashboard',
        component: FinancierDashboardComponent,
        title: 'Bank Dashboard'
      },

      {
        path: 'profile',
        component: ProfileComponent,
        title: 'Bank Profile'
      },

      {
        path: 'loan-list',
        component: FinancierLoanListComponent,
        title: 'Loan List'
      },
      {
        path: 'loan-details/:id',
        component: FinancierLoanDetailsComponent,
        title: 'Loan Details'
      },
      {
        path: 'loan-offers',
        component: FinancierLoanOffersComponent,
        title: 'Loan Offers'
      },
      {
        path: 'offers-accepted',
        component: FinancierOffersAcceptedComponent,
        title: 'Accepted Offers'
      }

    ]
  },

  // ADMIN MODULE
  {
    path: 'admin',
    component: AppLayoutComponent,
    canActivate: [authGuard],
    data: { roles: ['Admin'] },
    children: [

      {
        path: 'dashboard',
        component: AdminDashboardComponent,
        title: 'Admin Dashboard'
      },

      {
        path: 'exporters-list',
        component: ExportersComponent,
        title: 'Exporters List'
      },

      {
        path: 'financiers-list',
        component: FinanciersComponent,
        title: 'Financiers List'
      },

      {
        path: 'accepted-offers',
        component: AcceptedOffersComponent,
        title: 'Accepted Offers'
      }

    ]
  },

  // 404
  {
    path: '**',
    component: NotFoundComponent,
    title: 'Not Found'
  }

];