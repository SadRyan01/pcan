// src/app/login/page.tsx (ou onde seu componente de login estiver)

'use client';

import { useState } from 'react';
import styles from './login.module.css';
import { useAuth } from '@/components/actions/auth-context';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false); // Estado para feedback de carregamento
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true); // Inicia o carregamento

    try {
const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        // Usa a mensagem de erro da API, se existir, senão uma mensagem padrão
        throw new Error(data.message || 'Credenciais inválidas. Verifique seu email e senha.');
      }

      // Chama a função de login do contexto com os dados recebidos da API
      // Como a API pode não retornar 'name', passamos apenas o que temos.
      // O contexto se encarregará de definir um nome padrão.
      login(data.token, {
        email: data.email, // Passa o email que a API retornou
        name: data.name,   // Passa o nome (será undefined, e o contexto vai lidar com isso)
      });

    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Ocorreu um erro inesperado. Tente novamente.');
      }
    } finally {
      setIsLoading(false); // Finaliza o carregamento, independentemente do resultado
    }
  };

  return (
    <div className={styles.loginPage}>
      <div className={styles.loginContainer}>
        <h1>Login PCAN</h1>
        <p className={styles.subtitle}>Correio Aéreo Nacional</p>

        {/* Exibe a mensagem de erro, se houver */}
        {error && <p className={styles.error}>{error}</p>}

        <form onSubmit={handleLogin}>
          <div className={styles.formGroup}>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              className={styles.input}
              type="email"
              placeholder="Digite seu email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isLoading} // Desabilita o campo durante o carregamento
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="password">Senha</label>
            <input
              id="password"
              className={styles.input}
              type="password"
              placeholder="********"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isLoading} // Desabilita o campo durante o carregamento
            />
          </div>
          <button 
            className={styles.button} 
            type="submit" 
            disabled={isLoading} // Desabilita o botão durante o carregamento
          >
            {isLoading ? 'Entrando...' : 'Entrar'}
          </button>
          <div className={styles.links}>
            <a href="#">Esqueci a senha</a>
          </div>
        </form>
      </div>
    </div>
  );
}
