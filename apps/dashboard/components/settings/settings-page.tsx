"use client"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { OrganizationSettings } from "./organization-settings"
import { UserSettings } from "./user-settings"
import { NotificationSettings } from "./notification-settings"
import { IntegrationSettings } from "./integration-settings"
import { BillingSettings } from "./billing-settings"
import { Building2, Bell, Plug, CreditCard, User } from "lucide-react"

export function SettingsPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent transition-all duration-300 hover:scale-105">
          Settings
        </h1>
        <p className="text-muted-foreground flex items-center gap-2">
          <Building2 className="h-4 w-4 transition-transform duration-300 hover:rotate-12" />
          Manage your organization settings and preferences
        </p>
      </div>

      <Tabs defaultValue="organization" className="space-y-6">
  <TabsList className="grid grid-cols-5 w-full max-w-3xl mx-auto rounded-2xl bg-muted/50 p-1 transition-all duration-300 hover:bg-muted/70">
    <TabsTrigger value="user" className="flex items-center justify-center gap-2 rounded-xl transition-all duration-300 hover:scale-105">
      <User className="h-4 w-4 transition-transform duration-300 hover:rotate-12" />
      Profile
    </TabsTrigger>
    <TabsTrigger value="organization" className="flex items-center justify-center gap-2 rounded-xl transition-all duration-300 hover:scale-105">
      <Building2 className="h-4 w-4 transition-transform duration-300 hover:rotate-12" />
      Organization
    </TabsTrigger>
    <TabsTrigger value="notifications" className="flex items-center justify-center gap-2 rounded-xl transition-all duration-300 hover:scale-105">
      <Bell className="h-4 w-4 transition-transform duration-300 hover:rotate-12" />
      Notifications
    </TabsTrigger>
    <TabsTrigger value="integrations" className="flex items-center justify-center gap-2 rounded-xl transition-all duration-300 hover:scale-105">
      <Plug className="h-4 w-4 transition-transform duration-300 hover:rotate-12" />
      Integrations
    </TabsTrigger>
    <TabsTrigger value="billing" className="flex items-center justify-center gap-2 rounded-xl transition-all duration-300 hover:scale-105">
      <CreditCard className="h-4 w-4 transition-transform duration-300 hover:rotate-12" />
      Billing
    </TabsTrigger>
  </TabsList>

  <TabsContent value="user" className="space-y-6">
    <UserSettings />
  </TabsContent>
  <TabsContent value="organization">
    <OrganizationSettings />
  </TabsContent>
  <TabsContent value="notifications">
    <NotificationSettings />
  </TabsContent>
  <TabsContent value="integrations">
    <IntegrationSettings />
  </TabsContent>
  <TabsContent value="billing">
    <BillingSettings />
  </TabsContent>
</Tabs>

    </div>
  )
}
