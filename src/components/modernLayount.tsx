'use client';

import { useState, useEffect } from 'react';
import ModernSidebar from './sidebar';
import styles from './modern-layount.module.css';

interface ModernLayoutProps {
  children: React.ReactNode;
}

export default function ModernLayout({ children }: ModernLayoutProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Detectar se é mobile - separado da lógica do sidebar
  useEffect(() => {
    const checkMobile = () => {
      if (typeof window !== 'undefined') {
        const mobile = window.innerWidth <= 768;
        setIsMobile(mobile);
      }
    };

    // Verificar no carregamento inicial
    checkMobile();
    
    // Adicionar listener para redimensionamento
    window.addEventListener('resize', checkMobile);

    // Cleanup
    return () => window.removeEventListener('resize', checkMobile);
  }, []); // Sem dependências - executa apenas uma vez e no resize

  // Gerenciar estado inicial do sidebar baseado em isMobile
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Em mobile, o sidebar começa colapsado
      // Em desktop, o sidebar começa expandido
      setIsSidebarCollapsed(isMobile);
    }
  }, [isMobile]); // Executa apenas quando isMobile muda

  const toggleSidebarCollapse = () => {
    setIsSidebarCollapsed((prev) => !prev);
  };

  return (
    <div className={styles.layout}>
      {/* Sidebar */}
      <ModernSidebar 
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={toggleSidebarCollapse}
      />

      {/* Conteúdo Principal */}
      <main className={`${styles.main} ${isSidebarCollapsed ? styles.collapsed : ''}`}>
        {/* Header do conteúdo */}
        <header className={styles.contentHeader}>
          <div className={styles.headerContent}>
            <h1 className={styles.pageTitle}>Dashboard</h1>

            {/* Breadcrumb */}
            <nav className={styles.breadcrumb}>
              <span>PCAN</span>
              <span className={styles.separator}>/</span>
              <span>Dashboard</span>
            </nav>
          </div>

          {/* Ações do header */}
          <div className={styles.headerActions}>
            <button className={styles.notificationButton} title="Notificações">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              <span className={styles.notificationBadge}>3</span>
            </button>

            <button className={styles.searchButton} title="Buscar">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
            </button>
          </div>
        </header>

        {/* Conteúdo da página */}
        <div className={styles.content}>
          {children}
        </div>
      </main>
    </div>
  );
}
