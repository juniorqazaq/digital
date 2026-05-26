import { message } from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from './api';
import type {
  ApiError,
  BlockProfilePayload,
  CreateProfilePayload,
  CreateRolePayload,
  PaginatedResponse,
  Permission,
  PermissionsListParams,
  ResetPasswordResponse,
  RoleDetail,
  RoleListItem,
  ScopeType,
  UpdateProfilePayload,
  UpdateRolePayload,
  UpdateUserPayload,
  User,
  UserProfile
} from './types';

function getErrorMessage(error: unknown, fallback: string): string {
  const apiError = error as Partial<ApiError>;
  return typeof apiError.message === 'string' ? apiError.message : fallback;
}

export function useDebouncedValue<T>(value: T, delayMs = 350): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [delayMs, value]);

  return debounced;
}

export function useRoles(params: { page: number; size: number; search: string; scopeType?: ScopeType }) {
  const { page, size, search, scopeType } = params;
  const [data, setData] = useState<PaginatedResponse<RoleListItem> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await api.getRoles({ page, size, search, scopeType }));
    } catch (caught) {
      setError(caught as ApiError);
      message.error(getErrorMessage(caught, 'Не удалось загрузить роли'));
    } finally {
      setLoading(false);
    }
  }, [page, size, search, scopeType]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return { data, loading, error, refetch };
}

export function useRole(id: string | null) {
  const [data, setData] = useState<RoleDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const refetch = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      setData(await api.getRole(id));
    } catch (caught) {
      setError(caught as ApiError);
      message.error(getErrorMessage(caught, 'Не удалось загрузить роль'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return { data, loading, error, refetch };
}

export function usePermissions(params: PermissionsListParams) {
  const { page, size, code, name, group_id, sort_by, sort_order } = params;
  const [data, setData] = useState<PaginatedResponse<Permission> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await api.getPermissions({ page, size, code, name, group_id, sort_by, sort_order }));
    } catch (caught) {
      setError(caught as ApiError);
      message.error(getErrorMessage(caught, 'Не удалось загрузить права'));
    } finally {
      setLoading(false);
    }
  }, [page, size, code, name, group_id, sort_by, sort_order]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return { data, loading, error, refetch };
}

export function useCreateRole(refetch: () => Promise<void>) {
  const [loading, setLoading] = useState(false);
  const mutate = async (payload: CreateRolePayload) => {
    setLoading(true);
    try {
      await api.createRole(payload);
      message.success('Роль создана');
      await refetch();
    } catch (caught) {
      message.error(getErrorMessage(caught, 'Не удалось создать роль'));
      throw caught;
    } finally {
      setLoading(false);
    }
  };
  return { mutate, loading };
}

export function useUpdateRole(refetch: () => Promise<void>) {
  const [loading, setLoading] = useState(false);
  const mutate = async (id: string, payload: UpdateRolePayload) => {
    setLoading(true);
    try {
      await api.updateRole(id, payload);
      message.success('Роль сохранена');
      await refetch();
    } catch (caught) {
      message.error(getErrorMessage(caught, 'Не удалось сохранить роль'));
      throw caught;
    } finally {
      setLoading(false);
    }
  };
  return { mutate, loading };
}

export function useDeleteRole(refetch: () => Promise<void>) {
  const [loading, setLoading] = useState(false);
  const [conflictMessage, setConflictMessage] = useState<string | null>(null);

  const mutate = async (id: string) => {
    setLoading(true);
    setConflictMessage(null);
    try {
      await api.deleteRole(id);
      message.success('Роль удалена');
      await refetch();
    } catch (caught) {
      const apiError = caught as ApiError;
      if (apiError.status === 409) {
        setConflictMessage(apiError.message);
      } else {
        message.error(getErrorMessage(caught, 'Не удалось удалить роль'));
      }
      throw caught;
    } finally {
      setLoading(false);
    }
  };

  return { mutate, loading, conflictMessage, clearConflict: () => setConflictMessage(null) };
}

export function useUser(id: string) {
  const [data, setData] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await api.getUser(id));
    } catch (caught) {
      setError(caught as ApiError);
      message.error(getErrorMessage(caught, 'Не удалось загрузить пользователя'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return { data, loading, error, refetch };
}

export function useUpdateUser(refetch: () => Promise<void>) {
  const [loading, setLoading] = useState(false);
  const mutate = async (id: string, payload: UpdateUserPayload) => {
    setLoading(true);
    try {
      await api.updateUser(id, payload);
      message.success('Данные успешно сохранены');
      await refetch();
    } catch (caught) {
      message.error(getErrorMessage(caught, 'Не удалось сохранить данные'));
      throw caught;
    } finally {
      setLoading(false);
    }
  };
  return { mutate, loading };
}

export function useDeleteUser() {
  const [loading, setLoading] = useState(false);
  const mutate = async (id: string) => {
    setLoading(true);
    try {
      await api.deleteUser(id);
      message.success('Пользователь удален');
    } catch (caught) {
      message.error(getErrorMessage(caught, 'Не удалось удалить пользователя'));
      throw caught;
    } finally {
      setLoading(false);
    }
  };
  return { mutate, loading };
}

export function useResetPassword() {
  const [loading, setLoading] = useState(false);
  const mutate = async (id: string): Promise<ResetPasswordResponse> => {
    setLoading(true);
    try {
      const response = await api.resetPassword(id);
      message.success('Пароль сброшен');
      return response;
    } catch (caught) {
      message.error(getErrorMessage(caught, 'Не удалось сбросить пароль'));
      throw caught;
    } finally {
      setLoading(false);
    }
  };
  return { mutate, loading };
}

export function useCreateProfile(refetch: () => Promise<void>) {
  const [loading, setLoading] = useState(false);
  const mutate = async (payload: CreateProfilePayload) => {
    setLoading(true);
    try {
      await api.createProfile(payload);
      message.success('Профиль создан');
      await refetch();
    } catch (caught) {
      message.error(getErrorMessage(caught, 'Не удалось создать профиль'));
      throw caught;
    } finally {
      setLoading(false);
    }
  };
  return { mutate, loading };
}

export function useUpdateProfile(refetch: () => Promise<void>) {
  const [loading, setLoading] = useState(false);
  const mutate = async (id: string, payload: UpdateProfilePayload) => {
    setLoading(true);
    try {
      await api.updateProfile(id, payload);
      message.success('Профиль сохранен');
      await refetch();
    } catch (caught) {
      message.error(getErrorMessage(caught, 'Не удалось сохранить профиль'));
      throw caught;
    } finally {
      setLoading(false);
    }
  };
  return { mutate, loading };
}

export function useDeleteProfile(refetch: () => Promise<void>) {
  const [loading, setLoading] = useState(false);
  const mutate = async (id: string) => {
    setLoading(true);
    try {
      await api.deleteProfile(id);
      message.success('Профиль удален');
      await refetch();
    } catch (caught) {
      message.error(getErrorMessage(caught, 'Не удалось удалить профиль'));
      throw caught;
    } finally {
      setLoading(false);
    }
  };
  return { mutate, loading };
}

export function useBlockProfile(refetch: () => Promise<void>) {
  const [loading, setLoading] = useState(false);
  const mutate = async (id: string, payload: BlockProfilePayload) => {
    setLoading(true);
    try {
      await api.blockProfile(id, payload);
      message.success('Профиль заблокирован');
      await refetch();
    } catch (caught) {
      message.error(getErrorMessage(caught, 'Не удалось заблокировать профиль'));
      throw caught;
    } finally {
      setLoading(false);
    }
  };
  return { mutate, loading };
}

export function useUnblockProfile(refetch: () => Promise<void>) {
  const [loading, setLoading] = useState(false);
  const mutate = async (id: string, payload: { reason: string }) => {
    setLoading(true);
    try {
      await api.unblockProfile(id, payload);
      message.success('Профиль разблокирован');
      await refetch();
    } catch (caught) {
      message.error(getErrorMessage(caught, 'Не удалось разблокировать профиль'));
      throw caught;
    } finally {
      setLoading(false);
    }
  };
  return { mutate, loading };
}

export function useUploadFile() {
  const [loading, setLoading] = useState(false);
  const mutate = async (file: File) => {
    setLoading(true);
    try {
      const result = await api.uploadFile(file);
      message.success('Фото загружено');
      return result;
    } catch (caught) {
      message.error(getErrorMessage(caught, 'Не удалось загрузить файл'));
      throw caught;
    } finally {
      setLoading(false);
    }
  };
  return { mutate, loading };
}

export function useProfiles(user: User | null): UserProfile[] {
  return useMemo(() => user?.profiles ?? [], [user]);
}
