import { CheckOutlined, DeleteOutlined, LockOutlined, UnlockOutlined, UserDeleteOutlined, WarningOutlined } from '@ant-design/icons';
import { Button, Modal, Tag } from 'antd';
import type { ReactNode } from 'react';
import type { ScopeType } from './types';
import { SCOPE_LABELS } from './types';

export function ScopeTag({ scope }: { scope: ScopeType }) {
  return <Tag className={`tag-pill scope-${scope}`}>{SCOPE_LABELS[scope]}</Tag>;
}

export function MainTag({ isMain }: { isMain: boolean }) {
  return <Tag className={`tag-pill ${isMain ? 'main-tag' : 'service-tag'}`}>{isMain ? 'Основная' : 'Служебная'}</Tag>;
}

export function StatusTag({ isBlocked }: { isBlocked: boolean }) {
  return <span className={`status-badge ${isBlocked ? 'blocked' : 'active'}`}>● {isBlocked ? 'Заблокирован' : 'Активен'}</span>;
}

export function FieldBox({ label, value }: { label: string; value?: ReactNode }) {
  return (
    <div className="field-box">
      <div className="field-label">{label}</div>
      <div className="field-value">{value || '-'}</div>
    </div>
  );
}

interface ConfirmOptions {
  open: boolean;
  icon: 'warning' | 'lock' | 'unlock' | 'user' | 'delete' | 'check';
  title: string;
  body: string;
  danger?: boolean;
  loading?: boolean;
  children?: ReactNode;
  hideActions?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({ open, icon, title, body, danger, loading, children, hideActions, onCancel, onConfirm }: ConfirmOptions) {
  const Icon =
    icon === 'lock'
      ? LockOutlined
      : icon === 'unlock'
        ? UnlockOutlined
        : icon === 'user'
          ? UserDeleteOutlined
          : icon === 'delete'
            ? DeleteOutlined
            : icon === 'check'
              ? CheckOutlined
              : WarningOutlined;

  return (
    <Modal open={open} footer={null} centered width={540} className="confirm-modal design-modal" onCancel={onCancel}>
      <div className={`confirm-icon ${danger || icon === 'lock' ? 'danger' : icon === 'check' || icon === 'unlock' ? 'green' : 'warning'}`}>
        <Icon />
      </div>
      <h3>{title}</h3>
      <p>{body}</p>
      {children}
      {!hideActions && (
        <div className="confirm-footer">
          <Button onClick={onCancel}>Отмена</Button>
          <Button type="primary" danger={danger} loading={loading} onClick={onConfirm}>
            Подтвердить
          </Button>
        </div>
      )}
    </Modal>
  );
}
