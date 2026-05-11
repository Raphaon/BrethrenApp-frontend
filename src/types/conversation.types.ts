import { MessageType } from './enums';

export interface ConversationParticipant {
  id: string;
  userId: string;
  user: { id: string; firstName: string; lastName: string; avatar?: string | null };
  role: 'admin' | 'member';
  joinedAt: string;
  leftAt?: string | null;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  sender: { id: string; firstName: string; lastName: string; avatar?: string | null };
  content: string;
  type: MessageType;
  createdAt: string;
}

export interface Conversation {
  id: string;
  title?: string | null;
  isGroup: boolean;
  createdAt: string;
  updatedAt: string;
  participants: ConversationParticipant[];
  messages?: Message[];
  lastMessage?: { content: string; type: string } | null;
  unreadCount?: number;
}

export interface CreateConversationDto {
  participantIds: string[];
  isGroup?: boolean;
  title?: string;
  initialMessage?: string;
}

export interface SendMessageDto {
  content: string;
  type?: MessageType;
}
