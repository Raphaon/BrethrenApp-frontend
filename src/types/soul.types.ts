export type SoulType = 'NA' | 'NC';
export type AgeRange = 'CHILD' | 'TEEN' | 'YOUNG_ADULT' | 'ADULT' | 'MIDDLE' | 'SENIOR';
export type InviterType = 'DISCIPLE_MAKER' | 'MEMBER' | 'CAMPAIGN' | 'EXTERNAL';
export type FDStatus = 'ACTIVE' | 'INACTIVE' | 'DISSOLVED';
export type SoulAttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
export type AbsenceReason = 'TRAVEL' | 'ILLNESS' | 'WORK' | 'TRANSPORT' | 'PROMISE_NOT_KEPT' | 'UNREACHABLE' | 'NO_RETURN' | 'OTHER';
export type JourneyStepType = 'WELCOME_CALL' | 'VISIT' | 'LESSON' | 'FD_INTEGRATION' | 'BAPTISM_PREP' | 'REVIEW' | 'OTHER';
export type JourneyInstanceStatus = 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED' | 'PAUSED';
export type StepStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED';
export type RecoveryCaseStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type RecoveryDecision = 'REINTEGRATED' | 'EXTENDED' | 'LONG_TERM' | 'REMOVED';
export type TaskType = 'CALL' | 'VISIT' | 'WAKE_UP_CALL' | 'REMINDER' | 'LESSON' | 'FD_INVITE' | 'OTHER';
export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED';

export type SoulStatus =
  | 'NEW' | 'CONTACTED' | 'FOLLOWING_UP' | 'INTEGRATED' | 'INACTIVE'
  | 'ASSIGNED' | 'VISITED' | 'RETURNED_ONCE' | 'RETURNED_TWICE'
  | 'IN_FD' | 'IN_FOUNDATION' | 'CONSOLIDATED' | 'ACTIVE_MEMBER'
  | 'SERVING' | 'DISCIPLE_MAKER_TRAINEE' | 'DISCIPLE_MAKER'
  | 'AT_RISK' | 'TASK_FORCE' | 'LOST' | 'ARCHIVED';

export interface Soul {
  id: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  phone2?: string | null;
  email?: string | null;
  gender: 'MALE' | 'FEMALE';
  address?: string | null;
  neighborhood?: string | null;
  birthDate?: string | null;
  firstVisitDate: string;
  assemblyId: string;
  assembly?: { id: string; name: string };
  status: SoulStatus;
  soulType: SoulType;
  ageRange?: AgeRange | null;
  language?: string | null;
  notes?: string | null;
  riskScore: number;
  consecutiveAbsences: number;
  lastContactDate?: string | null;
  lastCulteDate?: string | null;
  familyOfDisciplesId?: string | null;
  familyOfDisciples?: { id: string; name: string } | null;
  primaryMakerProfileId?: string | null;
  primaryMaker?: { id: string; member: { id: string; firstName: string; lastName: string } } | null;
  secondaryMaker?: { id: string; member: { id: string; firstName: string; lastName: string } } | null;
  consentToContact: boolean;
  transportNeeded: boolean;
  prayerNeeded: boolean;
  invitedByMemberId?: string | null;
  inviterType?: InviterType | null;
  createdAt: string;
  updatedAt: string;
}

export interface FamilyOfDisciples {
  id: string;
  tenantId: string;
  assemblyId: string;
  assembly?: { id: string; name: string };
  name: string;
  description?: string | null;
  status: FDStatus;
  leaderId: string;
  leader?: { id: string; firstName: string; lastName: string };
  deputyLeaderId?: string | null;
  deputy?: { id: string; firstName: string; lastName: string } | null;
  supervisorId?: string | null;
  supervisor?: { id: string; firstName: string; lastName: string } | null;
  goal: number;
  _count?: { souls: number; makers: number };
  createdAt: string;
  updatedAt: string;
}

export interface DiscipleMakerProfile {
  id: string;
  tenantId: string;
  memberId: string;
  member?: { id: string; firstName: string; lastName: string; phone?: string | null; photo?: string | null };
  familyId?: string | null;
  family?: { id: string; name: string } | null;
  partnerId?: string | null;
  partner?: { id: string; firstName: string; lastName: string } | null;
  maxLoad: number;
  isActive: boolean;
  startedAt: string;
  _count?: { primarySouls: number; secondarySouls: number };
}

export interface SoulCulteAttendance {
  id: string;
  soulId: string;
  soul?: { id: string; firstName: string; lastName: string };
  culteDate: string;
  eventId?: string | null;
  status: SoulAttendanceStatus;
  absenceReason?: AbsenceReason | null;
  promisedToCome: boolean;
  wakeUpCallDone: boolean;
  transportNeeded: boolean;
  transportOffered: boolean;
  notes?: string | null;
  recordedById: string;
  recordedBy?: { id: string; firstName: string; lastName: string };
  createdAt: string;
}

export interface ConsolidationJourneyTemplate {
  id: string;
  tenantId: string;
  name: string;
  description?: string | null;
  durationDays: number;
  isDefault: boolean;
  isActive: boolean;
  steps: ConsolidationStepTemplate[];
  _count?: { journeys: number };
  createdAt: string;
  updatedAt: string;
}

export interface ConsolidationStepTemplate {
  id: string;
  templateId: string;
  title: string;
  description?: string | null;
  dueAfterDays: number;
  order: number;
  isRequired: boolean;
  stepType: JourneyStepType;
}

export interface SoulConsolidationJourney {
  id: string;
  soulId: string;
  templateId: string;
  template?: ConsolidationJourneyTemplate;
  status: JourneyInstanceStatus;
  startedAt: string;
  completedAt?: string | null;
  notes?: string | null;
  steps?: SoulJourneyStepProgress[];
}

export interface SoulJourneyStepProgress {
  id: string;
  journeyId: string;
  stepTemplateId: string;
  stepTemplate?: ConsolidationStepTemplate;
  status: StepStatus;
  completedAt?: string | null;
  completedById?: string | null;
  notes?: string | null;
}

export interface RecoveryCase {
  id: string;
  soulId: string;
  soul?: { id: string; firstName: string; lastName: string; status: SoulStatus };
  tenantId: string;
  reason: string;
  openedAt: string;
  openedById: string;
  openedBy?: { id: string; firstName: string; lastName: string };
  assignedToId?: string | null;
  assignedTo?: { id: string; firstName: string; lastName: string } | null;
  status: RecoveryCaseStatus;
  decision?: RecoveryDecision | null;
  closedAt?: string | null;
  closedById?: string | null;
  closedBy?: { id: string; firstName: string; lastName: string } | null;
  notes?: string | null;
}

export interface FollowUpTask {
  id: string;
  tenantId: string;
  soulId: string;
  soul?: { id: string; firstName: string; lastName: string };
  assignedToId: string;
  assignedTo?: { id: string; firstName: string; lastName: string };
  createdById: string;
  createdBy?: { id: string; firstName: string; lastName: string };
  type: TaskType;
  dueAt: string;
  status: TaskStatus;
  completedAt?: string | null;
  notes?: string | null;
  createdAt: string;
}

export interface SoulKpis {
  total: number;
  newLast7d: number;
  atRisk: number;
  inFd: number;
  consolidated: number;
  unassigned: number;
}

export interface FamilyKpis {
  totalSouls: number;
  atRisk: number;
  consolidated: number;
  makers: number;
  retentionRate: string;
  goal: number;
  goalProgress: string;
}

export interface MakerKpis {
  primarySouls: number;
  secondarySouls: number;
  totalLoad: number;
  maxLoad: number;
  loadPercentage: string;
  atRisk: number;
  consolidated: number;
}
