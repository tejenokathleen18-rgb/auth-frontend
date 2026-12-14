
import { Routes } from '@angular/router';
import { AdminDashboardComponent } from './features/admin/admin-dashboard.component';

export const routes: Routes = [

  // AUTHENTICATION
  {
    path: 'auth',
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./features/auth/login/login.component')
            .then(m => m.LoginComponent)
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./features/auth/register/register.component')
            .then(m => m.RegisterComponent)
      },
      {
        path: 'forgot-password',
        loadComponent: () =>
          import('./features/auth/forgot-password/forgot-password.component')
            .then(m => m.ForgotPasswordComponent)
      },
      {
        path: 'reset-password',
        loadComponent: () =>
          import('./features/auth/reset-password/reset-password.component')
            .then(m => m.ResetPasswordComponent)
      }
    ]
  },

  // EMAIL VERIFICATION
  {
    path: 'verify-email',
    loadComponent: () =>
      import('./features/auth/verify-email/verify-email.component')
        .then(m => m.VerifyEmailComponent)
  },

  // USER DASHBOARD
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component')
        .then(m => m.DashboardComponent)
  },

  // TASK MANAGEMENT
  {
    path: 'tasks',
    redirectTo: 'tasks/list',
    pathMatch: 'full'
  },

  // ADMIN DASHBOARD
  {
    path: 'admin/dashboard',
    component: AdminDashboardComponent
  },

  // ADMIN USER MANAGEMENT
  {
    path: 'admin/users',
    loadComponent: () =>
      import('./features/admin/users/admin-users.component')
        .then(m => m.AdminUsersComponent)
  },

  // DEFAULT ROUTE
  {
    path: '',
    redirectTo: 'auth/login',
    pathMatch: 'full'
  },

  // UNKNOWN ROUTE
  {
    path: '**',
    redirectTo: 'auth/login'
  }

];
