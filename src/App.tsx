import { BellOutlined } from '@ant-design/icons';
import { Badge, Button, Popover } from 'antd';
import { useEffect, useState } from 'react';
import DashboardPage from './DashboardPage';
import NotificationsPage, { NotificationPreview, NotificationPreviewPage } from './NotificationsPage';
import RolesPage from './RolesPage';
import UserCreatePage from './UserCreatePage';
import UserDetailPage from './UserDetailPage';
import UserListPage from './UserListPage';

export default function App() {
  const [showNotificationsInDashboard, setShowNotificationsInDashboard] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const path = window.location.pathname;
  const showBell = path === '/dashboard' || path === '/roles' || path === '/users' || path === '/notifications';

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('showNotifications') === 'true') {
      setShowNotificationsInDashboard(true);
    }
  }, []);

  const handleShowAll = () => {
    setPopoverOpen(false);
    if (path === '/' || path === '/dashboard') {
      setShowNotificationsInDashboard(true);
    } else {
      window.location.href = '/dashboard?showNotifications=true';
    }
  };

  const pageContent = (() => {
    if (path === '/') {
      return (
        <main className="page-shell centered">
          <div className="content-card not-found">
            <h1>Навигация по системе</h1>
            <p>Выберите нужный раздел для перехода:</p>
            <div className="not-found-actions">
              <Button type="primary" href="/roles">
                Управление ролями
              </Button>
              <Button href="/users/1">Карточка сотрудника</Button>
              <Button href="/dashboard">Панель управления</Button>
              <Button href="/notifications">Уведомления</Button>
            </div>
          </div>
        </main>
      );
    }

    if (path === '/dashboard') {
      return (
        <DashboardPage
          showNotifications={showNotificationsInDashboard}
          onToggleNotifications={setShowNotificationsInDashboard}
        />
      );
    }

    if (path === '/notifications') {
      return <NotificationsPage />;
    }

    if (path === '/notifications/preview') {
      return <NotificationPreviewPage />;
    }

    if (path === '/users') {
      return <UserListPage />;
    }

    if (path === '/users/create') {
      return <UserCreatePage />;
    }


    if (path.startsWith('/users/')) {
      return <UserDetailPage />;
    }

    if (path.startsWith('/roles')) {
      return <RolesPage />;
    }

    return (
      <main className="page-shell centered">
        <div className="content-card not-found">
          <h1>Страница не найдена</h1>
          <p>Откройте управление ролями или карточку сотрудника.</p>
          <div className="not-found-actions">
            <Button type="primary" href="/roles">
              Управление ролями
            </Button>
            <Button href="/users/1">Карточка сотрудника</Button>
            <Button href="/dashboard">Панель управления</Button>
            <Button href="/notifications">Уведомления</Button>
          </div>
        </div>
      </main>
    );
  })();

  return (
    <>
      {showBell && (
        <div className="global-notification-bell">
          <Popover
            open={popoverOpen}
            onOpenChange={setPopoverOpen}
            trigger="click"
            placement="bottomRight"
            overlayClassName="notification-popover"
            content={
              <NotificationPreview
                isPopover={true}
                onShowAll={handleShowAll}
                onClose={() => setPopoverOpen(false)}
              />
            }
          >
            <Badge count={2} size="small" offset={[-2, 4]} color="#ff4d4f">
              <div className="bell-icon-wrapper">
                <BellOutlined style={{ fontSize: '22px', color: '#0878ff' }} />
              </div>
            </Badge>
          </Popover>
        </div>
      )}
      {pageContent}
    </>
  );
}
