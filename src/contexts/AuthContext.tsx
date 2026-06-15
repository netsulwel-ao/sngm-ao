import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService } from '../services/auth.service';

interface User {
  id: string;
  nome: string;
  email: string;
  perfil: string;
  morgue?: {
    id: string;
    nome: string;
  };
  fotoPerfil?: string;
}

interface AuthContextData {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, senha: string, codigoMFA?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Carrega dados do localStorage ao iniciar
  useEffect(() => {
    const loadStoredData = () => {
      try {
        const storedToken = localStorage.getItem('@SNGM:token');
        const storedUser = localStorage.getItem('@SNGM:user');

        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
        }
      } catch (error) {
        console.error('Erro ao carregar dados do localStorage:', error);
        localStorage.removeItem('@SNGM:token');
        localStorage.removeItem('@SNGM:user');
      } finally {
        setLoading(false);
      }
    };

    loadStoredData();
  }, []);

  const login = async (email: string, senha: string, codigoMFA?: string) => {
    try {
      const response = await authService.login(email, senha, codigoMFA);

      if (response.sucesso && response.dados) {
        const { token: newToken, usuarioOriginal } = response.dados;

        setToken(newToken);
        const userData: User = {
          id: usuarioOriginal.id,
          nome: usuarioOriginal.nome,
          email: usuarioOriginal.email,
          perfil: usuarioOriginal.perfil || '',
          morgue: usuarioOriginal.morgue,
          fotoPerfil: usuarioOriginal.fotoPerfil,
        };
        setUser(userData);

        localStorage.setItem('@SNGM:token', newToken);
        localStorage.setItem('@SNGM:user', JSON.stringify(userData));
      } else {
        throw new Error(response.mensagem || 'Erro ao fazer login');
      }
    } catch (error: any) {
      console.error('Erro no login:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      if (token) {
        await authService.logout();
      }
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem('@SNGM:token');
      localStorage.removeItem('@SNGM:user');
    }
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      localStorage.setItem('@SNGM:user', JSON.stringify(updatedUser));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
        updateUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};

export default AuthContext;
