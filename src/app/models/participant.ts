import { User } from './user';
import { ParticipantStatus } from '../enums/event-status';

export interface Participant {
  id: number;
  userId: number;
  eventId: number;
  status: ParticipantStatus;
  invitedAt: Date;
  respondedAt?: Date;
  user?: User;
  isOrganizer?: boolean;
}

export interface InviteParticipantRequest {
  eventId: number;
  userIds: number[];
  message?: string;
}

export interface UpdateParticipantStatusRequest {
  participantId: number;
  status: ParticipantStatus;
  message?: string;
}