import { EntityStatus } from './enums';

export interface Country {
  id: string;
  name: string;
  code: string;
  status: EntityStatus;
  createdAt: string;
  updatedAt: string;
}


export interface Region {
  id: string;
  name: string;
  code?: string | null;
  description?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  status: EntityStatus;
  countryId: string | null;
  hqAssemblyId?: string | null;
  hqAssembly?: { id: string; name: string } | null;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { districts: number };
}

export interface District {
  id: string;
  name: string;
  code?: string | null;
  description?: string | null;
  regionId: string;
  region: { id: string; name: string };
  latitude?: number | null;
  longitude?: number | null;
  status: EntityStatus;
  hqAssemblyId?: string | null;
  hqAssembly?: { id: string; name: string } | null;
  createdAt: string;
  updatedAt: string;
  _count?: { assemblies: number };
}

export interface Assembly {
  id: string;
  name: string;
  code?: string | null;
  districtId: string;
  district: { id: string; name: string; region: { id: string; name: string } };
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  status: EntityStatus;
  foundedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { members: number; ministries: number; preachingPoints: number };
}

export interface PreachingPoint {
  id: string;
  name: string;
  assemblyId: string;
  assembly: { id: string; name: string };
  address?: string | null;
  leaderId?: string | null;
  phone?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  status: EntityStatus;
  foundedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { members: number };
}

