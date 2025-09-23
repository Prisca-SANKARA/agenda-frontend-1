import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { Event } from '../models/event';
import { map, catchError } from 'rxjs/operators';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class EventService {
  private readonly apiUrl = 'http://localhost:8081/api/events';
  private readonly eventsSubject = new BehaviorSubject<Event[]>([]);
  public events$ = this.eventsSubject.asObservable();

  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };

  constructor(
    private readonly http: HttpClient,
    private readonly authService: AuthService
  ) {
    // Charger les événements seulement si l'utilisateur est connecté
    if (this.authService.isLoggedIn()) {
      this.loadEvents();
    }
  }

  private getCurrentUserId(): number {
    const userId = this.authService.getCurrentUserId();
    if (!userId) {
      throw new Error('Utilisateur non connecté');
    }
    return userId;
  }

  loadEvents(): void {
    if (!this.authService.isLoggedIn()) {
      this.eventsSubject.next([]);
      return;
    }

    this.getAllEvents().subscribe({
      next: (events: Event[]) => {
        this.eventsSubject.next(events);
      },
      error: (error: any) => {
        console.error('Erreur chargement événements:', error);
        this.eventsSubject.next([]);
      }
    });
  }

  getAllEvents(): Observable<Event[]> {
    const userId = this.getCurrentUserId();
    const params = new HttpParams().set('userId', userId.toString());
    
    return this.http.get<any[]>(this.apiUrl, { ...this.httpOptions, params }).pipe(
      map(backendEvents => backendEvents.map(this.transformBackendToFrontend)),
      catchError((error: any) => {
        console.error('Erreur API getAllEvents:', error);
        return of([]);
      })
    );
  }

  getEventById(id: number): Observable<Event> {
    return this.http.get<any>(`${this.apiUrl}/${id}`, this.httpOptions).pipe(
      map(this.transformBackendToFrontend),
      catchError((error: any) => {
        console.error('Erreur API getEventById:', error);
        throw error;
      })
    );
  }

  createEvent(eventData: any): Observable<Event> {
    const userId = this.getCurrentUserId();
    const params = new HttpParams().set('creatorId', userId.toString());
    
    console.log('Création événement pour userId:', userId);
    console.log('Données envoyées:', eventData);
    
    return this.http.post<any>(this.apiUrl, eventData, { ...this.httpOptions, params }).pipe(
      map(this.transformBackendToFrontend),
      catchError((error: any) => {
        console.error('Erreur API createEvent:', error);
        throw error;
      })
    );
  }

  updateEvent(id: number, eventData: any): Observable<Event> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, eventData, this.httpOptions).pipe(
      map(this.transformBackendToFrontend),
      catchError((error: any) => {
        console.error('Erreur API updateEvent:', error);
        throw error;
      })
    );
  }

  deleteEvent(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, this.httpOptions).pipe(
      catchError((error: any) => {
        console.error('Erreur API deleteEvent:', error);
        throw error;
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
      color: backendEvent.color || '#4299e1',
      isAllDay: backendEvent.isAllDay || false,
      isRecurring: backendEvent.isRecurring || false,
      creatorId: backendEvent.creatorId || (backendEvent.creator ? backendEvent.creator.id : 1),
      participantCount: backendEvent.participantCount || 0
    };
  }

  getEventsByDate(date: Date): Observable<Event[]> {
    return new Observable(observer => {
      this.events$.subscribe(events => {
        const filtered = events.filter(event => 
          new Date(event.startDate).toDateString() === date.toDateString()
        );
        observer.next(filtered);
      });
    });
  }

  getUpcomingEvents(limit: number = 5): Observable<Event[]> {
    return new Observable(observer => {
      this.events$.subscribe(events => {
        const now = new Date();
        const upcoming = events
          .filter(event => new Date(event.startDate) > now)
          .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
          .slice(0, limit);
        observer.next(upcoming);
      });
    });
  }

  // Méthodes spécifiques pour le dashboard
  getTodayEvents(): Observable<Event[]> {
    const userId = this.getCurrentUserId();
    const params = new HttpParams().set('userId', userId.toString());
    
    return this.http.get<any[]>(`${this.apiUrl}/today`, { ...this.httpOptions, params }).pipe(
      map(backendEvents => backendEvents.map(this.transformBackendToFrontend)),
      catchError((error: any) => {
        console.error('Erreur getTodayEvents:', error);
        return of([]);
      })
    );
  }

  getWeekEvents(): Observable<Event[]> {
    const userId = this.getCurrentUserId();
    const params = new HttpParams().set('userId', userId.toString());
    
    return this.http.get<any[]>(`${this.apiUrl}/week`, { ...this.httpOptions, params }).pipe(
      map(backendEvents => backendEvents.map(this.transformBackendToFrontend)),
      catchError((error: any) => {
        console.error('Erreur getWeekEvents:', error);
        return of([]);
      })
    );
  }

  getRecentEvents(): Observable<Event[]> {
    const userId = this.getCurrentUserId();
    const params = new HttpParams().set('userId', userId.toString());
    
    return this.http.get<any[]>(`${this.apiUrl}/recent`, { ...this.httpOptions, params }).pipe(
      map(backendEvents => {
        console.log('Événements récents reçus:', backendEvents);
        return backendEvents.map(this.transformBackendToFrontend);
      }),
      catchError((error: any) => {
        console.error('Erreur getRecentEvents:', error);
        return of([]);
      })
    );
  }
}