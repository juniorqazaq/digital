import { organizationTypes, organizations, permissions as seedPermissions, roles as seedRoles, user as seedUser } from './data';
import type {
  ApiError,
  BlockProfilePayload,
  CreateProfilePayload,
  CreateRolePayload,
  PaginatedResponse,
  Permission,
  PermissionsListParams,
  ResetPasswordResponse,
  ResultResponse,
  RoleDetail,
  RoleListItem,
  ScopeType,
  SelectOption,
  UpdateProfilePayload,
  UpdateRolePayload,
  UpdateUserPayload,
  User,
  UserProfile,
  UserUpdateResponse
} from './types';

const delay = (ms = 160) => new Promise((resolve) => window.setTimeout(resolve, ms));

let rolesStore: RoleDetail[] = seedRoles.map((role) => ({ ...role, permissions: [...role.permissions] }));
let userStore: User = { ...seedUser, profiles: seedUser.profiles.map((profile) => ({ ...profile, roles: [...profile.roles] })) };

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init
  });

  if (!response.ok) {
    let error: ApiError = { message: `Request failed: ${response.status}`, status: response.status };
    try {
      error = (await response.json()) as ApiError;
    } catch {
      error = { message: `Request failed: ${response.status}`, status: response.status };
    }
    throw error;
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

function paginate<T>(items: T[], page = 1, size = 10): PaginatedResponse<T> {
  const start = (page - 1) * size;
  return {
    items: items.slice(start, start + size),
    pagination: {
      page,
      size,
      totalItems: items.length,
      totalPages: Math.max(1, Math.ceil(items.length / size))
    }
  };
}

function roleListItem(role: RoleDetail): RoleListItem {
  const { permissions: _permissions, ...item } = role;
  return item;
}

function payloadToRole(payload: CreateRolePayload | UpdateRolePayload, id: string, current?: RoleDetail): RoleDetail {
  const organization = 'organizationId' in payload && payload.organizationId ? organizations.find((item) => item.id === payload.organizationId) : undefined;
  const organizationType = payload.organizationTypeId ? organizationTypes.find((item) => item.id === payload.organizationTypeId) : undefined;
  return {
    id,
    name: payload.name,
    code: payload.code.toUpperCase(),
    scopeType: payload.scopeType,
    organizationType: organizationType ? { id: organizationType.id, name: { ru: organizationType.name } } : current?.organizationType ?? null,
    organization: organization ? { id: organization.id, name: { ru: organization.name } } : current?.organization ?? null,
    isMain: Boolean(payload.isMain),
    startMenuItemCode: payload.startMenuItemCode || null,
    permissions: seedPermissions.filter((permission) => payload.permissionIds.includes(permission.id))
  };
}

function profileFromCreate(payload: CreateProfilePayload): UserProfile {
  const organization = organizations.find((item) => item.id === payload.organizationId) ?? organizations[0];
  const department = payload.departmentId ? { id: payload.departmentId, name: payload.departmentId } : null;
  const specialization = { id: payload.specializationId, name: payload.specializationId };
  const role = rolesStore.find((item) => item.id === payload.roleId);

  return {
    id: crypto.randomUUID(),
    name: payload.name,
    organization,
    department,
    specialization,
    email: payload.email,
    phoneNumber: payload.phoneNumber ?? null,
    photoPath: payload.photoPath ?? null,
    isMain: Boolean(payload.isMain),
    isBlocked: false,
    roles: role ? [{ id: role.id, name: role.name.ru }] : []
  };
}

export const api = {
  async getRoles(params: { page?: number; size?: number; search?: string; scopeType?: ScopeType }): Promise<PaginatedResponse<RoleListItem>> {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.size) query.set('size', String(params.size));
    if (params.search) query.set('search', params.search);
    if (params.scopeType) query.set('scopeType', params.scopeType);

    try {
      return await request<PaginatedResponse<RoleListItem>>(`/api/v1/iam/roles?${query.toString()}`);
    } catch {
      await delay();
      const search = params.search?.toLowerCase() ?? '';
      const filtered = rolesStore.filter((role) => {
        const matchesSearch = !search || `${role.name.ru} ${role.code}`.toLowerCase().includes(search);
        const matchesScope = !params.scopeType || role.scopeType === params.scopeType;
        return matchesSearch && matchesScope;
      });
      return paginate(filtered.map(roleListItem), params.page, params.size);
    }
  },

  async getRole(id: string): Promise<RoleDetail> {
    try {
      const response = await request<ResultResponse<RoleDetail>>(`/api/v1/iam/roles/${id}`);
      return response.result;
    } catch {
      await delay();
      return rolesStore.find((role) => role.id === id) ?? rolesStore[0];
    }
  },

  async createRole(payload: CreateRolePayload): Promise<RoleDetail> {
    try {
      const response = await request<ResultResponse<RoleDetail>>('/api/v1/iam/roles', { method: 'POST', body: JSON.stringify(payload) });
      return response.result;
    } catch {
      await delay();
      if (rolesStore.some((role) => role.code === payload.code.toUpperCase())) {
        throw { message: 'Роль с таким кодом уже существует', status: 409 } satisfies ApiError;
      }
      const role = payloadToRole(payload, crypto.randomUUID());
      rolesStore = [role, ...rolesStore];
      return role;
    }
  },

  async updateRole(id: string, payload: UpdateRolePayload): Promise<RoleDetail> {
    try {
      const response = await request<ResultResponse<RoleDetail>>(`/api/v1/iam/roles/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
      return response.result;
    } catch {
      await delay();
      const current = rolesStore.find((role) => role.id === id);
      const role = payloadToRole(payload, id, current);
      rolesStore = rolesStore.map((item) => (item.id === id ? role : item));
      return role;
    }
  },

  async deleteRole(id: string): Promise<void> {
    try {
      await request<void>(`/api/v1/iam/roles/${id}`, { method: 'DELETE' });
    } catch {
      await delay();
      rolesStore = rolesStore.filter((role) => role.id !== id);
    }
  },

  async getPermissions(params: PermissionsListParams): Promise<PaginatedResponse<Permission>> {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) query.set(key, String(value));
    });

    try {
      return await request<PaginatedResponse<Permission>>(`/api/iam/permissions?${query.toString()}`);
    } catch {
      await delay();
      const term = (params.code || params.name || '').toLowerCase();
      const filtered = seedPermissions.filter((permission) => {
        if (!term) return true;
        return permission.code.toLowerCase().includes(term) || permission.name.ru.toLowerCase().includes(term);
      });
      return paginate(filtered, params.page, params.size ?? 100);
    }
  },

  async getUser(id: string): Promise<User> {
    try {
      return await request<User>(`/api/v1/iam/users/${id}`);
    } catch {
      await delay();
      return { ...userStore, id };
    }
  },

  async updateUser(id: string, payload: UpdateUserPayload): Promise<UserUpdateResponse> {
    try {
      return await request<UserUpdateResponse>(`/api/v1/iam/users/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
    } catch {
      await delay();
      userStore = { ...userStore, ...payload, id, patronymic: payload.patronymic ?? null };
      return { userId: id };
    }
  },

  async deleteUser(id: string): Promise<UserUpdateResponse> {
    try {
      return await request<UserUpdateResponse>(`/api/v1/iam/users/${id}`, { method: 'DELETE' });
    } catch {
      await delay();
      return { userId: id };
    }
  },

  async resetPassword(id: string): Promise<ResetPasswordResponse> {
    try {
      return await request<ResetPasswordResponse>(`/api/v1/iam/users/${id}/password-reset`, { method: 'POST', body: JSON.stringify({}) });
    } catch {
      await delay();
      return { userId: id, temporaryPassword: 'xK9#mP2q' };
    }
  },

  async createProfile(payload: CreateProfilePayload): Promise<UserProfile> {
    try {
      const response = await request<ResultResponse<{ userId: string; profiles: UserProfile[]; temporaryPassword?: string }>>('/api/v1/iam/users', {
        method: 'POST',
        body: JSON.stringify({ ...userStore, profiles: [payload] })
      });
      return response.result.profiles[0];
    } catch {
      await delay();
      const profile = profileFromCreate(payload);
      userStore = { ...userStore, profiles: [profile, ...userStore.profiles] };
      return profile;
    }
  },

  async updateProfile(profileId: string, payload: UpdateProfilePayload): Promise<UserProfile> {
    try {
      const response = await request<ResultResponse<UserProfile>>(`/api/v1/iam/user-profiles/${profileId}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      return response.result;
    } catch {
      await delay();
      const current = userStore.profiles.find((profile) => profile.id === profileId) ?? userStore.profiles[0];
      const role = rolesStore.find((item) => item.id === payload.roleId);
      const profile: UserProfile = {
        ...current,
        name: payload.name,
        department: payload.departmentId ? { id: payload.departmentId, name: payload.departmentId } : null,
        specialization: payload.specializationId ? { id: payload.specializationId, name: payload.specializationId } : null,
        email: payload.email,
        phoneNumber: payload.phoneNumber ?? null,
        photoPath: payload.photoPath ?? null,
        isMain: payload.isMain,
        isBlocked: payload.isBlocked,
        roles: role ? [{ id: role.id, name: role.name.ru }] : current.roles
      };
      userStore = { ...userStore, profiles: userStore.profiles.map((item) => (item.id === profileId ? profile : item)) };
      return profile;
    }
  },

  async deleteProfile(profileId: string): Promise<void> {
    try {
      await request<void>(`/api/v1/iam/user-profiles/${profileId}`, { method: 'DELETE' });
    } catch {
      await delay();
      userStore = { ...userStore, profiles: userStore.profiles.filter((profile) => profile.id !== profileId) };
    }
  },

  async blockProfile(profileId: string, payload: BlockProfilePayload): Promise<{ profileId: string; isBlocked: true }> {
    try {
      return await request<{ profileId: string; isBlocked: true }>(`/api/v1/iam/user-profiles/${profileId}/block`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      await delay();
      userStore = {
        ...userStore,
        profiles: userStore.profiles.map((profile) =>
          profile.id === profileId
            ? { ...profile, isBlocked: true, blockReason: payload.reason, unblockReason: undefined }
            : profile
        )
      };
      return { profileId, isBlocked: true };
    }
  },

  async unblockProfile(profileId: string, payload: { reason: string }): Promise<{ profileId: string; isBlocked: false }> {
    try {
      return await request<{ profileId: string; isBlocked: false }>(`/api/v1/iam/user-profiles/${profileId}/unblock`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      await delay();
      userStore = {
        ...userStore,
        profiles: userStore.profiles.map((profile) =>
          profile.id === profileId
            ? { ...profile, isBlocked: false, unblockReason: payload.reason, blockReason: undefined }
            : profile
        )
      };
      return { profileId, isBlocked: false };
    }
  },

  async uploadFile(file: File): Promise<{ filePath: string }> {
    const body = new FormData();
    body.append('file', file);
    body.append('folder', 'avatars');

    try {
      const response = await fetch('/api/v1/iam/upload/files', { method: 'POST', body });
      if (!response.ok) throw { message: 'Не удалось загрузить файл', status: response.status } satisfies ApiError;
      return response.json() as Promise<{ filePath: string }>;
    } catch {
      await delay();
      return { filePath: URL.createObjectURL(file) };
    }
  }
};
