import {
  AnnouncementLevel, AnnouncementStatus,
  NewsPostStatus, NewsPostType,
  CircularLevel, CircularStatus,
  EventLevel, EventStatus,
} from './enums';

export interface Announcement {
  id: string;
  title: string;
  content: string;
  level: AnnouncementLevel;
  status: AnnouncementStatus;
  authorId: string;
  author: { id: string; firstName: string; lastName: string };
  regionId?: string | null;
  districtId?: string | null;
  assemblyId?: string | null;
  ministryId?: string | null;
  expiresAt?: string | null;
  attachments?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateAnnouncementDto {
  title: string;
  content: string;
  level: AnnouncementLevel;
  regionId?: string | null;
  districtId?: string | null;
  assemblyId?: string | null;
  ministryId?: string | null;
  expiresAt?: string | null;
  attachments?: string[];
}

export interface UpdateAnnouncementDto {
  title?: string;
  content?: string;
  expiresAt?: string | null;
  attachments?: string[];
}

export interface NewsMedia {
  url: string;
  type: 'IMAGE' | 'VIDEO';
  assetId?: string | null;
  caption?: string | null;
  thumbnailUrl?: string | null;
}

export interface NewsPost {
  id: string;
  title: string;
  content?: string | null;
  type: NewsPostType;
  status: NewsPostStatus;
  level: AnnouncementLevel;
  authorId: string;
  author: { id: string; firstName: string; lastName: string; avatar?: string | null };
  regionId?: string | null;
  districtId?: string | null;
  assemblyId?: string | null;
  ministryId?: string | null;
  media: NewsMedia[];
  allowComments: boolean;
  featured: boolean;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { comments: number };
}

export interface CreateNewsPostDto {
  title: string;
  content?: string | null;
  type?: NewsPostType;
  status?: NewsPostStatus;
  level: AnnouncementLevel;
  regionId?: string | null;
  districtId?: string | null;
  assemblyId?: string | null;
  ministryId?: string | null;
  media?: NewsMedia[];
  allowComments?: boolean;
  featured?: boolean;
}

export interface UpdateNewsPostDto {
  title?: string;
  content?: string | null;
  type?: NewsPostType;
  media?: NewsMedia[];
  allowComments?: boolean;
  featured?: boolean;
}

export interface Circular {
  id: string;
  reference: string;
  title: string;
  content: string;
  level: CircularLevel;
  status: CircularStatus;
  authorId: string;
  author: { id: string; firstName: string; lastName: string };
  regionId?: string | null;
  districtId?: string | null;
  attachments?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateCircularDto {
  title: string;
  content: string;
  level: CircularLevel;
  regionId?: string | null;
  districtId?: string | null;
  attachments?: string[];
}

export interface Event {
  id: string;
  title: string;
  description?: string | null;
  startDate: string;
  endDate?: string | null;
  location?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  level: EventLevel;
  status: EventStatus;
  authorId: string;
  author: { id: string; firstName: string; lastName: string };
  regionId?: string | null;
  districtId?: string | null;
  assemblyId?: string | null;
  maxAttendees?: number | null;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEventDto {
  title: string;
  description?: string;
  startDate: string;
  endDate?: string | null;
  location?: string;
  latitude?: number | null;
  longitude?: number | null;
  level: EventLevel;
  regionId?: string | null;
  districtId?: string | null;
  assemblyId?: string | null;
  maxAttendees?: number | null;
  isPublic?: boolean;
}

export interface UpdateEventDto {
  title?: string;
  description?: string;
  startDate?: string;
  endDate?: string | null;
  location?: string;
  latitude?: number | null;
  longitude?: number | null;
  maxAttendees?: number | null;
  isPublic?: boolean;
}
