'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FaUserAlt, FaBroadcastTower, FaTasks, FaChartBar } from 'react-icons/fa';
import ModernLayout from '@/components/modernLayount';
import styles from './dashboard.module.css';

export default function DashboardPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/Login');
    } else {
      setIsAuthenticated(true);
    }
  }, [router]);

  if (isAuthenticated === null) {
    return (
      <div className={styles.loading}>
        <FaBroadcastTower 
          size={48} 
          className={styles.loadingSpinner} 
          aria-label="Verificando autenticação"
        />
        <p>Verificando autenticação...</p>
      </div>
    );
  }

  return (
    <ModernLayout>
      <section className={styles.welcomeSection}>
        <header className={styles.welcomeHeader}>
          <h1>Bem-vindo ao Painel do SCOM ✈️</h1>
        </header>
      </section>

      <section className={styles.statsGrid}>
        <article className={styles.statCard}>
          <div className={styles.statHeader}>
            <div className={styles.statInfo}>
              <h3>Usuários Ativos</h3>
              <p className={styles.statValue}>1234</p>
              <p className={`${styles.statChange} ${styles.positive}`}>+5.4%</p>
            </div>
            <div className={`${styles.statIcon} ${styles.blue}`}>
              <FaUserAlt size={24} />
            </div>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={styles.statHeader}>
            <div className={styles.statInfo}>
              <h3>Viaturas Online</h3>
              <p className={styles.statValue}>56</p>
              <p className={`${styles.statChange} ${styles.negative}`}>-1.2%</p>
            </div>
            <div className={`${styles.statIcon} ${styles.green}`}>
              🚓
            </div>
          </div>
        </article>

        {/* Mais cards aqui */}
      </section>

      <section className={styles.contentGrid}>
        <div className={styles.recentActivity}>
          <div className={styles.cardHeader}>
            <h2>Atividades Recentes</h2>
            <button className={styles.viewAllButton}>Ver tudo</button>
          </div>
          <div className={styles.activityList}>
            <div className={styles.activityItem}>
              <div className={styles.activityIcon}><FaTasks /></div>
              <div className={styles.activityContent}>
                <p>Checklist PCAN atualizado</p>
                <span className={styles.activityTime}>há 2 horas</span>
              </div>
            </div>

            <div className={styles.activityItem}>
              <div className={styles.activityIcon}><FaBroadcastTower /></div>
              <div className={styles.activityContent}>
                <p>Viatura 23 iniciou patrulha</p>
                <span className={styles.activityTime}>há 1 dia</span>
              </div>
            </div>
            {/* Mais atividades */}
          </div>
        </div>

        <div className={styles.quickActions}>
          <div className={styles.cardHeader}>
            <h2>Ações Rápidas</h2>
          </div>
          <div className={styles.actionGrid}>
            <button className={styles.actionButton}>
              <div className={styles.actionIcon}><FaTasks /></div>
              <span>Nova Tarefa</span>
            </button>

            <button className={styles.actionButton}>
              <div className={styles.actionIcon}><FaChartBar /></div>
              <span>Relatórios</span>
            </button>
            {/* Mais ações rápidas */}
          </div>
        </div>
      </section>
    </ModernLayout>
  );
}
