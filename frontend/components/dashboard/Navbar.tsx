import Link from 'next/link';
import { Rocket, Calendar, TrendingUp, Search, Bell } from 'lucide-react';

export default function Navbar() {
    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0f0f23]/90 backdrop-blur-lg border-b border-white/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                            <Rocket className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
                            LaunchRadar
                        </span>
                    </div>

                    {/* Navigation */}
                    <div className="hidden md:flex items-center space-x-8">
                        <NavLink href="/" icon={<TrendingUp size={16} />} text="仪表盘" active />
                        <NavLink href="/calendar" icon={<Calendar size={16} />} text="发币日历" />
                        <NavLink href="/projects" icon={<Search size={16} />} text="项目库" />
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-4">
                        <button className="p-2 hover:bg-white/5 rounded-full transition-colors relative">
                            <Bell size={20} className="text-gray-400" />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
                        </button>
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-xs font-bold">
                            AI
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
}

function NavLink({ href, icon, text, active }: { href: string; icon: React.ReactNode; text: string; active?: boolean }) {
    return (
        <Link
            href={href}
            className={`flex items-center gap-2 text-sm font-medium transition-colors ${active ? 'text-white' : 'text-gray-400 hover:text-white'
                }`}
        >
            {icon}
            {text}
        </Link>
    );
}
