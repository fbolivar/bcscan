'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    Shield,
    LayoutDashboard,
    Server,
    ShieldAlert,
    Settings,
    User,
    Activity,
    History,
    ChevronRight,
    LogOut,
    Webhook,
    Menu,
    X
} from 'lucide-react';
import { clsx } from 'clsx';

import { useAuthStore } from '@/features/auth/store/authStore';
import { authService } from '@/features/auth/services/authService';
import { useRouter } from 'next/navigation';

const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Inventario', href: '/inventory', icon: Server },
    { name: 'Vulnerabilidades', href: '/vulnerabilities', icon: ShieldAlert },
    { name: 'Defensa Activa', href: '/defense', icon: Shield },
    { name: 'Supply Chain', href: '/supply-chain', icon: Server },
    { name: 'Incidentes', href: '/incidents', icon: Activity },
    { name: 'Cumplimiento', href: '/compliance', icon: Shield },
    { name: 'Auditoría', href: '/audit', icon: History },
];

export function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const { user, signOut } = useAuthStore();
    const [isOpen, setIsOpen] = React.useState(false);

    const handleLogout = async () => {
        await authService.signOut();
        signOut();
        router.push('/login');
    };

    const toggleSidebar = () => setIsOpen(!isOpen);
    const closeSidebar = () => setIsOpen(false);

    return (
        <>
            {/* Mobile Hamburger Toggle */}
            <button
                onClick={toggleSidebar}
                className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-slate-900/80 backdrop-blur-md border border-white/10 rounded-lg text-cyan-400 shadow-lg"
            >
                {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            {/* Backdrop Overlay for Mobile */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
                    onClick={closeSidebar}
                />
            )}

            <aside className={clsx(
                "w-64 border-r border-white/5 bg-slate-950/50 backdrop-blur-xl flex flex-col h-screen fixed left-0 top-0 z-40 transition-transform duration-300 ease-in-out lg:translate-x-0",
                isOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                <div className="p-6 h-full flex flex-col">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-cyan-500/10 rounded-lg border border-cyan-500/20">
                                <Shield className="w-5 h-5 text-cyan-400" />
                            </div>
                            <span className="font-bold tracking-tighter text-slate-100">SENTINEL_AI</span>
                        </div>
                        <button onClick={closeSidebar} className="lg:hidden text-slate-500 hover:text-white">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <nav className="space-y-1 flex-1 overflow-y-auto custom-scrollbar pr-2">
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={closeSidebar}
                                className={clsx(
                                    "flex items-center justify-between group px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                                    pathname === item.href
                                        ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_10px_rgba(6,182,212,0.1)]"
                                        : "text-slate-400 hover:text-slate-100 hover:bg-white/5"
                                )}
                            >
                                <div className="flex items-center gap-3">
                                    <item.icon className={clsx(
                                        "w-4 h-4 transition-colors",
                                        pathname === item.href ? "text-cyan-400" : "text-slate-500 group-hover:text-slate-300"
                                    )} />
                                    {item.name}
                                </div>
                                {pathname === item.href && <ChevronRight className="w-3 h-3" />}
                            </Link>
                        ))}

                        {/* Settings section */}
                        <div className="mt-6 pt-6 border-t border-white/5">
                            <div className="text-xs font-semibold text-slate-500 mb-2 px-4 uppercase tracking-widest">Configuraciones</div>
                            <nav className="space-y-1">
                                <SidebarLink href="/settings/notifications" icon={<Activity />} label="Notificaciones" pathname={pathname} onClick={closeSidebar} />
                                <SidebarLink href="/settings/integrations" icon={<Webhook />} label="Integrations" pathname={pathname} onClick={closeSidebar} />
                                <SidebarLink href="/settings" icon={<Settings />} label="System" pathname={pathname} onClick={closeSidebar} />
                            </nav>
                        </div>

                    </nav>

                    <div className="mt-auto pt-4 border-t border-white/5">
                        <div className="bg-slate-900/50 p-3 rounded-xl border border-white/5 mb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-600 to-blue-400 border border-white/10" />
                                <div className="overflow-hidden">
                                    <div className="text-xs font-bold text-slate-200 truncate">{user?.user_metadata?.full_name || 'Agente Externo'}</div>
                                    <div className="text-[9px] text-slate-500 font-mono truncate">{user?.email}</div>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-3 w-full px-4 py-2 text-xs text-slate-500 hover:text-magenta-400 transition-colors font-mono"
                        >
                            <LogOut className="w-3 h-3" />
                            CERRAR SESIÓN
                        </button>
                    </div>
                </div>

                {/* Grid Pattern Accent */}
                <div className="absolute inset-0 -z-10 opacity-[0.02] bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />
            </aside>
        </>
    );
}

function SidebarLink({ href, icon, label, pathname, onClick }: { href: string; icon: React.ReactNode; label: string; pathname: string; onClick?: () => void }) {
    const isActive = pathname === href;
    return (
        <Link
            href={href}
            onClick={onClick}
            className={clsx(
                "flex items-center justify-between group px-4 py-2 rounded-lg text-xs font-medium transition-all duration-200",
                isActive
                    ? "text-cyan-400 bg-cyan-500/5"
                    : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
            )}
        >
            <div className="flex items-center gap-3">
                {React.cloneElement(icon as React.ReactElement<any>, {
                    className: clsx("w-4 h-4", isActive ? "text-cyan-400" : "text-slate-600 group-hover:text-slate-400")
                })}
                {label}
            </div>
            {isActive && <div className="w-1 h-1 rounded-full bg-cyan-500 shadow-[0_0_5px_#06b6d4]" />}
        </Link>
    );
}
