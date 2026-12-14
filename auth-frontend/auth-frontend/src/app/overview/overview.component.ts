import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Task {
  status: string;
}

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="overview">
      <h2>Task Overview</h2>
      <p>Total tasks: {{ totalTasks }}</p>
      <p>Completed: {{ completedTasks }}</p>
      <p>Pending: {{ pendingTasks }}</p>
      <p>In progress: {{ inProgressTasks }}</p>
    </section>
  `
})
export class OverviewComponent {

  @Input() tasks: Task[] = [];

  get totalTasks() {
    return this.tasks.length;
  }

  get completedTasks() {
    return this.tasks.filter(t => t.status === 'Completed').length;
  }

  get pendingTasks() {
    return this.tasks.filter(t => t.status === 'Pending').length;
  }

  get inProgressTasks() {
    return this.tasks.filter(t => t.status === 'In Progress').length;
  }
}