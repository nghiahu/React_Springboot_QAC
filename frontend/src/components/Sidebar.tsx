import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  Box,
  MessageSquare,
  Users,
  Lock,
  Shield,
  AlertCircle,
  Settings,
  HelpCircle,
  ChevronRight,
  ChartBarStacked,
  MessageCircleMore,
  BanknoteX,
  ClipboardClock,
    FileText
} from "lucide-react";

import { useArticles } from "../hooks/useArticles";

interface SidebarItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
  hasArrow?: boolean;
}

const Sidebar: React.FC = () => {
  const { pendingCount } = useArticles();
  const generalItems: SidebarItem[] = [
    {
      to: "/admin",
      label: "Dashboard",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    // {
    //   to: "/admin/tasks",
    //   label: "Tasks",
    //   icon: <ClipboardList className="h-4 w-4" />,
    // },
    // { to: "/admin/apps", label: "Apps", icon: <Box className="h-4 w-4" /> },
    // {
    //   to: "/admin/chats",
    //   label: "Chats",
    //   icon: <MessageSquare className="h-4 w-4" />,
    //   badge: 3,
    // },
    { to: "/admin/users", label: "Users", icon: <Users className="h-4 w-4" /> },
    {
      to: "/admin/categories",
      label: "Categories",
      icon: <ChartBarStacked  className="h-4 w-4" />,
    },
    {
      to: "/admin/comments",
      label: "Comments",
      icon: <MessageCircleMore  className="h-4 w-4" />,
    },
      {
          to: "/admin/articles",
          label: "Articles",
          icon: <FileText className="h-4 w-4" />,
          badge: pendingCount && pendingCount > 0 ? pendingCount : undefined,
      },
      {
      to: "/admin/bannedKeyword",
      label: "BannedKeyword",
      icon: <BanknoteX  className="h-4 w-4" />,
    },
    {
      to: "/admin/activity-logs",
      label: "Activity Log",
      icon: <Users className="h-4 w-4" />,
    },
    // {
    //   to: "/admin/secured",
    //   label: "Secured by Clerk",
    //   icon: <Lock className="h-4 w-4" />,
    //   hasArrow: true,
    // },
  ];

  const pagesItems: SidebarItem[] = [
    {
      to: "/admin/rolePermissions",
      label: "Auth",
      icon: <Shield className="h-4 w-4" />,
      hasArrow: true,
    },
    // {
    //   to: "/admin/errors",
    //   label: "Errors",
    //   icon: <AlertCircle className="h-4 w-4" />,
    //   hasArrow: true,
    // },
  ];

  const otherItems: SidebarItem[] = [
    // {
    //   to: "/admin/settings",
    //   label: "Settings",
    //   icon: <Settings className="h-4 w-4" />,
    //   hasArrow: true,
    // },
    // {
    //   to: "/admin/help",
    //   label: "Help Center",
    //   icon: <HelpCircle className="h-4 w-4" />,
    // },
  ];

  const renderNavItem = (item: SidebarItem) => (
    <NavLink
      key={item.to}
      to={item.to}
      end={item.to === "/admin"}
      className={({ isActive }) =>
        `flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors ${
          isActive
            ? "bg-gray-200 text-gray-900 font-medium"
            : "text-gray-800 hover:bg-gray-200"
        }`
      }
    >
      <div className="flex items-center gap-3 flex-1">
        <span className="flex-shrink-0 text-gray-700">{item.icon}</span>
        <span className="flex-1">{item.label}</span>
        {item.badge && (
          <span className="ml-auto bg-gray-700 text-white text-xs px-1.5 py-0.5 rounded-full">
            {item.badge}
          </span>
        )}
      </div>
      {item.hasArrow && <ChevronRight className="h-4 w-4 text-gray-500 ml-2" />}
    </NavLink>
  );

  return (
    <aside className="w-64 text-white h-screen p-4 flex-shrink-0 fixed left-0 top-0 overflow-y-auto">
      <nav className="flex flex-col gap-6">
        {/* General Section */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-3">
            General
          </div>
          <div className="flex flex-col gap-1">
            {generalItems.map(renderNavItem)}
          </div>
        </div>

        {/* Pages Section */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-3">
            Pages
          </div>
          <div className="flex flex-col gap-1">
            {pagesItems.map(renderNavItem)}
          </div>
        </div>

        {/* Other Section */}
        {/*<div>*/}
        {/*  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-3">*/}
        {/*    Other*/}
        {/*  </div>*/}
        {/*  <div className="flex flex-col gap-1">*/}
        {/*    {otherItems.map(renderNavItem)}*/}
        {/*  </div>*/}
        {/*</div>*/}
      </nav>
    </aside>
  );
};

export default Sidebar;
