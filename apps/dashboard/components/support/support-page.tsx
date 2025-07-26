"use client"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { KnowledgeBase } from "./knowledge-base"
import { SupportChat } from "./support-chat"
import { TicketSystem } from "./ticket-system"
import { FeatureRequest } from "./feature-request"
import { Book, MessageCircle, Ticket, Lightbulb } from "lucide-react"

export function SupportPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent transition-all duration-300 hover:scale-105">
          Help & Support
        </h1>
        <p className="text-muted-foreground flex items-center gap-2">
          <MessageCircle className="h-4 w-4 transition-transform duration-300 hover:rotate-12" />
          Get help and support for your Skillment account
        </p>
      </div>

      <Tabs defaultValue="knowledge" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 lg:w-[600px] rounded-2xl bg-muted/50 p-1 transition-all duration-300 hover:bg-muted/70">
          <TabsTrigger value="knowledge" className="flex items-center gap-2 rounded-xl transition-all duration-300 hover:scale-105">
            <Book className="h-4 w-4 transition-transform duration-300 hover:rotate-12" />
            Knowledge Base
          </TabsTrigger>
          <TabsTrigger value="chat" className="flex items-center gap-2 rounded-xl transition-all duration-300 hover:scale-105">
            <MessageCircle className="h-4 w-4 transition-transform duration-300 hover:rotate-12" />
            Live Chat
          </TabsTrigger>
          <TabsTrigger value="tickets" className="flex items-center gap-2 rounded-xl transition-all duration-300 hover:scale-105">
            <Ticket className="h-4 w-4 transition-transform duration-300 hover:rotate-12" />
            Support Tickets
          </TabsTrigger>
          <TabsTrigger value="feedback" className="flex items-center gap-2 rounded-xl transition-all duration-300 hover:scale-105">
            <Lightbulb className="h-4 w-4 transition-transform duration-300 hover:rotate-12" />
            Feedback
          </TabsTrigger>
        </TabsList>

        <TabsContent value="knowledge">
          <KnowledgeBase />
        </TabsContent>

        <TabsContent value="chat">
          <SupportChat />
        </TabsContent>

        <TabsContent value="tickets">
          <TicketSystem />
        </TabsContent>

        <TabsContent value="feedback">
          <FeatureRequest />
        </TabsContent>
      </Tabs>
    </div>
  )
}
