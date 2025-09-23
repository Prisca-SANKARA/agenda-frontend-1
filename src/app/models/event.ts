
import { User, Participant } from './user';

export interface Event {
  id?: number;
  title: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  location?: string;
  creatorId: number;
  creator?: User;
  participants?: Participant[];
  status: EventStatus;
  priority: EventPriority;
  color?: string;
  isAllDay: boolean;
  isRecurring: boolean;
  recurringPattern?: string;
  createdAt?: Date;
  updatedAt?: Date;
  participantCount?: number;
}

export enum EventStatus {
  DRAFT = 'DRAFT',
  SCHEDULED = 'SCHEDULED',
   ONGOING = 'ONGOING',
    FINISHED = 'FINISHED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export enum EventPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT'
}