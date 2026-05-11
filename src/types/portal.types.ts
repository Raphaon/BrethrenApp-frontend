export type CampaignType =
  | 'DONATION'
  | 'VISITOR_REGISTRATION'
  | 'PRAYER_REQUEST'
  | 'EVENT_REGISTRATION'
  | 'VOLUNTEER_SIGNUP'
  | 'MINISTRY_JOIN'
  | 'CONTACT_REQUEST'
  | 'CHECKIN'
  | 'CUSTOM';

export type CampaignStatus = 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'EXPIRED' | 'ARCHIVED';
export type CampaignScopeType = 'TENANT' | 'REGION' | 'DISTRICT' | 'ASSEMBLY' | 'EVENT' | 'MINISTRY';
export type LinkSource = 'DEFAULT' | 'YOUTUBE' | 'FACEBOOK' | 'INSTAGRAM' | 'POSTER' | 'WHATSAPP' | 'EMAIL' | 'WEBSITE' | 'EVENT_SCREEN' | 'OTHER';
export type QrFormat = 'PNG' | 'SVG';
export type SubmissionStatus = 'RECEIVED' | 'PROCESSING' | 'PROCESSED' | 'FAILED' | 'SPAM';

export interface PublicCampaign {
  id:          string;
  tenantId:    string;
  title:       string;
  description: string | null;
  type:        CampaignType;
  status:      CampaignStatus;
  scopeType:   CampaignScopeType;
  scopeId:     string | null;
  settings:    Record<string, unknown>;
  startsAt:    string | null;
  endsAt:      string | null;
  createdAt:   string;
  updatedAt:   string;
  createdBy?:  { id: string; firstName: string; lastName: string };
  links?:      PublicLink[];
  _count?:     { submissions: number; links: number };
}

export interface PublicLink {
  id:         string;
  campaignId: string;
  slug:       string;
  source:     LinkSource;
  label:      string | null;
  isActive:   boolean;
  expiresAt:  string | null;
  scans:      number;
  createdAt:  string;
  url?:       string;
  qrCodes?:   QrCodeAsset[];
  _count?:    { submissions: number };
}

export interface QrCodeAsset {
  id:            string;
  publicLinkId:  string;
  format:        QrFormat;
  fileUrl:       string;
  label:         string | null;
  designOptions: Record<string, unknown>;
  createdAt:     string;
  url?:          string;
}

export interface PublicSubmission {
  id:          string;
  tenantId:    string;
  campaignId:  string;
  publicLinkId: string | null;
  submittedAt: string;
  status:      SubmissionStatus;
  payload:     Record<string, unknown>;
  processedAt: string | null;
  actions?:    SubmissionAction[];
  publicLink?: { slug: string; source: LinkSource; label: string | null };
}

export interface SubmissionAction {
  id:               string;
  actionType:       string;
  targetEntityType: string | null;
  targetEntityId:   string | null;
  status:           'PENDING' | 'SUCCESS' | 'FAILED';
  errorMessage:     string | null;
  createdAt:        string;
}

export interface CampaignAnalytics {
  kpis:               { totalViews: number; totalScans: number; totalSubmissions: number; conversionRate: number };
  metrics:            DailyMetric[];
  bySource:           SourceStat[];
  recentSubmissions:  PublicSubmission[];
}

export interface DailyMetric {
  date:             string;
  views:            number;
  scans:            number;
  submissions:      number;
  successfulActions: number;
}

export interface SourceStat {
  source:  LinkSource;
  scans:   number;
  label:   string | null;
  _count:  { submissions: number };
}

export interface PortalOverview {
  activeCampaigns:  number;
  totalCampaigns:   number;
  todayViews:       number;
  todayScans:       number;
  todaySubmissions: number;
  monthSubmissions: number;
  topCampaigns:     Array<PublicCampaign & { _count: { submissions: number } }>;
}

// ─── Public page data (no auth) ──────────────────────────────────────────────

export interface PublicPageData {
  campaign: {
    id:          string;
    title:       string;
    description: string | null;
    type:        CampaignType;
    scopeType:   CampaignScopeType;
    scopeId:     string | null;
    settings:    Record<string, unknown>;
    endsAt:      string | null;
  };
  link: { slug: string; source: LinkSource };
  tenant: { name: string; logo: string | null; country: string | null; currency: string; language: string } | null;
}
