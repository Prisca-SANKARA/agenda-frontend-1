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
import { AuthService } from '../../../services/auth';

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
  public get authService(): AuthService {
    return this._authService;
  }
  
  // Stats cards avec format français
  statsCards = [
    { value: 0, icon: "Aujourd'hui", key: 'todayEvents' },
    { value: 0, icon: 'Cette semaine', key: 'weekEvents' }
  ];

  recentEvents: Event[] = [];
  isLoading = true;

  constructor(
    private readonly dashboardService: DashboardService,
    private readonly eventService: EventService,
    public readonly router: Router,
    private readonly _authService: AuthService 
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.isLoading = true;
    
    // Charger les statistiques depuis le backend
    this.dashboardService.getDashboardStats().subscribe({
      next: (stats: DashboardStats) => {
        this.statsCards[0].value = stats.todayEvents;
        this.statsCards[1].value = stats.weekEvents;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des statistiques:', error);
        this.statsCards[0].value = 0;
        this.statsCards[1].value = 0;
        this.isLoading = false;
      }
    });

    // Charger les événements récents
    this.dashboardService.getRecentEvents().subscribe({
      next: (events: Event[]) => {
        this.recentEvents = events.filter(event => 
          event.status === EventStatus.SCHEDULED || 
          event.status === EventStatus.ONGOING ||
          event.status === EventStatus.IN_PROGRESS
        );
      },
      error: (error) => {
        console.error('Erreur lors du chargement des événements récents:', error);
        this.recentEvents = [];
      }
    });
  }

  // Navigation vers création d'événement
  createEvent(): void {
    this.router.navigate(['/calendar']);
  }

  // Obtenir le nom de l'utilisateur connecté
  getCurrentUserName(): string {
    return this.authService.getCurrentUserInfo();
  }

  // Déconnexion
  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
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

  // Formatage de date au format français (dd/MM/yyyy) - CORRIGÉ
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

  // AJOUT DES MÉTHODES MANQUANTES
  getStatusLabel(status: EventStatus): string {
    switch (status) {
      case EventStatus.SCHEDULED: return 'Confirmé';
      case EventStatus.ONGOING: return 'En cours';
      case EventStatus.COMPLETED: return 'Terminé';
      case EventStatus.IN_PROGRESS: return 'En attente';
      case EventStatus.DRAFT: return 'Brouillon';
      case EventStatus.CANCELLED: return 'Annulé';
      default: return 'Confirmé';
    }
  }

  getStatusClass(status: EventStatus): string {
    switch (status) {
      case EventStatus.SCHEDULED: return 'confirmed';
      case EventStatus.ONGOING: return 'ongoing';
      case EventStatus.COMPLETED: return 'completed';
      case EventStatus.IN_PROGRESS: return 'pending';
      case EventStatus.DRAFT: return 'draft';
      case EventStatus.CANCELLED: return 'cancelled';
      default: return 'confirmed';
    }
  }
}