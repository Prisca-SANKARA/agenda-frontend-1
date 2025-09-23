import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { DashboardStats } from '../models/dashboard';
import { Event } from '../models/event';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private readonly apiUrl = 'http://localhost:8081/api/events';
  
  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };

  constructor(
    private readonly http: HttpClient,
    private readonly authService: AuthService
  ) {}

  getDashboardStats(): Observable<DashboardStats> {
    const userId = this.authService.getCurrentUserId() || 1;
    
    // Appels parallèles aux API pour récupérer les statistiques
    const todayCount$ = this.http.get<number>(`${this.apiUrl}/count/today?userId=${userId}`, this.httpOptions);
    const weekCount$ = this.http.get<number>(`${this.apiUrl}/count/week?userId=${userId}`, this.httpOptions);
    
    return new Observable<DashboardStats>(observer => {
      Promise.all([
        todayCount$.pipe(catchError(() => of(0))).toPromise(),
        weekCount$.pipe(catchError(() => of(0))).toPromise()
      ]).then(([todayEvents, weekEvents]) => {
        const stats: DashboardStats = {
          todayEvents: todayEvents || 0,
          weekEvents: weekEvents || 0,
          totalParticipants: 0, // Pas encore implémenté
          pendingInvitations: 0 // Pas encore implémenté
        };
        observer.next(stats);
        observer.complete();
      }).catch(error => {
        console.error('Erreur lors du chargement des statistiques:', error);
        // Valeurs par défaut en cas d'erreur
        observer.next({
          todayEvents: 0,
          weekEvents: 0,
          totalParticipants: 0,
          pendingInvitations: 0
        });
        observer.complete();
      });
    });
  }

  getRecentEvents(): Observable<Event[]> {
    const userId = this.authService.getCurrentUserId() || 1;
    
    return this.http.get<any[]>(`${this.apiUrl}/recent?userId=${userId}`, this.httpOptions).pipe(
      map(backendEvents => {
        console.log('Événements récents reçus:', backendEvents);
        return backendEvents.map(this.transformBackendToFrontend);
      }),
      catchError(error => {
        console.error('Erreur lors du chargement des événements récents:', error);
        return of([]);
      })
    );
  }

  getTodayEvents(): Observable<Event[]> {
    const userId = this.authService.getCurrentUserId() || 1;
    
    return this.http.get<any[]>(`${this.apiUrl}/today?userId=${userId}`, this.httpOptions).pipe(
      map(backendEvents => backendEvents.map(this.transformBackendToFrontend)),
      catchError(error => {
        console.error('Erreur lors du chargement des événements d\'aujourd\'hui:', error);
        return of([]);
      })
    );
  }

  getThisWeekEvents(): Observable<Event[]> {
    const userId = this.authService.getCurrentUserId() || 1;
    
    return this.http.get<any[]>(`${this.apiUrl}/week?userId=${userId}`, this.httpOptions).pipe(
      map(backendEvents => backendEvents.map(this.transformBackendToFrontend)),
      catchError(error => {
        console.error('Erreur lors du chargement des événements de la semaine:', error);
        return of([]);
      })
    );
  }

  // Transformation Backend vers Frontend
  private transformBackendToFrontend = (backendEvent: any): Event => {
    return {
      id: backendEvent.id,
      title: backendEvent.title,
      description: backendEvent.description,
      startDate: new Date(backendEvent.startDate),
      endDate: new Date(backendEvent.endDate),
      location: backendEvent.location,
      status: backendEvent.status,
      priority: backendEvent.priority,
      color: backendEvent.color || '#3b82f6',
      isAllDay: backendEvent.isAllDay || false,
      isRecurring: backendEvent.isRecurring || false,
      creatorId: backendEvent.creatorId || (backendEvent.creator ? backendEvent.creator.id : 1),
      participantCount: backendEvent.participantCount || 0
    };
  }
}