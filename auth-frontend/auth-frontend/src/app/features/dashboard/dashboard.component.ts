
import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {

  private authService = inject(AuthService);
  private router = inject(Router);

  // AUTHENTICATION
  currentUser = this.authService.currentUser;
  isLoggedIn = this.authService.isLoggedIn;

  // USER ROLE
  isAdmin = this.authService.isAdmin;
  isUser = this.authService.isUser;

  // USER INFORMATION
  userName = computed(() =>
    this.currentUser()?.name || 'User'
  );

  userEmail = computed(() =>
    this.currentUser()?.email || ''
  );

  userRole = computed(() =>
    (this.currentUser()?.role || 'user').toUpperCase()
  );

  // ACCOUNT STATUS
  accountStatus = computed(() =>
    this.currentUser()?.isActive ? 'Active' : 'Inactive'
  );

  isAccountActive = computed(() =>
    !!this.currentUser()?.isActive
  );

  // NAVIGATION
  goToTasks(): void {
    this.router.navigate(['/tasks']);
  }

  goToProfile(): void {
    this.router.navigate(['/profile']);
  }

  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  // LOGOUT
  logout(): void {
    this.authService.logout();
  }

}
