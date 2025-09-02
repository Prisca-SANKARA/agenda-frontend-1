// app.component.ts
import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MainLayoutComponent } from './components/layout/main-layout/main-layout';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    CommonModule
  ],
  
  templateUrl: './app.html',
  styleUrl: './app.scss'
  
})

export class AppComponent {
  protected readonly title = signal('agenda-collaboratif');
}