import { DonationMethod, DonationStatus } from './enums';

export interface Donation {
  id: string;
  reference: string;
  amount: string;
  currency: string;
  method: DonationMethod;
  status: DonationStatus;
  purpose?: string | null;
  notes?: string | null;
  provider?: string | null;
  providerReference?: string | null;
  paidAt?: string | null;
  createdAt: string;
  user?: { id: string; firstName: string; lastName: string; email: string } | null;
  member?: { id: string; firstName: string; lastName: string; matricule: string } | null;
  assembly?: { id: string; name: string } | null;
}

export interface CreateDonationDto {
  amount: number;
  currency?: string;
  method: DonationMethod;
  purpose?: string;
  notes?: string;
  provider?: string;
  providerReference?: string;
  memberId?: string | null;
  assemblyId?: string | null;
}

export interface UpdateDonationStatusDto {
  status: DonationStatus;
  notes?: string;
  paidAt?: string | null;
  providerReference?: string;
}
