
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';

interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'user';
  age?: number | null;
  isActive: boolean;
  isVerified: boolean;
  createdAt?: string;
}

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="page-container">

      <header class="top-header">
        <div>
          <h1>TaskFlow Admin</h1>
          <p>User Management</p>
        </div>

        <a routerLink="/admin/dashboard" class="back-button">
          Back to Dashboard
        </a>
      </header>

      <section class="page-heading">
        <div>
          <h2>Manage Users</h2>
          <p>Create and manage User and Admin accounts.</p>
        </div>

        <button class="primary-button" (click)="openCreateForm()">
          + Create Account
        </button>
      </section>

      <div class="message success" *ngIf="successMessage">
        {{ successMessage }}
      </div>

      <div class="message error" *ngIf="errorMessage">
        {{ errorMessage }}
      </div>

      <!-- CREATE / EDIT FORM -->
      <section class="form-card" *ngIf="showForm">

        <h3>{{ editing ? 'Edit Account' : 'Create New Account' }}</h3>

        <form (ngSubmit)="saveUser()" #userForm="ngForm">

          <div class="form-grid">

            <div class="form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                [(ngModel)]="form.name"
                required
                minlength="2"
                placeholder="Enter full name">
            </div>

            <div class="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                [(ngModel)]="form.email"
                required
                email
                placeholder="Enter email address">
            </div>

            <div class="form-group" *ngIf="!editing">
              <label>Password</label>
              <input
                type="password"
                name="password"
                [(ngModel)]="form.password"
                required
                minlength="8"
                placeholder="At least 8 characters">
            </div>

            <div class="form-group">
              <label>Age (optional)</label>
              <input
                type="number"
                name="age"
                [(ngModel)]="form.age"
                min="1"
                max="120"
                placeholder="Enter age">
            </div>

            <div class="form-group" *ngIf="!editing">
              <label>Account Role</label>
              <select name="role" [(ngModel)]="form.role" required>
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </div>

          </div>

          <div class="form-actions">
            <button
              type="submit"
              class="primary-button"
              [disabled]="saving || userForm.invalid">
              {{ saving ? 'Saving...' : (editing ? 'Update Account' : 'Create Account') }}
            </button>

            <button
              type="button"
              class="cancel-button"
              (click)="closeForm()">
              Cancel
            </button>
          </div>

        </form>
      </section>

      <!-- USERS TABLE -->
      <section class="table-card">

        <div class="table-heading">
          <h3>Registered Accounts</h3>

          <button
            class="refresh-button"
            (click)="loadUsers()"
            [disabled]="loading">
            Refresh
          </button>
        </div>

        <div *ngIf="loading" class="empty-state">
          Loading users...
        </div>

        <div class="table-wrapper" *ngIf="!loading">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Verified</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              <tr *ngFor="let user of users">
                <td>{{ user.id }}</td>
                <td>{{ user.name }}</td>
                <td>{{ user.email }}</td>

                <td>
                  <span
                    class="role-badge"
                    [class.admin-role]="user.role === 'admin'">
                    {{ user.role }}
                  </span>
                </td>

                <td>
                  <span
                    class="status-badge"
                    [class.active]="user.isActive"
                    [class.inactive]="!user.isActive">
                    {{ user.isActive ? 'Active' : 'Inactive' }}
                  </span>
                </td>

                <td>
                  {{ user.isVerified ? 'Verified' : 'Pending' }}
                </td>

                <td class="actions">
                  <button
                    class="edit-button"
                    (click)="editUser(user)">
                    Edit
                  </button>

                  <button
                    class="status-button"
                    (click)="toggleStatus(user)">
                    {{ user.isActive ? 'Deactivate' : 'Activate' }}
                  </button>

                  <button
                    class="delete-button"
                    (click)="deleteUser(user)">
                    Delete
                  </button>
                </td>
              </tr>

              <tr *ngIf="users.length === 0">
                <td colspan="7" class="empty-state">
                  No users found.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

      </section>
    </div>
  `,

  styles: [`
    * {
      box-sizing: border-box;
    }

    .page-container {
      min-height: 100vh;
      padding: 30px;
      background: #f7f5fc;
      font-family: Arial, sans-serif;
      color: #333;
    }

    .top-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: white;
      padding: 20px 25px;
      border-radius: 14px;
      box-shadow: 0 4px 15px #00000008;
    }

    .top-header h1 {
      margin: 0;
      color: #7c3aed;
    }

    .top-header p {
      margin-bottom: 0;
      color: #777;
    }

    .back-button {
      text-decoration: none;
      background: #ede9fe;
      color: #6d28d9;
      padding: 11px 18px;
      border-radius: 8px;
      font-weight: bold;
    }

    .page-heading {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 15px;
      margin: 30px 0 20px;
    }

    .page-heading h2 {
      color: #4c1d95;
      margin-bottom: 5px;
    }

    .page-heading p {
      color: #777;
      margin-top: 0;
    }

    button {
      border: none;
      border-radius: 8px;
      padding: 11px 16px;
      cursor: pointer;
      font-weight: bold;
    }

    button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .primary-button {
      background: #7c3aed;
      color: white;
    }

    .form-card,
    .table-card {
      background: white;
      border-radius: 14px;
      padding: 25px;
      margin-bottom: 25px;
      box-shadow: 0 4px 15px #00000008;
    }

    .form-card h3,
    .table-heading h3 {
      color: #4c1d95;
      margin-top: 0;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 18px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    label {
      font-weight: bold;
      color: #555;
    }

    input,
    select {
      padding: 12px;
      border: 1px solid #ddd6fe;
      border-radius: 8px;
      outline: none;
      font-size: 14px;
      width: 100%;
    }

    input:focus,
    select:focus {
      border-color: #8b5cf6;
    }

    .form-actions {
      display: flex;
      gap: 10px;
      margin-top: 22px;
    }

    .cancel-button {
      background: #eee;
      color: #444;
    }

    .table-heading {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .refresh-button {
      background: #ede9fe;
      color: #6d28d9;
    }

    .table-wrapper {
      width: 100%;
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 15px;
      min-width: 850px;
    }

    th,
    td {
      text-align: left;
      padding: 14px 12px;
      border-bottom: 1px solid #eee;
      font-size: 14px;
    }

    th {
      background: #f5f3ff;
      color: #5b21b6;
    }

    .role-badge,
    .status-badge {
      display: inline-block;
      padding: 5px 10px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: bold;
      background: #ede9fe;
      color: #6d28d9;
    }

    .admin-role {
      background: #7c3aed;
      color: white;
    }

    .active {
      background: #dcfce7;
      color: #15803d;
    }

    .inactive {
      background: #fee2e2;
      color: #b91c1c;
    }

    .actions {
      display: flex;
      gap: 6px;
    }

    .edit-button {
      background: #ede9fe;
      color: #6d28d9;
    }

    .status-button {
      background: #fef3c7;
      color: #92400e;
    }

    .delete-button {
      background: #fee2e2;
      color: #b91c1c;
    }

    .message {
      padding: 13px;
      border-radius: 8px;
      margin-bottom: 15px;
    }

    .success {
      background: #dcfce7;
      color: #166534;
    }

    .error {
      background: #fee2e2;
      color: #991b1b;
    }

    .empty-state {
      text-align: center;
      padding: 25px;
      color: #888;
    }

    @media (max-width: 650px) {
      .page-container {
        padding: 15px;
      }

      .form-grid {
        grid-template-columns: 1fr;
      }

      .page-heading {
        align-items: flex-start;
        flex-direction: column;
      }

      .top-header {
        gap: 15px;
        flex-wrap: wrap;
      }
    }
  `]
})

export class AdminUsersComponent implements OnInit {

  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:3000/api/users';

  users: AdminUser[] = [];

  loading = false;
  saving = false;
  editing = false;
  showForm = false;

  successMessage = '';
  errorMessage = '';

  editingId: number | null = null;

  form = this.emptyForm();

  ngOnInit(): void {
    this.loadUsers();
  }

  emptyForm() {
    return {
      name: '',
      email: '',
      password: '',
      age: null as number | null,
      role: 'user' as 'admin' | 'user'
    };
  }

  loadUsers(): void {
    this.loading = true;
    this.errorMessage = '';

    this.http.get<any>(this.apiUrl, {
      params: {
        page: '1',
        limit: '100'
      }
    }).subscribe({
      next: response => {
        const result =
          response?.data?.data ??
          response?.data ??
          response;

        const list = Array.isArray(result)
          ? result
          : result?.users ?? result?.items ?? result?.data ?? [];

        this.users = Array.isArray(list) ? list : [];
        this.loading = false;
      },
      error: error => {
        this.loading = false;
        this.errorMessage =
          error?.error?.message || 'Failed to load users.';
      }
    });
  }

  openCreateForm(): void {
    this.editing = false;
    this.editingId = null;
    this.form = this.emptyForm();
    this.showForm = true;
    this.clearMessages();
  }

  closeForm(): void {
    this.showForm = false;
    this.editing = false;
    this.editingId = null;
    this.form = this.emptyForm();
  }

  editUser(user: AdminUser): void {
    this.editing = true;
    this.editingId = user.id;

    this.form = {
      name: user.name,
      email: user.email,
      password: '',
      age: user.age ?? null,
      role: user.role
    };

    this.showForm = true;
    this.clearMessages();
  }

  saveUser(): void {
    this.clearMessages();

    if (!this.form.name.trim() || !this.form.email.trim()) {
      this.errorMessage = 'Name and email are required.';
      return;
    }

    if (!this.editing && this.form.password.length < 8) {
      this.errorMessage = 'Password must be at least 8 characters.';
      return;
    }

    this.saving = true;

    if (this.editing && this.editingId !== null) {
      const payload = {
        name: this.form.name.trim(),
        email: this.form.email.trim(),
        age: this.form.age
      };

      this.http.put(
        `${this.apiUrl}/${this.editingId}`,
        payload
      ).subscribe({
        next: () => {
          this.saving = false;
          this.successMessage = 'Account updated successfully.';
          this.closeForm();
          this.loadUsers();
        },
        error: error => this.handleSaveError(error)
      });

    } else {
      const payload = {
        name: this.form.name.trim(),
        email: this.form.email.trim(),
        password: this.form.password,
        age: this.form.age,
        role: this.form.role
      };

      this.http.post(this.apiUrl, payload).subscribe({
        next: () => {
          this.saving = false;
          this.successMessage = 'Account created successfully.';
          this.closeForm();
          this.loadUsers();
        },
        error: error => this.handleSaveError(error)
      });
    }
  }

  toggleStatus(user: AdminUser): void {
    this.clearMessages();

    const action = user.isActive ? 'deactivate' : 'activate';

    if (!confirm(`Are you sure you want to ${action} ${user.name}?`)) {
      return;
    }

    this.http.patch(
      `${this.apiUrl}/${user.id}/status`,
      { isActive: !user.isActive }
    ).subscribe({
      next: () => {
        this.successMessage = `Account ${action}d successfully.`;
        this.loadUsers();
      },
      error: error => {
        this.errorMessage =
          error?.error?.message || 'Failed to update account status.';
      }
    });
  }

  deleteUser(user: AdminUser): void {
    this.clearMessages();

    if (!confirm(`Are you sure you want to delete ${user.name}?`)) {
      return;
    }

    this.http.delete(`${this.apiUrl}/${user.id}`).subscribe({
      next: () => {
        this.successMessage = 'Account deleted successfully.';
        this.loadUsers();
      },
      error: error => {
        this.errorMessage =
          error?.error?.message || 'Failed to delete account.';
      }
    });
  }

  private handleSaveError(error: any): void {
    this.saving = false;
    this.errorMessage =
      error?.error?.message || 'Failed to save account.';
  }

  private clearMessages(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }
}
