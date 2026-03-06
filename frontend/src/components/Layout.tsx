import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, LayoutDashboard, CheckSquare, Users } from 'lucide-react';

interface LayoutProps {
    children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
    const { user, logout, isAdmin } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Tasks', path: '/tasks', icon: CheckSquare },
    ];

    if (isAdmin) {
        navItems.push({ name: 'User Management', path: '/admin', icon: Users });
    }

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
            {/* Sidebar for Desktop */}
            <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col sticky top-0 h-screen overflow-y-auto z-40">
                <div className="p-8">
                    <Link to="/dashboard" className="flex items-center gap-3 font-bold text-2xl tracking-tight text-slate-900">
                        <div className="p-2 bg-primary rounded-xl text-white shadow-sm shadow-indigo-100">
                            <CheckSquare className="w-6 h-6" />
                        </div>
                        <span className="bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">TaskFlow</span>
                    </Link>
                </div>

                <nav className="flex-1 px-4 space-y-1.5">
                    <div className="px-4 py-2 mb-2">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Menu</p>
                    </div>
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 group ${isActive
                                    ? 'bg-primary text-white shadow-md shadow-indigo-100'
                                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                                    }`}
                            >
                                <item.icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'}`} />
                                <span>{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-6 border-t border-slate-100 mt-auto bg-slate-50/50">
                    <div className="flex items-center gap-3 p-2 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-primary text-sm font-bold border border-slate-200">
                            {user?.email[0].toUpperCase()}
                        </div>
                        <div className="overflow-hidden">
                            <p className="font-bold text-xs text-slate-900 truncate">{user?.email.split('@')[0]}</p>
                            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tight">{user?.role}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-4 py-3 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all text-sm font-bold"
                    >
                        <LogOut className="w-4 h-4" />
                        <span>Sign out</span>
                    </button>
                </div>
            </aside>

            {/* Mobile Header */}
            <header className="md:hidden bg-white/80 backdrop-blur-md border-b border-slate-200 p-4 sticky top-0 z-50">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-1.5 bg-primary rounded-lg text-white shadow-sm">
                            <CheckSquare className="w-5 h-5" />
                        </div>
                        <span className="font-bold text-xl text-slate-900 tracking-tight">TaskFlow</span>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-primary text-xs font-bold border border-slate-200">
                            {user?.email[0].toUpperCase()}
                        </div>
                        <button
                            onClick={handleLogout}
                            className="p-2 text-slate-400 hover:text-red-600 transition-colors bg-slate-50 rounded-lg border border-slate-100"
                        >
                            <LogOut className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                <nav className="inline-flex w-full items-center gap-1 mt-4 p-1 bg-slate-100/50 rounded-xl border border-slate-200/50">
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex-1 flex flex-col items-center justify-center py-2 rounded-lg text-[9px] font-bold uppercase tracking-widest transition-all ${isActive
                                    ? 'bg-white text-primary shadow-sm border border-slate-200 ring-1 ring-slate-100'
                                    : 'text-slate-400'
                                    }`}
                            >
                                <item.icon className="w-4 h-4 mb-0.5" />
                                <span>{item.name.split(' ')[0]}</span>
                            </Link>
                        );
                    })}
                </nav>
            </header>

            {/* Main Content */}
            <main className="flex-1 w-full">
                <div className="max-w-6xl mx-auto p-4 md:p-10 lg:p-14 min-h-screen">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default Layout;
