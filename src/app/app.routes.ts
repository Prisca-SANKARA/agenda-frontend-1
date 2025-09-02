import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard/dashboard';
import { CalendarViewComponent } from './components/calendar/calendar-view/calendar-view';
import { EventListComponent } from './components/events/event-list/event-list';
//import { EventDetailComponent } from './components/events/event-detail/event-detail'; // Ajoutez ceci
import { LoginComponent } from './components/auth/login/login';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'calendar', component: CalendarViewComponent },
  { path: 'events', component: EventListComponent },
  //{ path: 'events/:id', component: EventDetailComponent }, // Ajoutez cette ligne
  { path: 'login', component: LoginComponent },
  { path: '**', redirectTo: '/dashboard' }
];