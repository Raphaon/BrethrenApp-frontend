import { EntityStatus, MinistryMemberRole, MinistryType } from './enums';

export type GroupJoinMode = 'FREE' | 'APPROVAL' | 'INVITE_ONLY';

export interface Ministry {
  id: string;
  name: string;
  description?: string | null;
  assemblyId: string;
  assembly: { id: string; name: string };
  leaderId?: string | null;
  leader?: { id: string; firstName: string; lastName: string } | null;
  type?: MinistryType | null;
  status: EntityStatus;
  chatEnabled: boolean;
  memberListVisible: boolean;
  joinMode: GroupJoinMode;
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: { members: number };
}

export interface MinistryMember {
  id: string;
  ministryId: string;
  ministry?: { id: string; name: string; type?: MinistryType | null };
  memberId: string;
  member?: { id: string; firstName: string; lastName: string; matricule: string };
  role: MinistryMemberRole;
  joinedAt: string;
  leftAt?: string | null;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface MinistryStats {
  total: number;
  byRole: { role: MinistryMemberRole; count: number }[];
}

export interface CreateMinistryDto {
  name: string;
  assemblyId: string;
  type?: MinistryType;
  leaderId?: string | null;
  description?: string;
  status?: EntityStatus;
}

export type UpdateMinistryDto = Omit<Partial<CreateMinistryDto>, 'assemblyId'>;

export interface AddMinistryMemberDto {
  memberId: string;
  role?: MinistryMemberRole;
}
