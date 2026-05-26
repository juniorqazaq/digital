export type ScopeType = 'system' | 'organization_type' | 'organization';
export type SexType = 'MALE' | 'FEMALE';
export type LocalizedString = { ru: string; kk?: string; en?: string };

export const SCOPE_LABELS: Record<ScopeType, string> = {
  system: 'SYSTEM',
  organization_type: 'DEPARTMENT',
  organization: 'ORGANIZATION'
};

export const SEX_LABELS: Record<SexType, string> = {
  MALE: 'Мужской',
  FEMALE: 'Женский'
};

export function getLocalName(name: LocalizedString | string | undefined, fallback = ''): string {
  if (!name) return fallback;
  if (typeof name === 'string') return name;
  return name.ru || name.kk || name.en || fallback;
}

export interface PermissionGroup {
  id: string;
  code: string;
  name: LocalizedString;
}

export interface Permission {
  id: string;
  code: string;
  name: LocalizedString;
  description?: LocalizedString;
  isDelegable: boolean;
  isDangerous: boolean;
  group: PermissionGroup | null;
  createdAt: string;
  updatedAt: string;
}

export interface PermissionsListParams {
  page?: number;
  size?: number;
  code?: string;
  name?: string;
  group_id?: string;
  sort_by?: 'created_at';
  sort_order?: 'asc' | 'desc';
}

export interface OrgRef {
  id: string;
  name: LocalizedString;
}

export interface RoleListItem {
  id: string;
  name: LocalizedString;
  code: string;
  scopeType: ScopeType;
  organizationType: OrgRef | null;
  organization: OrgRef | null;
  isMain: boolean;
  startMenuItemCode: string | null;
}

export interface RoleDetail extends RoleListItem {
  permissions: Permission[];
}

export interface CreateRolePayload {
  name: LocalizedString;
  code: string;
  scopeType: ScopeType;
  organizationTypeId?: string;
  organizationId?: string;
  isMain?: boolean;
  startMenuItemCode?: string;
  permissionIds: string[];
}

export interface UpdateRolePayload {
  name: LocalizedString;
  code: string;
  scopeType: ScopeType;
  organizationTypeId?: string;
  isMain: boolean;
  startMenuItemCode?: string;
  permissionIds: string[];
}

export interface UserProfile {
  id: string;
  organization: { id: string; name: string };
  department: { id: string; name: string } | null;
  specialization: { id: string; name: string } | null;
  name?: string;
  email: string;
  phoneNumber: string | null;
  photoPath: string | null;
  isMain: boolean;
  isBlocked: boolean;
  blockReason?: string;
  unblockReason?: string;
  roles: { id: string; name: string }[];
}

export interface User {
  id: string;
  iin: string;
  lastName: string;
  firstName: string;
  patronymic: string | null;
  sex: SexType;
  login: string;
  profiles: UserProfile[];
}

export interface UpdateUserPayload {
  iin?: string;
  lastName: string;
  firstName: string;
  patronymic?: string;
  sex: SexType;
  login: string;
}

export interface CreateProfilePayload {
  name: string;
  organizationId: string;
  departmentId?: string;
  specializationId: string;
  email: string;
  phoneNumber?: string;
  photoPath?: string | null;
  isMain?: boolean;
  roleId: string;
}

export interface UpdateProfilePayload {
  name: string;
  departmentId?: string;
  specializationId: string;
  email: string;
  phoneNumber?: string | null;
  photoPath?: string | null;
  isMain: boolean;
  isBlocked: boolean;
  roleId: string;
}

export interface BlockProfilePayload {
  reason: string;
  endDate?: string;
}

export interface Pagination {
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: Pagination;
}

export interface ResultResponse<T> {
  result: T;
}

export interface UserUpdateResponse {
  userId: string;
}

export interface ResetPasswordResponse {
  userId: string;
  temporaryPassword: string;
}

export interface ApiError {
  message: string;
  status: number;
  timestamp?: string;
}

export interface SelectOption {
  id: string;
  name: string;
}
