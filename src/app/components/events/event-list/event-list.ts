import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { EventService } from '../../../services/event';
import { AuthService } from '../../../services/auth';
import { Event } from '../../../models/event';
import { EventFormComponent } from '../event-form/event-form';

@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule
  ],
  templateUrl: './event-list.html',
  styleUrl: './event-list.scss'
})
export class EventListComponent implements OnInit {
  events: Event[] = [];
  isLoading = true;

  constructor(
    private readonly eventService: EventService,
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly dialog: MatDialog,
    private readonly snackBar: MatSnackBar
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
        console.error('Erreur chargement événements:', error);
        this.isLoading = false;
        this.snackBar.open('Erreur lors du chargement des événements', 'Fermer', {
          duration: 3000
        });
      }
    });
  }

  createEvent(): void {
    const dialogRef = this.dialog.open(EventFormComponent, {
      width: '600px',
      data: { date: new Date() }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadEvents(); // Recharger la liste
        this.snackBar.open('Événement créé avec succès!', 'Fermer', {
          duration: 3000
        });
      }
    });
  }

  onEventClick(event: Event): void {
    // Navigation vers les détails de l'événement
    this.router.navigate(['/events', event.id]);
  }

  onEditEvent(event: Event): void {
    const dialogRef = this.dialog.open(EventFormComponent, {
      width: '600px',
      data: { event }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadEvents();
        this.snackBar.open('Événement modifié avec succès!', 'Fermer', {
          duration: 3000
        });
      }
    });
  }

  onDeleteEvent(event: Event): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer l'événement "${event.title}" ?`)) {
      this.eventService.deleteEvent(event.id!).subscribe({
        next: () => {
          this.loadEvents();
          this.snackBar.open('Événement supprimé avec succès!', 'Fermer', {
            duration: 3000
          });
        },
        error: (error) => {
          console.error('Erreur suppression:', error);
          this.snackBar.open('Erreur lors de la suppression', 'Fermer', {
            duration: 3000
          });
        }
      });
    }
  }

  formatDate(date: Date | string): string {
    const eventDate = new Date(date);
    return eventDate.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'SCHEDULED': return 'Planifié';
      case 'IN_PROGRESS': return 'En cours';
      case 'COMPLETED': return 'Terminé';
      case 'CANCELLED': return 'Annulé';
      default: return status;
    }
  }

  getStatusClass(status: string): string {
    return `status-${status.toLowerCase().replace('_', '-')}`;
  }

  getPriorityClass(priority: string): string {
    return `priority-${priority.toLowerCase()}`;
  }

  getCurrentUserName(): string {
    return this.authService.getCurrentUserInfo();
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}