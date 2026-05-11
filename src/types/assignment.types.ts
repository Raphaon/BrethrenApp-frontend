import { AssignmentEntityType, AssignmentStatus } from './enums';

export interface Assignment {
  id: string;
  pastorId: string;
  pastor: { id: string; title?: string | null; member: { id: string; firstName: string; lastName: string } };
  entityType: AssignmentEntityType;
  assemblyId?: string | null;
  assembly?: { id: string; name: string } | null;
  districtId?: string | null;
  district?: { id: string; name: string } | null;
  regionId?: string | null;
  region?: { id: string; name: string } | null;
  role?: string | null;
  startDate: string;
  endDate?: string | null;
  status: AssignmentStatus;
  notes?: string | null;
  createdAt: string;
}

export interface CreateAssignmentDto {
  pastorId: string;
  entityType: AssignmentEntityType;
  assemblyId?: string;
  districtId?: string;
  regionId?: string;
  role?: string;
  startDate: string;
  notes?: string;
}

export interface CloseAssignmentDto {
  endDate: string;
  notes?: string;
}
