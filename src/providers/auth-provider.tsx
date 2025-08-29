
'use client';

import { createContext, useState, useEffect, ReactNode } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export interface AuthContextType {
  user: User | null;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

const publicRoutes = ['/login', '/cadastrar', '/redefinir-senha', '/'];
const adminRoutePrefix = '/admin';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (loading) return;

    const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route) && (pathname.length === route.length || pathname.startsWith(`${route}/`)));
    const isAdminRoute = pathname.startsWith(adminRoutePrefix);
    const isAdminUser = user?.email === 'admin@slice.com';

    // Se é rota de admin
    if (isAdminRoute) {
      if (!user) { // se não há usuário, manda pro login de admin
        router.push('/admin/login');
        return;
      }
      if (!isAdminUser) { // se o usuário não é admin, manda pro login de admin (ou uma página de acesso negado)
        router.push('/admin/login');
        return;
      }
      // se é usuário admin, permite o acesso
      return;
    }
    
    // Se NÃO é rota de admin
    // Se a rota é protegida e não há usuário, manda pro login
    if (!isPublicRoute && !user) {
        router.push('/login');
    }

  }, [loading, user, pathname, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
