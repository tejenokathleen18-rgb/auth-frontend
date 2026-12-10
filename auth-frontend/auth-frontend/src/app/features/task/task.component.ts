
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface Task {
  id: number;
  title: string;
  description: string;
  priority: string;
  status: string;
  dueDate: string;
  assignedTo?: number;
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
  errorMessage = '';

  taskForm: Task = this.emptyTask();

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadTasks();
    this.loadUsers();
  }

  emptyTask(): Task {
    return {
      id: 0,
      title: '',
      description: '',
      priority: 'Medium',
      status: 'Pending',
      dueDate: '',
      assignedTo: undefined
    };
  }

  loadTasks(): void {
    this.loading = true;

    this.http.get<Task[]>(`${this.apiUrl}/tasks`).subscribe({
      next: (data) => {
        this.tasks = data;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load tasks.';
        this.loading = false;
      }
    });
  }

  loadUsers(): void {
    this.http.get<User[]>(`${this.apiUrl}/users`).subscribe({
      next: (data) => this.users = data,
      error: () => console.error('Unable to load users.')
    });
  }

  get filteredTasks(): Task[] {
    if (this.filterStatus === 'All') {
      return this.tasks;
    }

    return this.tasks.filter(
      task => task.status === this.filterStatus
    );
  }

  saveTask(): void {
    if (!this.taskForm.title.trim()) {
      this.errorMessage = 'Task title is required.';
      return;
    }

    const { id, ...taskData } = this.taskForm;

    if (this.editing) {
      this.http.put(
        `${this.apiUrl}/tasks/${id}`,
        taskData
      ).subscribe({
        next: () => {
          this.resetForm();
          this.loadTasks();
        },
        error: () => {
          this.errorMessage = 'Failed to update task.';
        }
      });

    } else {
      this.http.post(
        `${this.apiUrl}/tasks`,
        taskData
      ).subscribe({
        next: () => {
          this.resetForm();
          this.loadTasks();
        },
        error: () => {
          this.errorMessage = 'Failed to create task.';
        }
      });
    }
  }

  editTask(task: Task): void {
    this.taskForm = {
      ...task,
      dueDate: task.dueDate
        ? task.dueDate.substring(0, 10)
        : ''
    };

    this.editing = true;
    this.errorMessage = '';
  }

  deleteTask(id: number): void {
    if (!confirm('Are you sure you want to delete this task?')) {
      return;
    }

    this.http.delete(`${this.apiUrl}/tasks/${id}`).subscribe({
      next: () => this.loadTasks(),
      error: () => {
        this.errorMessage = 'Failed to delete task.';
      }
    });
  }

  updateStatus(task: Task, status: string): void {
    this.http.patch(
      `${this.apiUrl}/tasks/${task.id}/status`,
      { status }
    ).subscribe({
      next: () => {
        task.status = status;
      },
      error: () => {
        this.errorMessage = 'Failed to update task status.';
      }
    });
  }

  resetForm(): void {
    this.taskForm = this.emptyTask();
    this.editing = false;
    this.errorMessage = '';
  }

}
