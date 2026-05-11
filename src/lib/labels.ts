// Central enum → French label mappings. Always use these instead of raw enum values in the UI.

export const MINISTRY_TYPE_LABELS: Record<string, string> = {
  choir: 'Chorale',
  youth: 'Jeunesse',
  women: 'Femmes',
  men: 'Hommes',
  children: 'Enfants',
  prayer: 'Prière',
  evangelism: 'Évangélisation',
  other: 'Autre',
};

export const LEVEL_LABELS: Record<string, string> = {
  NATIONAL: 'National',
  REGIONAL: 'Régional',
  DISTRICT: 'District',
  ASSEMBLY: 'Assemblée',
  MINISTRY: 'Ministère',
};

export const ENTITY_TYPE_LABELS: Record<string, string> = {
  assembly: 'Assemblée',
  district: 'District',
  region: 'Région',
  preachingPoint: 'Point de prêche',
};

export const AUDIT_ACTION_LABELS: Record<string, string> = {
  CREATE: 'Création',
  UPDATE: 'Modification',
  DELETE: 'Suppression',
  LOGIN: 'Connexion',
  LOGOUT: 'Déconnexion',
  TRANSFER: 'Transfert',
  TRANSFER_APPROVE: 'Approbation transfert',
  ROLE_CHANGE: 'Changement de rôle',
  ACCOUNT_ACTIVATE: 'Activation compte',
  ACCOUNT_DEACTIVATE: 'Désactivation compte',
  PUBLISH: 'Publication',
  ARCHIVE: 'Archivage',
};

export const AUDIT_ENTITY_LABELS: Record<string, string> = {
  User: 'Utilisateur',
  Member: 'Membre',
  Pastor: 'Pasteur',
  Assembly: 'Assemblée',
  District: 'District',
  Region: 'Région',
  Ministry: 'Ministère',
  Announcement: 'Annonce',
  Circular: 'Circulaire',
  Event: 'Événement',
  Transfer: 'Transfert',
  Assignment: 'Affectation',
  Role: 'Rôle',
  Permission: 'Permission',
};

export const NOTIFICATION_STATUS_LABELS: Record<string, string> = {
  UNREAD: 'Non lu',
  READ: 'Lu',
};

export const GENDER_LABELS: Record<string, string> = {
  MALE: 'Homme',
  FEMALE: 'Femme',
};

export const MEMBER_STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Actif',
  INACTIVE: 'Inactif',
  TRANSFERRED: 'Transféré',
  DECEASED: 'Décédé',
  EXCLUDED: 'Exclu',
};

export const TRANSFER_STATUS_LABELS: Record<string, string> = {
  PENDING: 'En attente',
  APPROVED: 'Approuvé',
  REJECTED: 'Rejeté',
  CANCELLED: 'Annulé',
};

export const ASSIGNMENT_ROLE_LABELS: Record<string, string> = {
  PASTEUR_PRINCIPAL: 'Pasteur principal',
  PASTEUR_ASSISTANT: 'Pasteur assistant',
  PASTEUR_STAGIAIRE: 'Pasteur stagiaire',
  ADMINISTRATEUR_REGIONAL: 'Administrateur régional',
  AUTRE: 'Autre',
};

export const USER_STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Actif',
  INACTIVE: 'Inactif',
  PENDING: 'En attente',
  SUSPENDED: 'Suspendu',
};

export const MARITAL_STATUS_LABELS: Record<string, string> = {
  SINGLE: 'Célibataire',
  MARRIED: 'Marié(e)',
  WIDOWED: 'Veuf/Veuve',
  DIVORCED: 'Divorcé(e)',
};

export const ENTITY_STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Actif',
  INACTIVE: 'Inactif',
};

export const PASTOR_STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Actif',
  INACTIVE: 'Inactif',
};
