export type PlanCode = 'FREE' | 'STARTER' | 'PRO' | 'PREMIUM' | 'ENTERPRISE';

export interface Plan {
  id: string;
  code: PlanCode;
  name: string;
  description?: string | null;
  monthlyPriceCents: number;
  yearlyPriceCents?: number | null;
  currency: string;
  maxAssemblies?: number | null;
  maxMembers?: number | null;
  maxAdminUsers?: number | null;
  maxRegions?: number | null;
  maxDistricts?: number | null;
  maxPreachingPoints?: number | null;
  maxMinistries?: number | null;
  maxGroups?: number | null;
  allowRegions: boolean;
  allowDistricts: boolean;
  allowAdvancedReports: boolean;
  allowBranding: boolean;
  allowPublicApi: boolean;
  isActive: boolean;
}

export interface Subscription {
  id: string;
  status: 'TRIALING' | 'ACTIVE' | 'PAST_DUE' | 'CANCELLED' | 'EXPIRED';
  currentPeriodStart?: string | null;
  currentPeriodEnd?: string | null;
  trialEndsAt?: string | null;
  plan: Plan;
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'CANCELLED' | 'DELETED';
  logo?: string | null;
  country?: string | null;
  currency: string;
  language: string;
  timezone: string;
  subscription?: Subscription | null;
}

export interface TenantUsage {
  plan: Plan;
  usage: {
    regions: number;
    districts: number;
    assemblies: number;
    members: number;
    preachingPoints: number;
    ministries: number;
    adminUsers: number;
  };
  limits: Record<string, number | null | undefined>;
  features: Record<string, boolean>;
}
