export interface DashboardStats {
  todayEvents: number;
  weekEvents: number;
  totalParticipants: number;
  pendingInvitations: number;
}

export interface QuickAction {
  id: string;
  label: string;
  icon: string;
  route: string;
  color: 'primary' | 'accent' | 'warn';
}