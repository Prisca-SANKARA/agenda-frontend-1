import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { DashboardService } from '../../../services/dashboard';
import { EventService } from '../../../services/event';
import { DashboardStats } from '../../../models/dashboard';
import { Event, EventStatus } from '../../../models/event';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class DashboardComponent implements OnInit {
  
  // Stats cards (suppression de mail_outline comme demandé)
  statsCards = [
    { title: 'Événements aujourd\'hui', value: 0, icon: 'today', key: 'todayEvents' },
    { title: 'Événements cette semaine', value: 0, icon: 'event', key: 'weekEvents' },
    { title: 'Participants total', value: 0, icon: 'group', key: 'totalParticipants' }
  ];

  recentEvents: Event[] = [];
  isLoading = true;

  constructor(
    private readonly dashboardService: DashboardService,
    private readonly eventService: EventService,
    public readonly router: Router
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    // Charger les statistiques depuis le backend
    this.dashboardService.getDashboardStats().subscribe({
      next: (stats: DashboardStats) => {
        this.statsCards[0].value = stats.todayEvents;
        this.statsCards[1].value = stats.weekEvents;
        this.statsCards[2].value = stats.totalParticipants;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur backend:', error);
        // Données de fallback si backend non disponible
        this.statsCards[0].value = 3;
        this.statsCards[1].value = 12;
        this.statsCards[2].value = 25;
        this.isLoading = false;
      }
    });

    // Charger les événements récents
    this.dashboardService.getRecentEvents().subscribe({
      next: (events: Event[]) => {
        this.recentEvents = events;
      },
      error: (error) => {
        console.error('Erreur événements:', error);
        // Données de fallback
        this.recentEvents = [
          {
            id: 1,
            title: 'Réunion équipe développement',
            startDate: new Date(),
            endDate: new Date(),
            location: 'Salle A',
            status: EventStatus.SCHEDULED,
            creatorId: 1,
            isAllDay: false,
            isRecurring: false,
            priority: 'MEDIUM' as any,
            participantCount: 8
          },
          {
            id: 2,
            title: 'Formation Angular 20',
            startDate: new Date(Date.now() + 86400000),
            endDate: new Date(Date.now() + 86400000),
            status: EventStatus.SCHEDULED,
            creatorId: 1,
            isAllDay: false,
            isRecurring: false,
            priority: 'HIGH' as any,
            participantCount: 15
          },
          {
            id: 3,
            title: 'Présentation client',
            startDate: new Date(Date.now() + 432000000),
            endDate: new Date(Date.now() + 432000000),
            status: EventStatus.IN_PROGRESS,
            creatorId: 1,
            isAllDay: false,
            isRecurring: false,
            priority: 'URGENT' as any,
            participantCount: 5
          }
        ];
      }
    });
  }

  // Navigation vers création d'événement
  createEvent(): void {
    this.router.navigate(['/calendar']); // Mène au calendrier pour créer
  }

  // Navigation vers calendrier
  viewCalendar(): void {
    this.router.navigate(['/calendar']);
  }

  // Voir détail d'un événement
  viewEvent(eventId: number | undefined): void {
    if (eventId) {
      this.router.navigate(['/events', eventId]);
    }
  }

  // Formatage de date
  formatDate(date: Date | string): string {
    const eventDate = new Date(date);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    if (eventDate.toDateString() === today.toDateString()) {
      return `Aujourd'hui ${eventDate.toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'})}`;
    } else if (eventDate.toDateString() === tomorrow.toDateString()) {
      return `Demain ${eventDate.toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'})}`;
    } else {
      return eventDate.toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  }

  getStatusLabel(status: EventStatus): string {
    switch (status) {
      case EventStatus.SCHEDULED: return 'Confirmé';
      case EventStatus.IN_PROGRESS: return 'En attente';
      default: return 'Confirmé';
    }
  }

  getStatusClass(status: EventStatus): string {
    switch (status) {
      case EventStatus.SCHEDULED: return 'confirmed';
      case EventStatus.IN_PROGRESS: return 'pending';
      default: return 'confirmed';
    }
  }
}