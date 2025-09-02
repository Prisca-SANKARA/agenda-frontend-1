import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { Event } from '../models/event';
import { map, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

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

  constructor(private readonly http: HttpClient) {
    this.loadEvents();
  }

  loadEvents(): void {
    this.getAllEvents().subscribe({
      next: events => {
        this.eventsSubject.next(events);
      },
      error: error => {
        console.error('Erreur chargement événements:', error);
        this.eventsSubject.next([]);
      }
    });
  }

  getAllEvents(): Observable<Event[]> {
    return this.http.get<any[]>(this.apiUrl, this.httpOptions).pipe(
      map(backendEvents => backendEvents.map(this.transformBackendToFrontend)),
      catchError(error => {
        console.error('Erreur API getAllEvents:', error);
        return of([]);
      })
    );
  }

  getEventById(id: number): Observable<Event> {
    return this.http.get<any>(`${this.apiUrl}/${id}`, this.httpOptions).pipe(
      map(this.transformBackendToFrontend),
      catchError(error => {
        console.error('Erreur API getEventById:', error);
        throw error;
      })
    );
  }

  createEvent(event: Event): Observable<Event> {
    const backendEvent = this.transformFrontendToBackend(event);
    console.log('Envoi au backend:', backendEvent);
    
    return this.http.post<any>(this.apiUrl, backendEvent, this.httpOptions).pipe(
      map(this.transformBackendToFrontend),
      catchError(error => {
        console.error('Erreur API createEvent:', error);
        throw error;
      })
    );
  }

  updateEvent(id: number, event: Event): Observable<Event> {
    const backendEvent = this.transformFrontendToBackend(event);
    return this.http.put<any>(`${this.apiUrl}/${id}`, backendEvent, this.httpOptions).pipe(
      map(this.transformBackendToFrontend),
      catchError(error => {
        console.error('Erreur API updateEvent:', error);
        throw error;
      })
    );
  }

  deleteEvent(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, this.httpOptions).pipe(
      catchError(error => {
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
      color: backendEvent.color || '#3b82f6',
      isAllDay: backendEvent.isAllDay || false,
      isRecurring: backendEvent.isRecurring || false,
      creatorId: backendEvent.creatorId || (backendEvent.creator ? backendEvent.creator.id : 1),
      participantCount: backendEvent.participantCount || 0
    };
  }

  // Transformation Frontend vers Backend
  private transformFrontendToBackend = (frontendEvent: Event): any => {
    // Format des dates pour Spring Boot (sans timezone)
    const formatDate = (date: Date): string => {
      return date.getFullYear() + '-' + 
             String(date.getMonth() + 1).padStart(2, '0') + '-' + 
             String(date.getDate()).padStart(2, '0') + 'T' + 
             String(date.getHours()).padStart(2, '0') + ':' + 
             String(date.getMinutes()).padStart(2, '0') + ':' + 
             String(date.getSeconds()).padStart(2, '0');
    };

    return {
      title: frontendEvent.title,
      description: frontendEvent.description || '',
      startDate: formatDate(frontendEvent.startDate),
      endDate: formatDate(frontendEvent.endDate),
      location: frontendEvent.location || '',
      status: frontendEvent.status,
      priority: frontendEvent.priority,
      color: frontendEvent.color || '#3b82f6',
      isAllDay: frontendEvent.isAllDay || false,
      isRecurring: frontendEvent.isRecurring || false,
      // Envoyer directement le creatorId au lieu d'un objet creator
      creatorId: frontendEvent.creatorId || 1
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
}