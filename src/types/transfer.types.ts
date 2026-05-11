import { TransferStatus } from './enums';

export interface Transfer {
  id: string;
  memberId: string;
  member: { id: string; firstName: string; lastName: string; matricule: string };
  fromAssemblyId: string;
  fromAssembly: { id: string; name: string };
  toAssemblyId: string;
  toAssembly: { id: string; name: string };
  status: TransferStatus;
  reason: string;
  notes?: string | null;
  rejectionReason?: string | null;
  requestedBy: string;
  approvedBy?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTransferDto {
  memberId: string;
  fromAssemblyId: string;
  toAssemblyId: string;
  reason: string;
  notes?: string;
}

export interface RejectTransferDto {
  rejectionReason?: string;
}
