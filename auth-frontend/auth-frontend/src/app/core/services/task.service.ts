import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface Task {
  id: number;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  dueDate: string;
}

@Injectable({
  providedIn: 'root'
})
export class TaskService {

  private storageKey = 'authfrontend_tasks';

  private tasksSubject = new BehaviorSubject<Task[]>(
    JSON.parse(localStorage.getItem(this.storageKey) || '[]')
  );

  tasks$ = this.tasksSubject.asObservable();

  getTasks(): Task[] {
    return this.tasksSubject.value;
  }

  private saveTasks(tasks: Task[]) {
    localStorage.setItem(this.storageKey, JSON.stringify(tasks));
    this.tasksSubject.next(tasks);
  }

  addTask(task: Omit<Task, 'id'>) {
    const tasks = this.getTasks();

    const newTask: Task = {
      ...task,
      id: Date.now()
    };

    this.saveTasks([...tasks, newTask]);
  }

  updateTask(updatedTask: Task) {
    const tasks = this.getTasks().map(task =>
      task.id === updatedTask.id ? updatedTask : task
    );

    this.saveTasks(tasks);
  }

  deleteTask(id: number) {
    const tasks = this.getTasks().filter(task => task.id !== id);
    this.saveTasks(tasks);
  }
}