
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';

interface Task {
  id: number;
  title: string;
  description: string;
  priority: string;
  status: string;
  dueDate: string;
  createdBy?: number;
  assignedTo?: number | null;
  creator?: {
    id: number;
    name: string;
    email: string;
  };
}

interface User {
  id: number;
  name: string;
  email: string;
}

interface ApiResponse<T> {
  success?: boolean;
  data?: T;
  tasks?: T;
  users?: T;
  message?: string;
}

@Component({
  selector: 'app-task',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './task.component.html',
  styleUrls: ['./task.component.css']
})
export class TaskComponent implements OnInit {

  private apiUrl = 'http://localhost:3000/api';

  tasks: Task[] = [];
  users: User[] = [];

  filterStatus = 'All';

  editing = false;
  loading = false;
  saving = false;

  errorMessage = '';
  successMessage = '';

  taskForm: Task = this.emptyTask();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadTasks();

    if (this.isAdmin) {
      this.loadUsers();
    }
  }

  // USER ROLE
  get isAdmin(): boolean {
  return this.authService.isAdmin();
}

get isUser(): boolean {
  return this.authService.isUser();
}

  // CURRENT USER ID
  get currentUserId(): number | null {
  return this.authService.currentUser()?.id ?? null;
}
  // CHECK TASK OWNERSHIP
  canEditOrDelete(task: Task): boolean {
    return this.isAdmin ||
      Number(task.createdBy) === this.currentUserId;
  }

  // EMPTY TASK FORM
  emptyTask(): Task {
    return {
      id: 0,
      title: '',
      description: '',
      priority: 'Medium',
      status: 'Pending',
      dueDate: '',
      assignedTo: null
    };
  }

  // EXTRACT API RESPONSE
  private extractArray<T>(
    response: unknown,
    key: 'tasks' | 'users'
  ): T[] {
    if (Array.isArray(response)) {
      return response as T[];
    }

    if (response && typeof response === 'object') {
      const result = response as ApiResponse<T[]>;

      if (Array.isArray(result[key])) {
        return result[key] as T[];
      }

      if (Array.isArray(result.data)) {
        return result.data;
      }

      if (
        result.data &&
        typeof result.data === 'object' &&
        !Array.isArray(result.data)
      ) {
        const nested = result.data as Record<string, unknown>;

        if (Array.isArray(nested[key])) {
          return nested[key] as T[];
        }
      }
    }

    return [];
  }

  // LOAD TASKS
  loadTasks(): void {
    this.loading = true;
    this.errorMessage = '';

    this.http.get<unknown>(`${this.apiUrl}/tasks`).subscribe({
      next: response => {
        this.tasks = this.extractArray<Task>(response, 'tasks');
        this.loading = false;
      },
      error: error => {
        console.error('Load tasks error:', error);
        this.errorMessage =
          error.error?.message || 'Unable to load tasks.';
        this.loading = false;
      }
    });
  }

  // LOAD USERS - ADMIN ONLY
  loadUsers(): void {
    if (!this.isAdmin) return;

    this.http.get<unknown>(`${this.apiUrl}/users`).subscribe({
      next: response => {
        this.users = this.extractArray<User>(response, 'users');
      },
      error: error => {
        console.error('Load users error:', error);
        this.errorMessage =
          error.error?.message || 'Unable to load users.';
      }
    });
  }

  // FILTER TASKS
  get filteredTasks(): Task[] {
    if (this.filterStatus === 'All') {
      return this.tasks;
    }

    return this.tasks.filter(
      task => task.status === this.filterStatus
    );
  }

  // GET ASSIGNED USER NAME
  getAssignedUserName(assignedTo?: number | null): string {
    if (!assignedTo) return 'Unassigned';

    const user = this.users.find(
      item => item.id === Number(assignedTo)
    );

    return user ? user.name : 'Unknown User';
  }

  // CREATE OR UPDATE TASK
  saveTask(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.taskForm.title.trim()) {
      this.errorMessage = 'Task title is required.';
      return;
    }

    if (this.saving) return;

    if (this.editing && !this.canEditOrDelete(this.taskForm)) {
      this.errorMessage = 'You are not authorized to edit this task.';
      return;
    }

    const taskData: {
      title: string;
      description: string;
      priority: string;
      status: string;
      dueDate: string | null;
      assignedTo?: number | null;
    } = {
      title: this.taskForm.title.trim(),
      description: this.taskForm.description,
      priority: this.taskForm.priority,
      status: this.taskForm.status,
      dueDate: this.taskForm.dueDate || null
    };

    if (this.isAdmin) {
      taskData.assignedTo = this.taskForm.assignedTo
        ? Number(this.taskForm.assignedTo)
        : null;
    }

    this.saving = true;

    const id = this.taskForm.id;

    const request = this.editing
      ? this.http.patch(`${this.apiUrl}/tasks/${id}`, taskData)
      : this.http.post(`${this.apiUrl}/tasks`, taskData);

    request.subscribe({
      next: () => {
        this.successMessage = this.editing
          ? 'Task updated successfully!'
          : 'Task created successfully!';

        this.resetForm();
        this.loadTasks();
        this.saving = false;
      },
      error: error => {
        console.error('Save task error:', error);

        this.errorMessage =
          error.error?.message || 'Failed to save task.';

        this.saving = false;
      }
    });
  }

  // EDIT TASK
  editTask(task: Task): void {
    if (!this.canEditOrDelete(task)) {
      this.errorMessage = 'You are not authorized to edit this task.';
      return;
    }

    this.taskForm = {
      ...task,
      dueDate: task.dueDate
        ? task.dueDate.substring(0, 10)
        : '',
      assignedTo: task.assignedTo
        ? Number(task.assignedTo)
        : null
    };

    this.editing = true;
    this.errorMessage = '';
    this.successMessage = '';

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  // DELETE TASK
  deleteTask(id: number): void {
    const task = this.tasks.find(item => item.id === id);

    if (!task || !this.canEditOrDelete(task)) {
      this.errorMessage = 'You are not authorized to delete this task.';
      return;
    }

    if (!confirm('Are you sure you want to delete this task?')) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.http.delete(`${this.apiUrl}/tasks/${id}`).subscribe({
      next: () => {
        this.successMessage = 'Task deleted successfully!';
        this.loadTasks();
      },
      error: error => {
        console.error('Delete task error:', error);
        this.errorMessage =
          error.error?.message || 'Failed to delete task.';
      }
    });
  }

  // UPDATE TASK STATUS
  updateStatus(task: Task, status: string): void {
    const previousStatus = task.status;

    task.status = status;

    this.http.patch(
      `${this.apiUrl}/tasks/${task.id}/status`,
      { status }
    ).subscribe({
      next: () => {
        this.successMessage = 'Task status updated successfully!';
        this.errorMessage = '';
      },
      error: error => {
        console.error('Update status error:', error);

        task.status = previousStatus;

        this.errorMessage =
          error.error?.message || 'Failed to update task status.';
      }
    });
  }

  // RESET FORM
  resetForm(): void {
    this.taskForm = this.emptyTask();
    this.editing = false;
    this.errorMessage = '';
  }
}
