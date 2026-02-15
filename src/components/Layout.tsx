import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    Search,
    ClipboardList,
    History,
    UserCircle,
    Bell,
    ShieldCheck,
    Rocket,
    FileCheck
} from 'lucide-react';

const SidebarItem = ({ icon: Icon, label, to }: { icon: any, label: string, to: string }) => {
    const location = useLocation();
    const isActive = location.pathname === to;
    return (
        <Link
            to={to}
            className={`flex items-center gap-3 px-4 py-3 transition-colors rounded-lg ${isActive
                ? 'bg-indigo-50 text-indigo-700 font-semibold'
                : 'text-slate-600 hover:bg-slate-50 hover:text-primary'
                }`}
        >
            <Icon size={20} />
            <span className="font-medium">{label}</span>
        </Link>
    );
};

export const Layout = () => {
    return (
        <div className="flex h-screen bg-slate-50">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
                <div className="p-6 border-b border-slate-200">
                    <Link to="/" className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold">P</div>
                        <span className="text-xl font-bold text-slate-800">Placement Prep</span>
                    </Link>
                </div>

                <nav className="flex-1 p-4 space-y-1">
                    <SidebarItem icon={LayoutDashboard} label="Dashboard" to="/dashboard" />
                    <SidebarItem icon={Search} label="Analyze JD" to="/practice" />
                    <SidebarItem icon={ClipboardList} label="Results" to="/assessments" />
                    <SidebarItem icon={History} label="History" to="/resources" />
                    <SidebarItem icon={UserCircle} label="Profile" to="/profile" />
                    <div className="pt-3 mt-3 border-t border-slate-100">
                        <SidebarItem icon={ShieldCheck} label="Test Checklist" to="/prp/07-test" />
                        <SidebarItem icon={FileCheck} label="Proof" to="/prp/proof" />
                        <SidebarItem icon={Rocket} label="Ship" to="/prp/08-ship" />
                    </div>
                </nav>

                <div className="p-4 border-t border-slate-200">
                    <div className="flex items-center gap-3 p-2">
                        <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center">
                            <UserCircle className="text-slate-400" />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-slate-800">John Doe</p>
                            <p className="text-xs text-slate-500">Student</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden">
                {/* Header */}
                <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8">
                    <h1 className="text-lg font-semibold text-slate-800">Placement Prep</h1>
                    <div className="flex items-center gap-4">
                        <button className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
                            <Bell size={20} />
                        </button>
                        <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold">
                            JD
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <div className="flex-1 overflow-y-auto p-8">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};
