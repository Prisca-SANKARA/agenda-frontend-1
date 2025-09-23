import { Component, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule, DateAdapter, MAT_DATE_LOCALE, MAT_DATE_FORMATS } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSnackBar } from '@angular/material/snack-bar';
import { EventService } from '../../../services/event';
import { Event, EventStatus, EventPriority } from '../../../models/event';
import { AuthService } from '../../../services/auth';
import { ParticipantSelectorComponent } from './participant-selector.component';

const FRENCH_DATE_FORMATS = {
  parse: {
    dateInput: 'DD/MM/YYYY',
  },
  display: {
    dateInput: 'DD/MM/YYYY',
    monthYearLabel: 'MMM YYYY',
    dateA11yLabel: 'DD/MM/YYYY',
    monthYearA11yLabel: 'MMMM YYYY'
  }
};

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
    MatCheckboxModule,
    ParticipantSelectorComponent
  ],
  providers: [
    { provide: MAT_DATE_LOCALE, useValue: 'fr-FR' },
    { provide: MAT_DATE_FORMATS, useValue: FRENCH_DATE_FORMATS }
  ],
  template: `
    <div class="event-form-container">
      <h2 mat-dialog-title>
        {{ isEditMode ? 'Modifier l\'événement' : 'Créer un événement' }}
      </h2>

      <form [formGroup]="eventForm" (ngSubmit)="onSubmit()" class="event-form">
        
        <!-- Informations de base -->
        <div class="form-section">
          <h3>Informations générales</h3>
          
          <mat-form-field class="full-width">
            <mat-label>Titre de l'événement *</mat-label>
            <input matInput formControlName="title" placeholder="Ex: Réunion équipe">
            <mat-error *ngIf="hasFieldError('title')">
              {{ getFieldError('title') }}
            </mat-error>
          </mat-form-field>

          <mat-form-field class="full-width">
            <mat-label>Description</mat-label>
            <textarea matInput formControlName="description" rows="3" 
                     placeholder="Décrivez l'objectif de l'événement..."></textarea>
          </mat-form-field>

          <mat-form-field class="full-width">
            <mat-label>Lieu</mat-label>
            <input matInput formControlName="location" placeholder="Salle de réunion, Visioconférence...">
          </mat-form-field>
        </div>

        <!-- Date et heure -->
        <div class="form-section">
          <h3>Date et heure</h3>
          
          <div class="date-time-row">
            <mat-form-field class="date-field">
              <mat-label>Date de début *</mat-label>
              <input matInput [matDatepicker]="startPicker" formControlName="startDate" readonly>
              <mat-datepicker-toggle matSuffix [for]="startPicker"></mat-datepicker-toggle>
              <mat-datepicker #startPicker></mat-datepicker>
              <mat-error *ngIf="hasFieldError('startDate')">Date de début requise</mat-error>
            </mat-form-field>

            <mat-form-field class="time-field">
              <mat-label>Heure de début *</mat-label>
              <input matInput type="time" formControlName="startTime">
              <mat-error *ngIf="hasFieldError('startTime')">Heure requise</mat-error>
            </mat-form-field>
          </div>

          <div class="date-time-row">
            <mat-form-field class="date-field">
              <mat-label>Date de fin *</mat-label>
              <input matInput [matDatepicker]="endPicker" formControlName="endDate" readonly>
              <mat-datepicker-toggle matSuffix [for]="endPicker"></mat-datepicker-toggle>
              <mat-datepicker #endPicker></mat-datepicker>
              <mat-error *ngIf="hasFieldError('endDate')">Date de fin requise</mat-error>
            </mat-form-field>

            <mat-form-field class="time-field">
              <mat-label>Heure de fin *</mat-label>
              <input matInput type="time" formControlName="endTime">
              <mat-error *ngIf="hasFieldError('endTime')">Heure requise</mat-error>
            </mat-form-field>
          </div>

          <div class="checkbox-row">
            <mat-checkbox formControlName="isAllDay">Événement sur toute la journée</mat-checkbox>
          </div>
        </div>

        <!-- Participants -->
        <div class="form-section">
          <app-participant-selector
            [selectedParticipantIds]="selectedParticipantIds"
            (participantsChanged)="onParticipantsChanged($event)">
          </app-participant-selector>
        </div>

        <!-- Options avancées -->
        <div class="form-section">
          <h3>Options</h3>
          
          <div class="options-row">
            <mat-form-field>
              <mat-label>Priorité</mat-label>
              <mat-select formControlName="priority">
                <mat-option *ngFor="let priority of priorityOptions" [value]="priority.value">
                  {{ priority.label }}
                </mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field>
              <mat-label>Couleur</mat-label>
              <input matInput type="color" formControlName="color">
            </mat-form-field>
          </div>
        </div>

        <!-- Boutons d'action -->
        <div class="dialog-actions">
          <button mat-button type="button" (click)="onCancel()">
            Annuler
          </button>
          <button mat-raised-button color="primary" type="submit" 
                  [disabled]="!eventForm.valid">
            {{ isEditMode ? 'Modifier' : 'Créer l\'événement' }}
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .event-form-container {
      width: 600px;
      max-width: 90vw;
      max-height: 90vh;
      overflow-y: auto;
    }

    .event-form {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .form-section {
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 16px;
      background-color: #f8f9fa;
    }

    .form-section h3 {
      margin: 0 0 16px 0;
      color: #2d3748;
      font-size: 16px;
      font-weight: 500;
    }

    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }

    .date-time-row {
      display: flex;
      gap: 16px;
      margin-bottom: 16px;
    }

    .date-field {
      flex: 2;
    }

    .time-field {
      flex: 1;
    }

    .options-row {
      display: flex;
      gap: 16px;
    }

    .checkbox-row {
      margin-bottom: 8px;
    }

    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding-top: 16px;
      border-top: 1px solid #e2e8f0;
    }

    mat-form-field {
      width: 100%;
    }

    .options-row mat-form-field {
      flex: 1;
    }

    @media (max-width: 768px) {
      .date-time-row {
        flex-direction: column;
        gap: 8px;
      }
      
      .options-row {
        flex-direction: column;
        gap: 8px;
      }
    }
  `]
})
export class EventFormComponent implements OnInit {
  eventForm: FormGroup;
  isEditMode = false;
  selectedParticipantIds: number[] = [];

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
    @Inject(MAT_DIALOG_DATA) public data: { event?: Event; date?: Date },
    private readonly authService: AuthService,
    private readonly snackBar: MatSnackBar,
    private readonly dateAdapter: DateAdapter<Date>
  ) {
    this.dateAdapter.setLocale('fr-FR');
    this.isEditMode = !!data?.event;
    this.eventForm = this.createForm();
  }

  ngOnInit(): void {
    if (this.isEditMode && this.data.event) {
      this.populateForm(this.data.event);
    } else if (this.data.date) {
      this.initializeWithDate(this.data.date);
    } else {
      this.initializeDefault();
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      startDate: ['', [Validators.required]],
      startTime: ['', [Validators.required]],
      endDate: ['', [Validators.required]],
      endTime: ['', [Validators.required]],
      location: [''],
      priority: [EventPriority.MEDIUM],
      color: ['#3b82f6'],
      isAllDay: [false]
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
      priority: event.priority,
      color: event.color,
      isAllDay: event.isAllDay
    });
  }

  private initializeWithDate(date: Date): void {
    const startDate = new Date(date);
    const endDate = new Date(startDate.getTime() + 60 * 60 * 1000);
    
    this.eventForm.patchValue({
      startDate: startDate,
      startTime: this.timeToString(startDate),
      endDate: endDate,
      endTime: this.timeToString(endDate)
    });
  }

  private initializeDefault(): void {
    const now = new Date();
    const later = new Date(now.getTime() + 60 * 60 * 1000);
    
    this.eventForm.patchValue({
      startDate: now,
      startTime: this.timeToString(now),
      endDate: later,
      endTime: this.timeToString(later)
    });
  }

  private timeToString(date: Date): string {
    return date.toTimeString().slice(0, 5);
  }

  private combineDateTime(date: Date, time: string): Date {
    const [hours, minutes] = time.split(':').map(Number);
    const combined = new Date(date);
    combined.setHours(hours, minutes, 0, 0);
    return combined;
  }

  onParticipantsChanged(participantIds: number[]): void {
    this.selectedParticipantIds = participantIds;
  }

  private validateDates(): boolean {
    const formValue = this.eventForm.value;
    const startDateTime = this.combineDateTime(formValue.startDate, formValue.startTime);
    const endDateTime = this.combineDateTime(formValue.endDate, formValue.endTime);

    if (endDateTime <= startDateTime) {
      this.snackBar.open('La date de fin doit être postérieure à la date de début', 'Fermer', {
        duration: 4000,
        panelClass: ['error-snackbar']
      });
      return false;
    }

    return true;
  }

  onSubmit(): void {
    if (!this.eventForm.valid) {
      this.markFormGroupTouched();
      this.snackBar.open('Veuillez corriger les erreurs dans le formulaire', 'Fermer', {
        duration: 4000
      });
      return;
    }

    if (!this.validateDates()) {
      return;
    }

    const formValue = this.eventForm.value;
    const startDateTime = this.combineDateTime(formValue.startDate, formValue.startTime);
    const endDateTime = this.combineDateTime(formValue.endDate, formValue.endTime);
    const currentUserId = this.authService.getCurrentUserId();

    if (!currentUserId) {
      this.snackBar.open('Erreur: utilisateur non connecté', 'Fermer', { duration: 4000 });
      return;
    }

    const eventData: any = {
      titre: formValue.title,
      description: formValue.description,
      dateDebut: startDateTime.toISOString(),
      dateFin: endDateTime.toISOString(),
      location: formValue.location,
      participantIds: this.selectedParticipantIds
    };

    console.log('Données à envoyer:', eventData);
    console.log('Participants sélectionnés:', this.selectedParticipantIds);

    const request$ = this.isEditMode && this.data.event?.id 
      ? this.eventService.updateEvent(this.data.event.id, eventData)
      : this.eventService.createEvent(eventData);

    request$.subscribe({
      next: (result) => {
        const message = this.isEditMode 
          ? `Événement modifié avec succès!${this.selectedParticipantIds.length > 0 ? ' Notifications envoyées.' : ''}` 
          : `Événement créé avec succès!${this.selectedParticipantIds.length > 0 ? ' Invitations envoyées.' : ''}`;
        
        this.snackBar.open(message, 'Fermer', { duration: 4000 });
        this.eventService.loadEvents();
        this.dialogRef.close(true);
      },
      error: (error) => {
        console.error('Erreur:', error);
        this.snackBar.open('Erreur lors de l\'opération', 'Fermer', { duration: 4000 });
      }
    });
  }

  private markFormGroupTouched(): void {
    Object.keys(this.eventForm.controls).forEach(key => {
      const control = this.eventForm.get(key);
      control?.markAsTouched();
    });
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }

  getFieldError(fieldName: string): string {
    const field = this.eventForm.get(fieldName);
    if (field?.hasError('required')) {
      return 'Ce champ est obligatoire';
    }
    if (field?.hasError('minlength')) {
      return 'Ce champ doit contenir au moins 3 caractères';
    }
    return '';
  }

  hasFieldError(fieldName: string): boolean {
    const field = this.eventForm.get(fieldName);
    return !!(field?.invalid && (field?.dirty || field?.touched));
  }
}