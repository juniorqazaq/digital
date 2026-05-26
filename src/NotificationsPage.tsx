import { ArrowLeftOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Input, Pagination } from 'antd';

type NotificationItem = [title: string, body: string, level: string, time: string, unread: boolean];

const notifications: NotificationItem[] = [
  ['Пример критического уведомления', 'Пример критического уведомления пример критиче...', 'Критические', '5 минут назад', true],
  ['Пример критического уведомления', 'Пример критического уведомления пример критиче...', 'Важные', '1 час назад', false],
  ['Пример критического уведомления', 'Пример критического уведомления пример критиче...', 'Критические', '1 день назад', false],
  ['Пример критического уведомления', 'Пример критического уведомления пример критиче...', 'Важные', '2 дня назад', true],
  ['Пример критического уведомления', 'Пример критического уведомления пример критиче...', 'Важные', '4 дня назад', true],
  ['Пример критического уведомления', 'Пример критического уведомления пример критиче...', 'Обычные', '13 Апр', false],
  ['Пример критического уведомления', 'Пример критического уведомления пример критиче...', 'Обычные', '4 Апр', false]
];

const previewNotifications: NotificationItem[] = [
  ['Пример критического уведомления', 'Пример критического уведомления пример кр...', 'Критические', '5 минут назад', true],
  ['Пример критического уведомления', 'Пример критического уведомления пример кр...', 'Обычные', '10 минут назад', true]
];

function levelClass(level: string) {
  if (level === 'Критические') return 'critical';
  if (level === 'Важные') return 'important';
  return 'normal';
}

export function NotificationPreview({ onShowAll, onClose, isPopover }: { onShowAll?: () => void; onClose?: () => void; isPopover?: boolean }) {
  return (
    <section className={`notification-preview ${isPopover ? 'in-popover' : ''}`}>
      <div className="notification-preview-head">
        <div>
          <h1>Уведомления</h1>
          <p>2 новых уведомления</p>
        </div>
        <a href="#" onClick={(e) => { e.preventDefault(); onClose?.(); }}>Прочитать всё</a>
      </div>
      {previewNotifications.map(([title, body, level, time]) => (
        <article className="notification-preview-row" key={`${level}-${time}`}>
          <span className="notification-dot active" />
          <div>
            <h2>{title}</h2>
            <p>{body}</p>
            <div>
              <span className={`notification-level ${levelClass(level)}`}>{level}</span>
              <time>{time}</time>
            </div>
          </div>
        </article>
      ))}
      <a className="notification-all-link" href="#" onClick={(e) => { e.preventDefault(); onShowAll?.(); }}>
        Показать все уведомления
      </a>
    </section>
  );
}

export function NotificationPreviewPage() {
  return (
    <main className="notification-preview-shell">
      <NotificationPreview />
    </main>
  );
}

export default function NotificationsPage({ isEmbedded, onBack }: { isEmbedded?: boolean; onBack?: () => void }) {
  const content = (
    <section className="notifications-card">
      <h2>10 Уведомлений</h2>
      <div className="notifications-tools">
        <Input prefix={<SearchOutlined />} placeholder="Поиск уведомлений по заголовку и тексту" />
        <Button>Фильтры</Button>
        <Button type="primary">Прочитать всё</Button>
      </div>

      <div className="notification-tabs">
        <button className="active">Все</button>
        <button>Непрочитанные 3</button>
        <button>Прочитанные</button>
      </div>

      <div className="notifications-list">
        {notifications.map(([title, body, level, time, unread]) => (
          <article className="notification-row" key={`${level}-${time}-${unread}`}>
            <span className={`notification-dot ${unread ? 'active' : ''}`} />
            <div className="notification-copy">
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
            <span className={`notification-level ${levelClass(level)}`}>{level}</span>
            <span className="notification-type">Тип</span>
            <time>{time}</time>
            <Button danger icon={<DeleteOutlined />} />
          </article>
        ))}
      </div>

      <Pagination className="notifications-pagination" current={1} total={30} pageSize={10} showSizeChanger={false} />
    </section>
  );

  if (isEmbedded) {
    return (
      <div>
        <header className="notifications-header" style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
          {onBack && (
            <Button icon={<ArrowLeftOutlined />} onClick={onBack}>
              Назад
            </Button>
          )}
          <div>
            <h1>Уведомления</h1>
            <p>Будьте в курсе последних событий</p>
          </div>
        </header>
        {content}
      </div>
    );
  }

  return (
    <main className="notifications-page">
      <section className="notifications-frame">
        <header className="notifications-header">
          <h1>Уведомления</h1>
          <p>Будьте в курсе последних событий</p>
        </header>
        {content}
      </section>
    </main>
  );
}
