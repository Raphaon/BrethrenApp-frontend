import { EntityStatus, MinistryType } from './enums';

export interface DashboardStats {
  members: {
    total: number;
    male: number;
    female: number;
    active: number;
    inactive: number;
    transferred: number;
  };
  geography: {
    regions: number | null;
    districts: number | null;
    assemblies: number;
    preachingPoints: number;
    ministries: number;
  };
  transfers: {
    recent: number;
    pending: number;
  };
}

export interface RegionStats {
  regionId: string;
  regionName: string;
  districtCount: number;
  assemblyCount: number;
  memberCount: number;
}

export interface DistrictStats {
  districtId: string;
  districtName: string;
  regionName: string;
  assemblyCount: number;
  memberCount: number;
}

export interface AssemblyStats {
  id: string;
  name: string;
  status: EntityStatus;
  district: { id: string; name: string; region: { id: string; name: string } };
  _count: { members: number; ministries: number; preachingPoints: number };
}

export interface MinistryStatItem {
  ministryId: string;
  ministryName: string;
  type?: MinistryType | null;
  assemblyName: string;
  memberCount: number;
}

export interface MemberEvolutionPoint {
  month: string;
  total: number;
  male: number;
  female: number;
}

export interface GeoEntity {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  address?: string | null;
}

export interface GeoData {
  assemblies: GeoEntity[];
  preachingPoints: GeoEntity[];
  districts: Omit<GeoEntity, 'address'>[];
}
