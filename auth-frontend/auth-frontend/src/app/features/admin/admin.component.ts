
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
}

interface Task {
  id: number;
  title: string;
  status: string;
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {

  private apiUrl = 'http://localhost:3000/api';

  users: User[] = [];
  tasks: Task[] = [];

  loading = false;
  errorMessage = '';
  successMessage = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadUsers();
    this.loadTasks();
  }

  loadUsers(): void {
    this.loading = true;

    this.http.get<User[]>(`${this.apiUrl}/users`).subscribe({
      next: (data) => {
        this.users = data;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load users.';
        this.loading = false;
      }
    });
  }

  loadTasks(): void {
    this.http.get<Task[]>(`${this.apiUrl}/tasks`).subscribe({
      next: (data) => this.tasks = data,
      error: () => console.error('Unable to load tasks.')
    });
  }

  get totalUsers(): number {
    return this.users.length;
  }

  get totalAdmins(): number {
    return this.users.filter(
      user => user.role?.toLowerCase() === 'admin'
    ).length;
  }

  get totalTasks(): number {
    return this.tasks.length;
  }

  get completedTasks(): number {
    return this.tasks.filter(
      task => task.status === 'Done'
    ).length;
  }

  changeRole(user: User, role: string): void {
    this.http.patch(
      `${this.apiUrl}/users/${user.id}/role`,
      { role }
    ).subscribe({
      next: () => {
        user.role = role;
        this.successMessage = 'User role updated successfully.';
      },
      error: () => {
        this.errorMessage = 'Failed to update user role.';
      }
    });
  }

  toggleUserStatus(user: User): void {
    const isActive = !user.isActive;

    this.http.patch(
      `${this.apiUrl}/users/${user.id}/status`,
      { isActive }
    ).subscribe({
      next: () => {
        user.isActive = isActive;
        this.successMessage = 'User status updated.';
      },
      error: () => {
        this.errorMessage = 'Failed to update user status.';
      }
    });
  }

}
