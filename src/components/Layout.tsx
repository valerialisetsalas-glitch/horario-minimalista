import { useAuth } from '../context/AuthContext';
import Auth from './auth/Auth';
import { LogOut } from 'lucide-react';

export default function Layout({ children }: { children: React.ReactNode }) {
    const { user, loading, signOut } = useAuth();

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-background text-primary">
                Cargando...
            </div>
        );
    }

    if (!user) {
        return <Auth />;
    }

    return (
        <div className="min-h-screen bg-background text-primary font-sans">
            <header className="sticky top-0 z-50 border-b border-border bg-surface/80 px-4 py-3 backdrop-blur-md">
                <div className="mx-auto flex max-w-7xl items-center justify-between">
                    <h1 className="text-xl font-bold tracking-tight">Horario Minimalista</h1>
                    <div className="flex items-center gap-4">
                        <span className="hidden text-sm text-secondary sm:inline-block">
                            {user.email}
                        </span>
                        <button
                            onClick={() => signOut()}
                            className="rounded-md p-2 text-secondary hover:bg-background hover:text-primary transition-colors"
                            title="Cerrar sesión"
                        >
                            <LogOut size={20} />
                        </button>
                    </div>
                </div>
            </header>
            <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
                {children}
            </main>
        </div>
    );
}
