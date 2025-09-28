// src/components/actions/auth-context.tsx

'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

// Interface para as informações do usuário
interface UserInfo {
  name: string;
  email: string;
}

// Interface para as propriedades do contexto
interface AuthContextProps {
  isAuthenticated: boolean | null; // null = estado de carregamento/verificação
  user: UserInfo | null;
  login: (token: string, userInfo: Partial<UserInfo>) => void; // userInfo pode ser parcial
  logout: () => void;
}

// Criação do contexto com valores padrão
const AuthContext = createContext<AuthContextProps>({
  isAuthenticated: null,
  user: null,
  login: () => {},
  logout: () => {},
});

// Componente Provedor
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [user, setUser] = useState<UserInfo | null>(null);
  const router = useRouter();

  // Efeito para verificar a autenticação ao carregar a aplicação
  useEffect(() => {
    try {
      const token = localStorage.getItem('token');
      const userInfoString = localStorage.getItem('user');

      if (token && userInfoString) {
        const userInfo: UserInfo = JSON.parse(userInfoString);
        setIsAuthenticated(true);
        setUser(userInfo);
      } else {
        setIsAuthenticated(false);
      }
    } catch (error) {
      // Em caso de JSON inválido no localStorage, limpa tudo
      console.error("Erro ao carregar dados de autenticação:", error);
      logout();
    }
  }, []);

  // Função de login corrigida
  const login = (token: string, userInfo: Partial<UserInfo>) => {
    // Define um nome padrão se não for fornecido pela API
    const fullUserInfo: UserInfo = {
      name: userInfo.name || 'Usuário', // Nome padrão
      email: userInfo.email || '',     // Garante que email exista
    };

    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(fullUserInfo));
    setUser(fullUserInfo);
    setIsAuthenticated(true);
    router.push('/dashboard'); // Redireciona após o login
  };

  // Função de logout
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setIsAuthenticated(false);
    router.push('/login'); // Redireciona para a página de login
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook customizado para usar o contexto
export const useAuth = () => useContext(AuthContext);
