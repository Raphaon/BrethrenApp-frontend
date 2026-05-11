export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  PENDING = 'PENDING',
  SUSPENDED = 'SUSPENDED',
}

export enum MemberStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  TRANSFERRED = 'TRANSFERRED',
  DECEASED = 'DECEASED',
  EXCLUDED = 'EXCLUDED',
}

export enum Gender { MALE = 'MALE', FEMALE = 'FEMALE' }
export enum MaritalStatus {
  SINGLE = 'SINGLE',
  MARRIED = 'MARRIED',
  WIDOWED = 'WIDOWED',
  DIVORCED = 'DIVORCED',
}
export enum EntityStatus { ACTIVE = 'ACTIVE', INACTIVE = 'INACTIVE' }

export enum MinistryType {
  CHOIR = 'choir',
  YOUTH = 'youth',
  WOMEN = 'women',
  MEN = 'men',
  CHILDREN = 'children',
  PRAYER = 'prayer',
  EVANGELISM = 'evangelism',
  OTHER = 'other',
}
export enum MinistryMemberRole {
  LEADER = 'leader',
  ASSISTANT = 'assistant',
  SECRETARY = 'secretary',
  TRESURER = 'treasurer', 
  VICE_LEADER = 'vice_leader',
  MEMBER = 'member',
}

export enum TransferStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
}

export enum AnnouncementLevel {
  NATIONAL = 'NATIONAL',
  REGIONAL = 'REGIONAL',
  DISTRICT = 'DISTRICT',
  ASSEMBLY = 'ASSEMBLY',
  MINISTRY = 'MINISTRY',
}
export enum AnnouncementStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

export enum NewsPostStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

export enum NewsPostType {
  NEWS = 'NEWS',
  HIGHLIGHT = 'HIGHLIGHT',
  MESSAGE = 'MESSAGE',
  TESTIMONY = 'TESTIMONY',
  EVENT_RECAP = 'EVENT_RECAP',
}

export enum CircularLevel {
  NATIONAL = 'NATIONAL',
  REGIONAL = 'REGIONAL',
  DISTRICT = 'DISTRICT',
}
export enum CircularStatus { DRAFT = 'DRAFT', PUBLISHED = 'PUBLISHED' }

export enum EventLevel {
  NATIONAL = 'NATIONAL',
  REGIONAL = 'REGIONAL',
  DISTRICT = 'DISTRICT',
  ASSEMBLY = 'ASSEMBLY',
}
export enum EventStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
}

export enum AssignmentEntityType {
  ASSEMBLY = 'assembly',
  DISTRICT = 'district',
  REGION = 'region',
  PREACHING_POINT = 'preachingPoint',
}
export enum AssignmentStatus { ACTIVE = 'ACTIVE', CLOSED = 'CLOSED' }

export enum MessageType { TEXT = 'text', IMAGE = 'image', FILE = 'file' }
export enum NotificationStatus { UNREAD = 'UNREAD', READ = 'READ' }
export enum PastorStatus { ACTIVE = 'ACTIVE', INACTIVE = 'INACTIVE' }

export enum DonationStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}
export enum DonationMethod {
  CASH = 'CASH',
  MOBILE_MONEY = 'MOBILE_MONEY',
  BANK_TRANSFER = 'BANK_TRANSFER',
  CARD = 'CARD',
  OTHER = 'OTHER',
}

export enum AuditAction {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  LOGIN = 'LOGIN',
  LOGOUT = 'LOGOUT',
  TRANSFER = 'TRANSFER',
  ROLE_CHANGE = 'ROLE_CHANGE',
  ACCOUNT_ACTIVATE = 'ACCOUNT_ACTIVATE',
  ACCOUNT_DEACTIVATE = 'ACCOUNT_DEACTIVATE',
}
