import { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { FileUpload } from './FileUpload';
import { 
  LayoutDashboard, 
  GraduationCap, 
  Briefcase, 
  DollarSign, 
  MessageSquare, 
  MapPin 
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface DashboardLayoutProps {
  children: ReactNode;
}

const navItems = [
  { path: '/', label: 'Overview', icon: LayoutDashboard },
  { path: '/william', label: 'Study Levels', icon: GraduationCap },
  { path: '/mauricio', label: 'Careers', icon: Briefcase },
  { path: '/lorenzo', label: 'Budget', icon: DollarSign },
  { path: '/yalllico', label: 'Marketing', icon: MessageSquare },
  { path: '/oscar', label: 'Demographics', icon: MapPin },
];

export const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-primary">
                Educational Insights Dashboard
              </h1>
              <p className="text-sm text-muted-foreground">
                Higher Education Interest Survey Analysis
              </p>
            </div>
            <FileUpload />
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        <aside className="w-64 border-r bg-card sticky top-[73px] h-[calc(100vh-73px)]">
          <nav className="p-4 space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg transition-all',
                    'hover:bg-muted',
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-foreground'
                  )
                }
              >
                <item.icon className="h-5 w-5" />
                <span className="font-medium">{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="flex-1 p-6 overflow-auto">
          <div className="container mx-auto max-w-7xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
