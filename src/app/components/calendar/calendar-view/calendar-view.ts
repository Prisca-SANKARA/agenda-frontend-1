import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { EventService } from '../../../services/event';
import { Event } from '../../../models/event';
import { EventFormComponent } from '../../events/event-form/event-form';

@Component({
  selector: 'app-calendar-view',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatMenuModule,
    MatSnackBarModule
  ],
  templateUrl: './calendar-view.html',
  styleUrl: './calendar-view.scss'
})
export class CalendarViewComponent implements OnInit {
  currentDate = new Date();
  currentMonth = new Date();
  calendarDays: CalendarDay[] = [];
  events: Event[] = [];
  viewMode: 'month' | 'week' | 'day' = 'month';

  monthNames = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];

  dayNames = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  constructor(
    private readonly eventService: EventService,
    private readonly dialog: MatDialog,
    private readonly snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadEvents();
    this.generateCalendar();
  }

  loadEvents(): void {
    this.eventService.getAllEvents().subscribe({
      next: (events: Event[]) => {
        this.events = events;
        this.generateCalendar();
        console.log(`${events.length} événements chargés dans le calendrier`);
      },
      error: (error) => {
        console.error('Erreur chargement événements:', error);
        this.events = [];
        this.generateCalendar();
      }
    });
  }

  generateCalendar(): void {
    const year = this.currentMonth.getFullYear();
    const month = this.currentMonth.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const startDate = new Date(firstDay);
    const dayOfWeek = firstDay.getDay();
    startDate.setDate(firstDay.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
    
    this.calendarDays = [];
    
    for (let i = 0; i < 42; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      
      const dayEvents = this.events.filter(event => 
        new Date(event.startDate).toDateString() === date.toDateString()
      );
      
      this.calendarDays.push({
        date: new Date(date),
        isCurrentMonth: date.getMonth() === month,
        isToday: date.toDateString() === new Date().toDateString(),
        events: dayEvents
      });
    }
  }

  previousMonth(): void {
    this.currentMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() - 1, 1);
    this.generateCalendar();
  }

  nextMonth(): void {
    this.currentMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() + 1, 1);
    this.generateCalendar();
  }

  goToToday(): void {
    this.currentMonth = new Date();
    this.currentDate = new Date();
    this.generateCalendar();
  }

  onDayClick(day: CalendarDay): void {
    if (day.events.length === 0) {
      this.openEventForm(day.date);
    } else {
      this.showDayEvents(day);
    }
  }

  showDayEvents(day: CalendarDay): void {
    const eventsText = day.events.map(e => e.title).join(', ');
    this.snackBar.open(`Événements du ${day.date.getDate()} : ${eventsText}`, 'Fermer', {
      duration: 5000
    });
  }

  // AMÉLIORATION: Dialog en plein écran sur mobile
  openEventForm(date?: Date): void {
    const isMobile = window.innerWidth < 768;
    
    const dialogRef = this.dialog.open(EventFormComponent, {
      width: isMobile ? '100vw' : '600px',
      height: isMobile ? '100vh' : 'auto',
      maxWidth: isMobile ? '100vw' : '600px',
      panelClass: isMobile ? 'mobile-dialog' : '',
      data: { date }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadEvents();
        this.snackBar.open('Événement créé avec succès!', 'Fermer', {
          duration: 3000
        });
      }
    });
  }

  setViewMode(mode: 'month' | 'week' | 'day'): void {
    this.viewMode = mode;
  }

  getCurrentMonthYear(): string {
    return `${this.monthNames[this.currentMonth.getMonth()]} ${this.currentMonth.getFullYear()}`;
  }

  getUpcomingEvents(): Event[] {
    const now = new Date();
    return this.events
      .filter(event => new Date(event.startDate) > now)
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
      .slice(0, 5);
  }
}

interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  events: Event[];
}