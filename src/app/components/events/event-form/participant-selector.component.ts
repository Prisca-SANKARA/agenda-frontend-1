import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';

interface SimpleParticipant {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
}

@Component({
  selector: 'app-participant-selector',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatChipsModule,
    MatIconModule
  ],
  template: `
    <div class="participant-section">
      <h3 class="section-title">
        <mat-icon>group_add</mat-icon>
        Inviter des participants
      </h3>
      
      <mat-form-field class="full-width">
        <mat-label>Sélectionner des participants</mat-label>
        <mat-select 
          [formControl]="participantControl" 
          multiple
          (selectionChange)="onSelectionChange()">
          <mat-option *ngFor="let participant of availableParticipants" [value]="participant.id">
            <div class="participant-option">
              <div class="participant-info">
                <strong>{{participant.fullName}}</strong>
                <span class="participant-email">{{participant.email}}</span>
              </div>
            </div>
          </mat-option>
        </mat-select>
        <mat-hint>Les participants recevront une notification par email</mat-hint>
      </mat-form-field>

      <div class="selected-section" *ngIf="selectedParticipants.length > 0">
        <h4>
          <mat-icon>people</mat-icon>
          {{selectedParticipants.length}} participant(s) invité(s)
        </h4>
        <mat-chip-set class="participant-chips">
          <mat-chip 
            *ngFor="let participant of selectedParticipants" 
            (removed)="removeParticipant(participant.id)"
            class="participant-chip">
            <mat-icon>person</mat-icon>
            {{participant.fullName}}
            <button matChipRemove>
              <mat-icon>cancel</mat-icon>
            </button>
          </mat-chip>
        </mat-chip-set>
        <p class="notification-info">
          <mat-icon>email</mat-icon>
          Les invitations seront envoyées automatiquement
        </p>
      </div>

      <div class="empty-state" *ngIf="selectedParticipants.length === 0">
        <mat-icon class="empty-icon">person_add_alt</mat-icon>
        <p>Aucun participant sélectionné</p>
        <small>L'événement ne sera visible que par vous</small>
      </div>
    </div>
  `,
  styles: [`
    .participant-section {
      background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
      border-radius: 16px;
      padding: 24px;
      margin: 16px 0;
      border: 2px solid #0284c7;
      box-shadow: 0 4px 12px rgba(2, 132, 199, 0.1);
      transition: all 0.3s ease;
    }

    .section-title {
      display: flex;
      align-items: center;
      gap: 12px;
      margin: 0 0 20px 0;
      color: #0f172a;
      font-size: 18px;
      font-weight: 600;
    }

    .section-title mat-icon {
      color: #0284c7;
      font-size: 24px;
    }

    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }

    .participant-option {
      padding: 8px 0;
    }

    .participant-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .participant-email {
      font-size: 12px;
      color: #64748b;
      font-style: italic;
    }

    .selected-section {
      margin-top: 20px;
      padding: 16px;
      background: rgba(2, 132, 199, 0.05);
      border-radius: 12px;
      border: 1px solid rgba(2, 132, 199, 0.2);
    }

    .selected-section h4 {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0 0 16px 0;
      color: #0f172a;
      font-size: 16px;
      font-weight: 600;
    }

    .selected-section h4 mat-icon {
      color: #0284c7;
    }

    .participant-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 12px;
    }

    .participant-chip {
      background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%);
      color: white;
      font-weight: 500;
      border-radius: 20px;
      padding: 8px 16px;
    }

    .participant-chip mat-icon {
      color: white;
      margin-right: 6px;
      font-size: 18px;
    }

    .participant-chip button {
      color: white;
      opacity: 0.8;
    }

    .participant-chip button:hover {
      opacity: 1;
      background: rgba(255, 255, 255, 0.2);
    }

    .notification-info {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0;
      color: #0369a1;
      font-size: 13px;
      font-weight: 500;
    }

    .notification-info mat-icon {
      font-size: 16px;
    }

    .empty-state {
      text-align: center;
      padding: 32px 20px;
      color: #64748b;
      background: rgba(148, 163, 184, 0.1);
      border-radius: 12px;
      border: 2px dashed #cbd5e1;
    }

    .empty-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 12px;
      opacity: 0.6;
    }

    .empty-state p {
      margin: 8px 0 4px 0;
      font-weight: 500;
      font-size: 14px;
    }

    .empty-state small {
      font-size: 12px;
      opacity: 0.8;
    }
  `]
})
export class ParticipantSelectorComponent implements OnInit {
  @Input() selectedParticipantIds: number[] = [];
  @Output() participantsChanged = new EventEmitter<number[]>();

  participantControl = new FormControl<number[]>([]);
  availableParticipants: SimpleParticipant[] = [];
  selectedParticipants: SimpleParticipant[] = [];

  ngOnInit() {
    this.loadAvailableParticipants();
    this.participantControl.setValue(this.selectedParticipantIds);
    this.updateSelectedParticipants();
  }

  private loadAvailableParticipants() {
    // Participants de test - remplacez par un vrai service UserService
    this.availableParticipants = [
      {
        id: 2,
        email: 'marie@example.com',
        firstName: 'Marie',
        lastName: 'Dupont',
        fullName: 'Marie Dupont'
      },
      {
        id: 3,
        email: 'john@example.com',
        firstName: 'John',
        lastName: 'Smith',
        fullName: 'John Smith'
      },
      {
        id: 4,
        email: 'sophie@example.com',
        firstName: 'Sophie',
        lastName: 'Martin',
        fullName: 'Sophie Martin'
      },
      {
        id: 5,
        email: 'pierre@example.com',
        firstName: 'Pierre',
        lastName: 'Bernard',
        fullName: 'Pierre Bernard'
      }
    ];
  }

  onSelectionChange() {
    const selectedIds = this.participantControl.value || [];
    this.updateSelectedParticipants();
    this.participantsChanged.emit(selectedIds);
  }

  private updateSelectedParticipants() {
    const selectedIds = this.participantControl.value || [];
    this.selectedParticipants = this.availableParticipants.filter(
      p => selectedIds.includes(p.id)
    );
  }

  removeParticipant(participantId: number) {
    const currentSelection = this.participantControl.value || [];
    const newSelection = currentSelection.filter(id => id !== participantId);
    this.participantControl.setValue(newSelection);
    this.onSelectionChange();
  }
}