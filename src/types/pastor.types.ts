import { PastorStatus } from './enums';

export interface PastorSpouse {
  id: string;
  pastorId: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  email?: string | null;
  birthDate?: string | null;
  profession?: string | null;
  notes?: string | null;
}

export interface PastorChild {
  id: string;
  pastorId: string;
  firstName: string;
  lastName: string;
  gender: 'MALE' | 'FEMALE';
  birthDate?: string | null;
}

export interface PastorDiploma {
  id: string;
  pastorId: string;
  type: 'BACCALAUREAT' | 'LICENCE' | 'MASTER' | 'DOCTORAT' | 'DIPLOME_THEOLOGIE' | 'CERTIFICAT_THEOLOGIE' | 'AUTRE';
  title: string;
  institution?: string | null;
  year?: number | null;
  notes?: string | null;
}

export interface Pastor {
  id: string;
  memberId: string;
  member: {
    id: string;
    firstName: string;
    lastName: string;
    matricule: string;
    phone?: string | null;
    email?: string | null;
    gender?: string | null;
    birthDate?: string | null;
    photo?: string | null;
    address?: string | null;
    profession?: string | null;
    maritalStatus?: string | null;
  };
  title?: string | null;
  ordainedAt?: string | null;
  assemblyId?: string | null;
  assembly?: {
    id: string;
    name: string;
    district?: {
      id: string;
      name: string;
      region?: { id: string; name: string; code?: string | null } | null;
    } | null;
  } | null;
  status: PastorStatus;
  spouse?: PastorSpouse | null;
  children?: PastorChild[];
  diplomas?: PastorDiploma[];
  assignments?: Array<{
    id: string;
    role?: string | null;
    startDate: string;
    endDate?: string | null;
    status: string;
    assembly?: { id: string; name: string } | null;
    district?: { id: string; name: string } | null;
    region?: { id: string; name: string } | null;
  }>;
  yearsService?: number | null;
  yearsRemaining?: number | null;
  retirementDate?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePastorDto {
  memberId: string;
  title?: string;
  ordainedAt?: string | null;
  assemblyId?: string | null;
  status?: PastorStatus;
}

export type UpdatePastorDto = Omit<Partial<CreatePastorDto>, 'memberId'>;

export interface NewVisitor {
  id: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  email?: string | null;
  gender: 'MALE' | 'FEMALE';
  address?: string | null;
  birthDate?: string | null;
  firstVisitDate: string;
  assemblyId: string;
  assembly?: { id: string; name: string } | null;
  status: 'NEW' | 'CONTACTED' | 'FOLLOWING_UP' | 'INTEGRATED' | 'INACTIVE';
  notes?: string | null;
  contacts?: NewVisitorContact[];
  createdAt: string;
  updatedAt: string;
}

export interface NewVisitorContact {
  id: string;
  newVisitorId: string;
  contactType: 'FIRST_CALL' | 'SECOND_CALL' | 'THIRD_CALL' | 'OTHER_CALL' | 'VISIT' | 'WELCOME_MESSAGE' | 'OTHER';
  contactDate: string;
  notes?: string | null;
  contactedBy?: string | null;
  createdAt: string;
}
