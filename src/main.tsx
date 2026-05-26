import React from 'react';
import ReactDOM from 'react-dom/client';
import { ConfigProvider } from 'antd';
import ruRU from 'antd/locale/ru_RU';
import App from './App';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ConfigProvider
      locale={ruRU}
      theme={{
        token: {
          colorPrimary: '#3B82F6',
          borderRadius: 8,
          colorText: '#1E293B',
          colorTextSecondary: '#64748B',
          colorBorder: '#E2E8F0',
          fontFamily:
            '"Montserrat", "Avenir Next", Arial, Helvetica, sans-serif'
        },
        components: {
          Button: {
            controlHeight: 36,
            fontWeight: 600
          },
          Card: {
            borderRadiusLG: 8
          },
          Modal: {
            borderRadiusLG: 12
          }
        }
      }}
    >
      <App />
    </ConfigProvider>
  </React.StrictMode>
);
