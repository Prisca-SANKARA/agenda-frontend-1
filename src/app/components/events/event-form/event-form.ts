import { Component, OnInit, Inject } from '@angular/core';







import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { EventService } from '../../../services/event';
import { Event, EventStatus, EventPriority } from '../../../models/event';

@Component({
  selector: 'app-event-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSelectModule,
    MatCheckboxModule
  ],
  templateUrl: './event-form.html',
  styleUrl: './event-form.scss'
})
export class EventFormComponent implements OnInit {
  eventForm: FormGroup;
  isEditMode = false;

  statusOptions = [
    { value: EventStatus.DRAFT, label: 'Brouillon' },
    { value: EventStatus.SCHEDULED, label: 'Planifié' },
    { value: EventStatus.IN_PROGRESS, label: 'En cours' },
    { value: EventStatus.COMPLETED, label: 'Terminé' },
    { value: EventStatus.CANCELLED, label: 'Annulé' }
  ];

  priorityOptions = [
    { value: EventPriority.LOW, label: 'Faible' },
    { value: EventPriority.MEDIUM, label: 'Moyenne' },
    { value: EventPriority.HIGH, label: 'Élevée' },
    { value: EventPriority.URGENT, label: 'Urgente' }
  ];

  constructor(
    private readonly fb: FormBuilder,
    private readonly eventService: EventService,
    private readonly dialogRef: MatDialogRef<EventFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { event?: Event; date?: Date }
  ) {
    this.isEditMode = !!data?.event;
    this.eventForm = this.createForm();
  }

  ngOnInit(): void {
    if (this.isEditMode && this.data.event) {
      this.populateForm(this.data.event);
    } else if (this.data.date) {
      const startDate = new Date(this.data.date);
      const endDate = new Date(startDate.getTime() + 60 * 60 * 1000); // +1 heure
      
      this.eventForm.patchValue({
        startDate: startDate,
        startTime: this.timeToString(startDate),
        endDate: endDate,
        endTime: this.timeToString(endDate)
      });
    } else {
      // Valeurs par défaut
      const now = new Date();
      const later = new Date(now.getTime() + 60 * 60 * 1000);
      
      this.eventForm.patchValue({
        startDate: now,
        startTime: this.timeToString(now),
        endDate: later,
        endTime: this.timeToString(later)
      });
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      title: ['', [Validators.required]],
      description: [''],
      startDate: ['', [Validators.required]],
      startTime: ['', [Validators.required]],
      endDate: ['', [Validators.required]],
      endTime: ['', [Validators.required]],
      location: [''],
      status: [EventStatus.SCHEDULED],
      priority: [EventPriority.MEDIUM],
      color: ['#3b82f6'],
      isAllDay: [false],
      isRecurring: [false]
    });
  }

  private populateForm(event: Event): void {
    const startDate = new Date(event.startDate);
    const endDate = new Date(event.endDate);
    
    this.eventForm.patchValue({
      title: event.title,
      description: event.description,
      startDate: startDate,
      startTime: this.timeToString(startDate),
      endDate: endDate,
      endTime: this.timeToString(endDate),
      location: event.location,
      status: event.status,
      priority: event.priority,
      color: event.color,
      isAllDay: event.isAllDay,
      isRecurring: event.isRecurring
    });
  }

  private timeToString(date: Date): string {
    return date.toTimeString().slice(0, 5); // Format HH:MM
  }

  private combineDateTime(date: Date, time: string): Date {
    const [hours, minutes] = time.split(':').map(Number);
    const combined = new Date(date);
    combined.setHours(hours, minutes, 0, 0);
    return combined;
  }

  onSubmit(): void {
    if (this.eventForm.valid) {
      const formValue = this.eventForm.value;
      
      // Combiner date et heure
      const startDateTime = this.combineDateTime(formValue.startDate, formValue.startTime);
      const endDateTime = this.combineDateTime(formValue.endDate, formValue.endTime);

      const eventData: Event = {
        title: formValue.title,
        description: formValue.description,
        startDate: startDateTime,
        endDate: endDateTime,
        location: formValue.location,
        status: formValue.status,
        priority: formValue.priority,
        color: formValue.color,
        isAllDay: formValue.isAllDay,
        isRecurring: formValue.isRecurring,
        creatorId: 1 // À remplacer par l'ID de l'utilisateur connecté
      };

      console.log('Données événement à envoyer:', eventData);

      if (this.isEditMode && this.data.event?.id) {
        eventData.id = this.data.event.id;
        this.eventService.updateEvent(this.data.event.id, eventData).subscribe({
          next: (result) => {
            console.log('Événement mis à jour:', result);
            this.eventService.loadEvents(); // Recharger la liste
            this.dialogRef.close(true);
          },
          error: (error) => {
            console.error('Erreur lors de la mise à jour:', error);
            alert('Erreur lors de la mise à jour de l\'événement');
          }
        });
      } else {
        this.eventService.createEvent(eventData).subscribe({
          next: (result) => {
            console.log('Événement créé:', result);
            this.eventService.loadEvents(); // Recharger la liste
            this.dialogRef.close(true);
          },
          error: (error) => {
            console.error('Erreur lors de la création:', error);
            alert('Erreur lors de la création de l\'événement');
          }
        });
      }
    } else {
      console.log('Formulaire invalide:', this.eventForm.errors);
      Object.keys(this.eventForm.controls).forEach(key => {
        const control = this.eventForm.get(key);
        if (control?.invalid) {
          console.log(`${key} est invalide:`, control.errors);
        }
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}