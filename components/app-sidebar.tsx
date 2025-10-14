"use client"

import * as React from "react"
import {
  IconChartBar,
  IconDashboard,
  IconGift,
  IconHelp,
  IconInnerShadowTop,
  IconSearch,
  IconSettings,
  IconUser,
  IconUsers,
} from "@tabler/icons-react"

import { NavMain } from "@/components/nav-main"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

const organizationNavData = {
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: IconDashboard,
    },
    {
      title: "Children",
      url: "/dashboard/children",
      icon: IconUsers,
    },
    {
      title: "Gift Requests",
      url: "/dashboard/gifts",
      icon: IconGift,
    },
    {
      title: "Analytics",
      url: "/dashboard/analytics",
      icon: IconChartBar,
    },
  ],
  navSecondary: [
    {
      title: "Profile",
      url: "/profile",
      icon: IconUser,
    },
    {
      title: "Settings",
      url: "/settings",
      icon: IconSettings,
    },
    {
      title: "Get Help",
      url: "/help",
      icon: IconHelp,
    },
    {
      title: "Search",
      url: "/search",
      icon: IconSearch,
    },
  ],
}

const donorNavData = {
  navMain: [
    {
      title: "Browse Gifts",
      url: "/feed",
      icon: IconGift,
    },
    {
      title: "My Donations",
      url: "/donations",
      icon: IconDashboard,
    },
  ],
  navSecondary: [
    {
      title: "Profile",
      url: "/profile",
      icon: IconUser,
    },
    {
      title: "Settings",
      url: "/settings",
      icon: IconSettings,
    },
    {
      title: "Get Help",
      url: "/help",
      icon: IconHelp,
    },
  ],
}

interface Profile {
  full_name?: string
  organization_name?: string
  email: string
  user_type: 'donor' | 'organization'
}

interface User {
  email?: string
  user_metadata?: {
    avatar_url?: string
  }
}

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  user: User | null
  profile: Profile | null
}

export function AppSidebar({ user, profile, ...props }: AppSidebarProps) {
  const userData = user && profile ? {
    name: profile.full_name || profile.organization_name || user.email?.split('@')[0] || "User",
    email: user.email || "",
    avatar: user.user_metadata?.avatar_url || "",
  } : {
    name: "Guest",
    email: "",
    avatar: "",
  }

  // Choose navigation based on user type
  const navData = profile?.user_type === 'organization' ? organizationNavData : donorNavData
  const appName = profile?.user_type === 'organization'
    ? (profile.organization_name || 'Organization')
    : 'Matchbox'

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <button onClick={() => window.location.href = '/'}>
                <IconInnerShadowTop className="!size-5" />
                <span className="text-base font-semibold">{appName}</span>
              </button>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navData.navMain} />
        <NavSecondary items={navData.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={userData} />
      </SidebarFooter>
    </Sidebar>
  )
}
