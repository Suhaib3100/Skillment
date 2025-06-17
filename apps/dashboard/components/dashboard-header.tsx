"use client"

import { usePathname, useRouter } from "next/navigation"
import { Bell, Settings, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { CommandSearch } from "./command-search"
import { useOrganizationSettings } from "@/hooks/use-organization-settings"
import { useUserProfile } from "@/hooks/use-user-profile"
import { logout } from "@/lib/auth-client"

const pageNames: Record<string, string> = {
  "/dashboard": "Dashboard Overview",
  "/dashboard/participants": "Participants",
  "/dashboard/assessments": "Assessments",
  "/dashboard/events": "Events & Interviews",
  "/dashboard/email": "Email & Invites",
  "/dashboard/reports": "Reports & Results",
  "/dashboard/ai-tools": "AI Tools",
  "/dashboard/settings": "Settings",
  "/dashboard/help": "Help & Support",
}

export function DashboardHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const { profile, isLoading } = useUserProfile()
  const { settings: orgSettings } = useOrganizationSettings()

  // Get initials from full name
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
  }

  return (
    <header className="flex h-20 items-center justify-between border-b border-border/40 bg-card/80 px-6 backdrop-blur-xl">
      <div className="flex items-center gap-4">
        <h2 className="text-xl font-bold text-foreground">
          {pageNames[pathname] || "Dashboard"}
        </h2>
      </div>
      <div className="flex items-center gap-4">
        <CommandSearch />
        <Button variant="ghost" size="icon" className="relative rounded-2xl">
          <Bell className="h-5 w-5" />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-10 w-10 rounded-2xl">
              <Avatar className="h-10 w-10 rounded-2xl">
                <AvatarImage src={orgSettings?.logo || "/placeholder.svg"} />
                <AvatarFallback className="rounded-2xl bg-gradient-to-br from-primary to-orange-600 text-primary-foreground">
                  {profile?.name ? getInitials(profile.name) : "U"}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56 rounded-2xl border-border/40 bg-card/80 backdrop-blur-xl" align="end">
            <DropdownMenuItem className="rounded-xl">
              <User className="mr-2 h-4 w-4" />
              {profile?.name || "Loading..."}
            </DropdownMenuItem>
            <DropdownMenuItem className="rounded-xl" onClick={() => router.push("/dashboard/settings")}>
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              className="rounded-xl text-red-600 hover:text-red-700 hover:bg-red-50" 
              onClick={logout}
            >
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
