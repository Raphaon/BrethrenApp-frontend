export type LiveProvider = 'YOUTUBE' | 'VIMEO' | 'FACEBOOK' | 'CUSTOM_EMBED' | 'OTHER';
export type LiveServiceStatus = 'DRAFT' | 'SCHEDULED' | 'READY' | 'LIVE' | 'ENDED' | 'CANCELLED' | 'ARCHIVED';
export type LiveServiceType = 'SUNDAY_SERVICE' | 'PRAYER' | 'CONFERENCE' | 'SEMINAR' | 'YOUTH' | 'SPECIAL' | 'OTHER';
export type LiveVisibility = 'PUBLIC' | 'MEMBERS_ONLY' | 'ASSEMBLY_ONLY' | 'PRIVATE';
export type LiveMomentType = 'NEW_VISITOR' | 'DONATION' | 'PRAYER' | 'SALVATION_DECISION' | 'EVENT_REGISTRATION' | 'SHARE' | 'CONTACT_REQUEST' | 'CUSTOM';
export type LiveMomentTrigger = 'MANUAL' | 'SCHEDULED';
export type LivePrayerStatus = 'PENDING' | 'ASSIGNED' | 'IN_PROGRESS' | 'CLOSED' | 'FOLLOW_UP_REQUIRED';
export type LiveChatMessageStatus = 'ACTIVE' | 'HIDDEN' | 'DELETED' | 'FLAGGED';
export type LiveHostRole = 'HOST' | 'MODERATOR' | 'PASTOR';
export type ReplayVisibility = 'PUBLIC' | 'MEMBERS_ONLY' | 'ASSEMBLY_ONLY' | 'PRIVATE';

export interface LiveChannel {
  id:          string;
  tenantId:    string;
  assemblyId:  string | null;
  name:        string;
  provider:    LiveProvider;
  streamUrl:   string | null;
  externalId:  string | null;
  embedCode:   string | null;
  isDefault:   boolean;
  isActive:    boolean;
  settings:    Record<string, unknown>;
  createdAt:   string;
  updatedAt:   string;
  assembly?:   { id: string; name: string } | null;
  createdBy?:  { id: string; firstName: string; lastName: string };
  _count?:     { services: number };
}

export interface LiveService {
  id:                     string;
  tenantId:               string;
  assemblyId:             string;
  channelId:              string | null;
  eventId:                string | null;
  title:                  string;
  description:            string | null;
  type:                   LiveServiceType;
  status:                 LiveServiceStatus;
  visibility:             LiveVisibility;
  slug:                   string;
  thumbnailUrl:           string | null;
  provider:               LiveProvider | null;
  externalLiveId:         string | null;
  embedUrl:               string | null;
  scheduledStartAt:       string | null;
  scheduledEndAt:         string | null;
  actualStartAt:          string | null;
  actualEndAt:            string | null;
  allowChat:              boolean;
  allowPrayer:            boolean;
  allowDonations:         boolean;
  allowVisitorSignup:     boolean;
  allowSalvationDecision: boolean;
  viewCount:              number;
  peakViewerCount:        number;
  language:               string | null;
  tags:                   string[];
  createdAt:              string;
  updatedAt:              string;
  assembly?:              { id: string; name: string };
  channel?:               { id: string; name: string; provider: LiveProvider; streamUrl?: string | null; embedCode?: string | null } | null;
  hosts?:                 LiveHostAssignment[];
  moments?:               LiveMoment[];
  replays?:               MediaReplay[];
  _count?:                { chatMessages: number; prayerRequests: number; viewerSessions: number; engagements?: number };
}

export interface LiveHostAssignment {
  id:         string;
  serviceId:  string;
  userId:     string;
  role:       LiveHostRole;
  assignedAt: string;
  user:       { id: string; firstName: string; lastName: string; avatar: string | null; email?: string };
}

export interface LiveChatMessage {
  id:        string;
  serviceId: string;
  userId:    string | null;
  guestName: string | null;
  content:   string;
  status:    LiveChatMessageStatus;
  isPinned:  boolean;
  isSystem:  boolean;
  parentId:  string | null;
  createdAt: string;
  user?:     { id: string; firstName: string; lastName: string; avatar: string | null } | null;
}

export interface LivePrayerRequest {
  id:              string;
  serviceId:       string;
  firstName:       string | null;
  prayerSubject:   string;
  phone:           string | null;
  email:           string | null;
  confidentiality: string;
  wantsContact:    boolean;
  status:          LivePrayerStatus;
  assignedToId:    string | null;
  assignedAt:      string | null;
  closedAt:        string | null;
  notes:           string | null;
  createdAt:       string;
  assignedTo?:     { id: string; firstName: string; lastName: string } | null;
}

export interface LiveMoment {
  id:          string;
  serviceId:   string;
  type:        LiveMomentType;
  title:       string;
  message:     string | null;
  buttonText:  string | null;
  actionUrl:   string | null;
  campaignId:  string | null;
  triggerMode: LiveMomentTrigger;
  scheduledAt: string | null;
  displayedAt: string | null;
  hiddenAt:    string | null;
  durationSec: number | null;
  impressions: number;
  clicks:      number;
  isActive:    boolean;
  createdAt:   string;
}

export interface MediaReplay {
  id:           string;
  tenantId:     string;
  assemblyId:   string | null;
  serviceId:    string | null;
  title:        string;
  description:  string | null;
  thumbnailUrl: string | null;
  videoUrl:     string;
  provider:     LiveProvider | null;
  externalId:   string | null;
  preacher:     string | null;
  series:       string | null;
  tags:         string[];
  verseRefs:    string[];
  durationSec:  number | null;
  visibility:   ReplayVisibility;
  publishedAt:  string | null;
  viewCount:    number;
  notes:        string | null;
  createdAt:    string;
  updatedAt:    string;
  assembly?:    { id: string; name: string } | null;
  service?:     { id: string; title: string; slug: string } | null;
  createdBy?:   { id: string; firstName: string; lastName: string };
}

export interface LiveAnalytics {
  service: {
    viewCount:         number;
    peakViewerCount:   number;
    actualDurationMin: number | null;
  };
  engagement: {
    totalMessages:  number;
    prayerRequests: number;
    viewerSessions: number;
    byType:         Array<{ type: string; _count: { type: number } }>;
  };
  viewers: {
    total:          number;
    avgDurationSec: number;
    maxDurationSec: number;
  };
  prayers: Array<{ status: LivePrayerStatus; _count: { status: number } }>;
}

// ─── Page publique ────────────────────────────────────────────────────────────

export interface LivePublicData {
  id:                     string;
  title:                  string;
  description:            string | null;
  type:                   LiveServiceType;
  status:                 LiveServiceStatus;
  thumbnailUrl:           string | null;
  scheduledStartAt:       string | null;
  actualStartAt:          string | null;
  actualEndAt:            string | null;
  allowChat:              boolean;
  allowPrayer:            boolean;
  allowDonations:         boolean;
  allowVisitorSignup:     boolean;
  allowSalvationDecision: boolean;
  embedUrl:               string | null;
  provider:               LiveProvider | null;
  embedCode:              string | null;
  viewerCount:            number;
  chatCount:              number;
  activeMoment:           LiveMoment | null;
  replay:                 MediaReplay | null;
  assembly:               { id: string; name: string } | null;
  tenant:                 { name: string; logo: string | null; currency: string } | null;
}
