import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog } from '@angular/material/dialog';
import { EventService } from '../../../services/event';
import { Event, EventStatus } from '../../../models/event';
import { EventFormComponent } from '../event-form/event-form';

@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatMenuModule
  ],
  template: `
    <div class="event-list-container">
      <div class="list-header">
        <h2>Liste des événements</h2>
        <button mat-raised-button color="primary" (click)="createEvent()">
          <mat-icon>add</mat-icon>
          Nouveau
        </button>
      </div>

      <div class="events-grid" *ngIf="!isLoading">
        <mat-card *ngFor="let event of events" class="event-card">
          <mat-card-header>
            <mat-card-title>{{event.title}}</mat-card-title>
            <mat-card-subtitle>{{event.startDate | date:'short'}}</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <p *ngIf="event.description">{{event.description}}</p>
            <p *ngIf="event.location">
              <mat-icon>location_on</mat-icon>
              {{event.location}}
            </p>
          </mat-card-content>
          <mat-card-actions>
            <button mat-button (click)="editEvent(event)">Modifier</button>
            <button mat-button color="warn" (click)="deleteEvent(event)">Supprimer</button>
          </mat-card-actions>
        </mat-card>
      </div>

      <div *ngIf="isLoading" class="loading">
        <mat-icon>refresh</mat-icon>
        <p>Chargement...</p>
      </div>
    </div>
  `,
  styles: [`
    .event-list-container {
      padding: 20px;
    }
    .list-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }
    .events-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 20px;
    }
    .loading {
      text-align: center;
      padding: 40px;
    }
    .loading mat-icon {
      font-size: 48px;
      animation: spin 2s linear infinite;
    }
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
  `]
})
export class EventListComponent implements OnInit {
  events: Event[] = [];
  isLoading = true;

  constructor(
    private readonly eventService: EventService,
    private readonly router: Router,
    private readonly dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadEvents();
  }

  loadEvents(): void {
    this.eventService.getAllEvents().subscribe({
      next: (events) => {
        this.events = events;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur:', error);
        this.isLoading = false;
      }
    });
  }

  createEvent(): void {
    const dialogRef = this.dialog.open(EventFormComponent, {
      width: '600px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadEvents();
      }
    });
  }

  editEvent(event: Event): void {
    const dialogRef = this.dialog.open(EventFormComponent, {
      width: '600px',
      data: { event }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadEvents();
      }
    });
  }

  deleteEvent(event: Event): void {
    if (confirm(`Supprimer "${event.title}" ?`)) {
      this.eventService.deleteEvent(event.id!).subscribe({
        next: () => {
          this.loadEvents();
        },
        error: (error) => {
          console.error('Erreur suppression:', error);
        }
      });
    }
  }
}