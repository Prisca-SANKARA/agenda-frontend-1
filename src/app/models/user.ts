export interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Participant {
  id?: number;
  userId: number;
  eventId: number;
  status: ParticipantStatus;
  invitedAt?: Date;
  respondedAt?: Date;
  isOrganizer: boolean;
  user?: User;
}

export enum ParticipantStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  DECLINED = 'DECLINED',
  TENTATIVE = 'TENTATIVE'
}