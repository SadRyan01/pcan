// src/components/Header/Header.tsx
import styles from './header.module.css';

export default function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.logo}>🛩️ PCAN</div>
      <nav className={styles.nav}>
        <span>Sistema de Checklist</span>
      </nav>
    </header>
  );
}
