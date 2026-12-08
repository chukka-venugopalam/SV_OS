import {
  Activity,
  Bell,
  BarChart3,
  BookOpen,
  Bookmark,
  Bot,
  Briefcase,
  Compass,
  Cpu,
  Download,
  FolderGit2,
  History,
  LayoutDashboard,
  Settings,
  Share2,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';

/**
 * Every icon name used in NAV_ITEMS / SYSTEM_NAV_ITEMS must exist here.
 * (Guided Path, Simulators and Learning used to render blank because their icons were missing.)
 */
export const NAV_ICONS: Record<string, LucideIcon> = {
  LayoutDashboard,
  Compass,
  Sparkles,
  Share2,
  Bot,
  Briefcase,
  FolderGit2,
  Cpu,
  BarChart3,
  Bookmark,
  BookOpen,
  Settings,
  Activity,
  History,
  Download,
  Bell,
};
