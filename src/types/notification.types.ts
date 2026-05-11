import { NotificationStatus } from './enums';

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  status: NotificationStatus;
  entityType?: string | null;
  entityId?: string | null;
  createdAt: string;
  readAt?: string | null;
}
