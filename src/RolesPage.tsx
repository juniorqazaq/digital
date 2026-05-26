import { DeleteOutlined, EditOutlined, EyeOutlined, HomeOutlined, PlusOutlined, SearchOutlined, WarningOutlined } from '@ant-design/icons';
import { Alert, Button, Checkbox, Collapse, Empty, Form, Input, Modal, Pagination, Select, Spin, Tag } from 'antd';
import type { CheckboxChangeEvent } from 'antd/es/checkbox';
import { useEffect, useMemo, useState } from 'react';
import { organizationTypes, organizations } from './data';
import { useCreateRole, useDebouncedValue, useDeleteRole, usePermissions, useRole, useRoles, useUpdateRole } from './hooks';
import type { CreateRolePayload, Permission, RoleDetail, RoleListItem, ScopeType, UpdateRolePayload } from './types';
import { getLocalName } from './types';
import { ConfirmDialog, MainTag, ScopeTag } from './ui';

const scopeOptions: ScopeType[] = ['system', 'organization_type', 'organization'];

function groupPermissions(items: Permission[]) {
  return items.reduce<Record<string, Permission[]>>((acc, permission) => {
    const key = getLocalName(permission.group?.name, 'Без группы');
    acc[key] = [...(acc[key] ?? []), permission];
    return acc;
  }, {});
}

function PermissionPicker({ value = [], onChange }: { value?: string[]; onChange?: (value: string[]) => void }) {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search);
  const permissions = usePermissions({ page: 1, size: 100, code: debouncedSearch || undefined, name: debouncedSearch.length >= 3 ? debouncedSearch : undefined });
  const grouped = groupPermissions(permissions.data?.items ?? []);

  const toggle = (permissionId: string, checked: boolean) => {
    const next = checked ? [...value, permissionId] : value.filter((id) => id !== permissionId);
    onChange?.(next);
  };

  return (
    <div className="permission-picker-shell">
      <div className="permission-picker-head">
        <Input prefix={<SearchOutlined />} placeholder="Поиск права..." value={search} onChange={(event) => setSearch(event.target.value)} />
        <Tag color="blue">Выбрано: {value.length}</Tag>
      </div>
      <Spin spinning={permissions.loading}>
        <Collapse
          size="small"
          defaultActiveKey={Object.keys(grouped)}
          items={Object.entries(grouped).map(([group, items]) => ({
            key: group,
            label: `${group} (${items.length})`,
            children: (
              <div className="permission-list">
                {items.map((permission) => (
                  <label className={`permission-row ${value.includes(permission.id) ? 'selected' : ''}`} key={permission.id}>
                    <Checkbox checked={value.includes(permission.id)} onChange={(event: CheckboxChangeEvent) => toggle(permission.id, event.target.checked)} />
                    <span className="mono-text">{permission.code}</span>
                    <span>{getLocalName(permission.name, permission.code)}</span>
                    {permission.isDangerous && <WarningOutlined className="danger-icon" />}
                  </label>
                ))}
              </div>
            )
          }))}
        />
      </Spin>
    </div>
  );
}

function detailToCreatePayload(role: RoleDetail): CreateRolePayload {
  return {
    name: role.name,
    code: role.code,
    scopeType: role.scopeType,
    organizationTypeId: role.organizationType?.id,
    organizationId: role.organization?.id,
    isMain: role.isMain,
    startMenuItemCode: role.startMenuItemCode ?? undefined,
    permissionIds: role.permissions.map((permission) => permission.id)
  };
}

function RoleFormModal({
  open,
  role,
  loading,
  onCancel,
  onSubmit
}: {
  open: boolean;
  role: RoleDetail | null;
  loading: boolean;
  onCancel: () => void;
  onSubmit: (values: CreateRolePayload | UpdateRolePayload) => Promise<void>;
}) {
  const [form] = Form.useForm<CreateRolePayload>();
  const scopeType = Form.useWatch('scopeType', form);
  const isEdit = Boolean(role);

  useEffect(() => {
    if (!open) return;
    form.setFieldsValue(
      role
        ? detailToCreatePayload(role)
        : {
            name: { ru: '', kk: '', en: '' },
            code: '',
            scopeType: 'organization',
            organizationTypeId: organizationTypes[0].id,
            organizationId: organizations[0].id,
            isMain: false,
            startMenuItemCode: '',
            permissionIds: []
          }
    );
  }, [form, open, role]);

  const submit = async () => {
    const values = await form.validateFields();
    const cleanCode = values.code.toUpperCase();

    if (isEdit) {
      const payload: UpdateRolePayload = {
        name: values.name,
        code: cleanCode,
        scopeType: values.scopeType,
        organizationTypeId: values.scopeType === 'system' ? undefined : values.organizationTypeId,
        isMain: Boolean(values.isMain),
        startMenuItemCode: values.startMenuItemCode,
        permissionIds: values.permissionIds
      };
      await onSubmit(payload);
      return;
    }

    await onSubmit({ ...values, code: cleanCode });
  };

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      className="role-form-modal design-modal"
      title={
        <div className="modal-title-stack">
          <div>{isEdit ? 'Редактировать роль' : 'Создать роль'}</div>
          <span className="modal-subtitle">Права доступа и область применения</span>
        </div>
      }
      width={860}
      footer={[
        <Button key="cancel" onClick={onCancel}>
          Отмена
        </Button>,
        <Button key="submit" type="primary" loading={loading} onClick={submit}>
          {isEdit ? 'Сохранить' : 'Создать'}
        </Button>
      ]}
    >
      <Form form={form} layout="vertical" className="two-column-form role-form-grid">
        <div>
          <Form.Item name={['name', 'ru']} label="Название (RU)" rules={[{ required: true, message: 'Введите название' }]}>
            <Input />
          </Form.Item>
          <Form.Item name={['name', 'kk']} label="Название (KK)">
            <Input />
          </Form.Item>
          <Form.Item name={['name', 'en']} label="Название (EN)">
            <Input />
          </Form.Item>
          <Form.Item name="code" label="Код" rules={[{ required: true, message: 'Введите код' }]}>
            <Input className="mono-input" onChange={(event) => form.setFieldValue('code', event.target.value.toUpperCase())} />
          </Form.Item>
          {scopeType !== 'system' && (
            <Form.Item name="organizationTypeId" label="Тип для набора задач">
              <Select options={organizationTypes.map((item) => ({ value: item.id, label: item.name }))} />
            </Form.Item>
          )}
          {!isEdit && scopeType === 'organization' && (
            <Form.Item name="organizationId" label="Организация">
              <Select options={organizations.map((item) => ({ value: item.id, label: item.name }))} />
            </Form.Item>
          )}
          <Form.Item name="startMenuItemCode" label="Код пункта меню">
            <Input placeholder="dashboard.main" />
          </Form.Item>
          <Form.Item name="isMain" valuePropName="checked">
            <Checkbox>Основная роль</Checkbox>
          </Form.Item>
        </div>
        <div>
          <Form.Item name="scopeType" label="Тип доступа" rules={[{ required: true, message: 'Выберите тип доступа' }]}>
            <Select options={scopeOptions.map((scope) => ({ value: scope, label: scope }))} />
          </Form.Item>
          <Form.Item name="permissionIds" label="Права доступа" rules={[{ required: true, message: 'Выберите права' }]}>
            <PermissionPicker />
          </Form.Item>
        </div>
      </Form>
    </Modal>
  );
}

function ViewRoleModal({ role, open, loading, onCancel, onEdit }: { role: RoleDetail | null; open: boolean; loading: boolean; onCancel: () => void; onEdit: () => void }) {
  return (
    <Modal open={open} onCancel={onCancel} width={900} footer={null} title={null} className="role-view-modal design-modal">
      <Spin spinning={loading}>
        {role && (
          <div className="role-detail-panel">
            <div className="view-role-title">
              <h2>{getLocalName(role.name, role.code)}</h2>
              <ScopeTag scope={role.scopeType} />
              <MainTag isMain={role.isMain} />
            </div>
            <div className="role-detail-grid">
              <div>
                <div className="detail-label">Код</div>
                <div className="detail-value mono-text">{role.code}</div>
              </div>
              <div>
                <div className="detail-label">Тип области</div>
                <ScopeTag scope={role.scopeType} />
              </div>
              <div>
                <div className="detail-label">Название (RU)</div>
                <div className="detail-value">{role.name.ru}</div>
              </div>
              <div>
                <div className="detail-label">Название (KK)</div>
                <div className="detail-value">{role.name.kk ?? 'Бас дәрігер'}</div>
              </div>
              <div>
                <div className="detail-label">Название (EN)</div>
                <div className="detail-value">{role.name.en ?? 'Chief Doctor'}</div>
              </div>
              <div>
                <div className="detail-label">Организация</div>
                <div className="detail-value">{getLocalName(role.organization?.name, 'Все организации')}</div>
              </div>
              <div>
                <div className="detail-label">Код меню</div>
                <div className="detail-value">{role.startMenuItemCode}</div>
              </div>
              <div>
                <div className="detail-label">Основная</div>
                <div className="detail-value">{role.isMain ? 'Да' : 'Нет'}</div>
              </div>
            </div>
            <div className="permissions-view">
              <div className="detail-label">Права доступа ({role.permissions.length})</div>
              <div className="pill-list">
                {role.permissions.map((permission) => (
                  <Tag className={permission.isDangerous ? 'danger-permission-pill' : ''} key={permission.id}>
                    {permission.code}
                  </Tag>
                ))}
              </div>
              {Object.entries(groupPermissions(role.permissions)).length > 1 && (
                <div className="permission-groups-note">
                  {Object.entries(groupPermissions(role.permissions)).map(([group, items]) => (
                    <span key={group}>
                      {group}: {items.length}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="modal-actions">
              <Button onClick={onCancel}>Закрыть</Button>
              <Button type="primary" onClick={onEdit}>
                Редактировать
              </Button>
            </div>
          </div>
        )}
      </Spin>
    </Modal>
  );
}

export default function RolesPage() {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [search, setSearch] = useState('');
  const [scopeType, setScopeType] = useState<ScopeType | undefined>();
  const [formRoleId, setFormRoleId] = useState<string | null>(null);
  const [viewRoleId, setViewRoleId] = useState<string | null>(null);
  const [deletingRole, setDeletingRole] = useState<RoleListItem | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const debouncedSearch = useDebouncedValue(search);
  const roles = useRoles({ page, size, search: debouncedSearch, scopeType });
  const formRole = useRole(formRoleId);
  const viewRole = useRole(viewRoleId);
  const createRole = useCreateRole(roles.refetch);
  const updateRole = useUpdateRole(roles.refetch);
  const deleteRole = useDeleteRole(roles.refetch);
  const roleItems = roles.data?.items ?? [];

  const closeForm = () => {
    setCreateOpen(false);
    setFormRoleId(null);
  };

  const permissionCounts = useMemo(() => {
    return new Map<string, number>([...(viewRole.data ? [[viewRole.data.id, viewRole.data.permissions.length] as const] : [])]);
  }, [viewRole.data]);

  return (
    <main className="page-shell">
      <section className="page-header">
        <div>
          <h1>Управление ролями</h1>
          <p>Роли, права доступа и области применения</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>
          Добавить роль
        </Button>
      </section>

      <section className="content-card roles-card">
        <div className="filters-bar">
          <Input prefix={<SearchOutlined />} placeholder="Поиск по названию или по коду..." value={search} onChange={(event) => setSearch(event.target.value)} className="search-input" />
          <Select
            value={scopeType ?? ''}
            className="scope-select"
            options={[{ value: '', label: 'Все области' }, ...scopeOptions.map((scope) => ({ value: scope, label: scope }))]}
            onChange={(value: ScopeType | '') => setScopeType(value || undefined)}
          />
        </div>

        <Spin spinning={roles.loading}>
          {roleItems.length ? (
            <div className="roles-list">
              {roleItems.map((role) => (
                <article className="role-row" key={role.id}>
                  <div className="role-main">
                    <div className="role-title-line">
                      <h3>{getLocalName(role.name, role.code)}</h3>
                      <ScopeTag scope={role.scopeType} />
                      <MainTag isMain={role.isMain} />
                    </div>
                    <div className="role-meta">
                      <span className="mono-text">&lt;&gt; {role.code}</span>
                      <span>
                        <HomeOutlined /> {getLocalName(role.organization?.name, 'Все организации')}
                      </span>
                      <span>⊙ {permissionCounts.get(role.id) ?? 'N'} прав</span>
                    </div>
                  </div>
                  <div className="row-actions">
                    <Button icon={<EyeOutlined />} onClick={() => setViewRoleId(role.id)}>
                      Просмотр
                    </Button>
                    <Button icon={<EditOutlined />} onClick={() => setFormRoleId(role.id)}>
                      Редактировать
                    </Button>
                    <Button danger icon={<DeleteOutlined />} onClick={() => setDeletingRole(role)} />
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <Empty description="Роли не найдены" className="empty-state" />
          )}
        </Spin>

        <Pagination
          className="bottom-pagination"
          current={roles.data?.pagination.page ?? page}
          pageSize={roles.data?.pagination.size ?? size}
          total={roles.data?.pagination.totalItems ?? 0}
          showSizeChanger
          pageSizeOptions={[10, 20, 50]}
          onChange={(nextPage, nextSize) => {
            setPage(nextPage);
            setSize(nextSize);
          }}
        />
      </section>

      <RoleFormModal
        open={createOpen || Boolean(formRoleId)}
        role={formRoleId ? formRole.data : null}
        loading={createRole.loading || updateRole.loading || formRole.loading}
        onCancel={closeForm}
        onSubmit={async (values) => {
          if (formRoleId) {
            await updateRole.mutate(formRoleId, values as UpdateRolePayload);
          } else {
            await createRole.mutate(values as CreateRolePayload);
          }
          closeForm();
        }}
      />

      <ViewRoleModal
        open={Boolean(viewRoleId)}
        role={viewRole.data}
        loading={viewRole.loading}
        onCancel={() => setViewRoleId(null)}
        onEdit={() => {
          setFormRoleId(viewRoleId);
          setViewRoleId(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(deletingRole)}
        icon="user"
        title="Удалить роль?"
        body="Это действие необратимо"
        danger
        loading={deleteRole.loading}
        hideActions={Boolean(deleteRole.conflictMessage)}
        onCancel={() => {
          setDeletingRole(null);
          deleteRole.clearConflict();
        }}
        onConfirm={() => {
          if (!deletingRole) return;
          void deleteRole.mutate(deletingRole.id).then(() => setDeletingRole(null));
        }}
      >
        {deleteRole.conflictMessage && <Alert type="error" message={deleteRole.conflictMessage} showIcon />}
      </ConfirmDialog>
    </main>
  );
}
