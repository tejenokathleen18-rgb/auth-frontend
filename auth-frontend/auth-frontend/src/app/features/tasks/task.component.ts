
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface Task {
  id: number;
  title: string;
  description: string;
  priority: string;
  status: string;
  dueDate: string | null;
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

@Component({
  selector: 'app-task',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: ''
})
export class TaskComponent implements OnInit {

  private http = inject(HttpClient);

  apiUrl = 'http://localhost:3000/api';

  tasks: Task[] = [];
  users: User[] = [];

  isAdmin = false;
  loading = false;
  editing = false;

  successMessage = '';
  errorMessage = '';

  filterStatus = 'All';

  taskForm: any = this.emptyTask();

  ngOnInit(): void {
    this.loadTasks();
    this.loadUsers();
  }

  emptyTask() {
    return {
      id: null,
      title: '',
      description: '',
      priority: 'Medium',
      status: 'Pending',
      dueDate: '',
      assignedTo: null
    };
  }

  // LOAD TASKS
  loadTasks(): void {
    this.http.get<any>(`${this.apiUrl}/tasks`).subscribe({
      next: (response) => {
        this.tasks = response?.tasks ??
          response?.data?.tasks ??
          response?.data ??
          [];

        if (!Array.isArray(this.tasks)) {
          this.tasks = [];
        }
      },
      error: (error) => {
        console.error('Load tasks error:', error);
        this.errorMessage =
          error?.error?.message || 'Failed to load tasks.';
      }
    });
  }

  // LOAD USERS FOR ADMIN ASSIGNMENT
  loadUsers(): void {
    this.http.get<any>(`${this.apiUrl}/users?limit=100`).subscribe({
      next: (response) => {
        const result = response?.data?.data ??
          response?.data ??
          response;

        this.users = Array.isArray(result)
          ? result
          : result?.users ?? result?.items ?? [];
      },
      error: (error) => {
        console.error('Load users error:', error);
      }
    });
  }

  // CREATE OR UPDATE TASK
  saveTask(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.taskForm.title.trim()) {
      this.errorMessage = 'Task title is required.';
      return;
    }

    const payload: any = {
      title: this.taskForm.title.trim(),
      description: this.taskForm.description || '',
      priority: this.taskForm.priority,
      status: this.taskForm.status,
      dueDate: this.taskForm.dueDate || null
    };

    if (this.isAdmin) {
      payload.assignedTo = this.taskForm.assignedTo
        ? Number(this.taskForm.assignedTo)
        : null;
    }

    this.loading = true;

    const request = this.editing
      ? this.http.put(
          `${this.apiUrl}/tasks/${this.taskForm.id}`,
          payload
        )
      : this.http.post(
          `${this.apiUrl}/tasks`,
          payload
        );

    request.subscribe({
      next: (response: any) => {
        this.loading = false;
        this.successMessage =
          response?.message || 'Task saved successfully!';

        this.editing = false;
        this.taskForm = this.emptyTask();
        this.loadTasks();
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage =
          error?.error?.message || 'Failed to save task.';

        console.error('Save task error:', error);
      }
    });
  }

  // EDIT TASK
  editTask(task: Task): void {
    this.editing = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.taskForm = {
      ...task,
      dueDate: task.dueDate
        ? task.dueDate.substring(0, 10)
        : ''
    };
  }

  // DELETE TASK
  deleteTask(id: number): void {
    if (!confirm('Are you sure you want to delete this task?')) {
      return;
    }

    this.http.delete(`${this.apiUrl}/tasks/${id}`).subscribe({
      next: () => {
        this.successMessage = 'Task deleted successfully!';
        this.loadTasks();
      },
      error: (error) => {
        this.errorMessage =
          error?.error?.message || 'Failed to delete task.';
      }
    });
  }

  // UPDATE TASK STATUS
  updateStatus(task: Task, status: string): void {
    this.http.patch(
      `${this.apiUrl}/tasks/${task.id}/status`,
      { status }
    ).subscribe({
      next: () => {
        task.status = status;
        this.successMessage = 'Task status updated!';
      },
      error: (error) => {
        this.errorMessage =
          error?.error?.message || 'Failed to update status.';
        this.loadTasks();
      }
    });
  }

  // CANCEL EDIT
  cancelEdit(): void {
    this.editing = false;
    this.taskForm = this.emptyTask();
    this.errorMessage = '';
    this.successMessage = '';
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
}
