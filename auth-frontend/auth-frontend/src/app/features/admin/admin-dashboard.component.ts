
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="admin-container">
      <header class="admin-header">
        <h1>TaskFlow Admin</h1>
        <button (click)="logout()">Logout</button>
      </header>

      <section class="welcome">
        <h2>Welcome, {{ auth.currentUser()?.name || 'Admin' }}!</h2>
        <p>Manage users, tasks, and your application.</p>
      </section>

      <section class="admin-cards">
        <a routerLink="/tasks" class="admin-card">
          <h3>Task Management</h3>
          <p>Create, edit, assign, and monitor tasks.</p>
          <span>Manage Tasks →</span>
        </a>

        <a routerLink="/admin/users" class="admin-card">
          <h3>User Management</h3>
          <p>View and manage registered users.</p>
          <span>Manage Users →</span>
        </a>

        <a routerLink="/dashboard" class="admin-card">
          <h3>User Dashboard</h3>
          <p>Open the standard dashboard.</p>
          <span>View Dashboard →</span>
        </a>
      </section>
    </div>
  `,
  styles: [`
    .admin-container {
      min-height: 100vh;
      padding: 30px;
      background: #f7f5fc;
      font-family: Arial, sans-serif;
    }

    .admin-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: white;
      padding: 20px;
      border-radius: 14px;
    }

    .admin-header h1 {
      color: #7c3aed;
    }

    button {
      background: #7c3aed;
      color: white;
      border: none;
      padding: 12px 22px;
      border-radius: 8px;
      cursor: pointer;
    }

    .welcome {
      margin: 30px 0;
      padding: 35px;
      border-radius: 16px;
      background: linear-gradient(120deg, #ddd6fe, #f3e8ff);
      color: #4c1d95;
    }

    .admin-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 20px;
    }

    .admin-card {
      display: block;
      padding: 25px;
      background: white;
      border-radius: 14px;
      text-decoration: none;
      color: #333;
      box-shadow: 0 4px 15px #0000000d;
    }

    .admin-card h3 {
      color: #7c3aed;
    }

    .admin-card span {
      display: inline-block;
      margin-top: 15px;
      color: #7c3aed;
      font-weight: bold;
    }
  `]
})
export class AdminDashboardComponent {
  auth = inject(AuthService);

  logout(): void {
    this.auth.logout();
  }
}
