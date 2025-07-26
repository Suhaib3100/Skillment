"use client"

import {
  Users,
  FileText,
  Calendar,
  TrendingUp,
  MoreHorizontal,
  Eye,
  Sparkles,
  Mail,
  Target,
  AlertTriangle,
  Plus,
  Send,
  Upload,
  CalendarPlus,
  Bot,
  Edit,
  Play,
  Filter,
  Clock,
  CheckCircle,
  Activity,
  Zap,
  Settings,
  Bell,
  ArrowUpRight,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Progress } from "@/components/ui/progress"
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, BarChart, Bar } from "recharts"
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select"
import { useState } from "react"
import { useRouter } from "next/navigation"

// Mock data for charts
const chartData = [
  { name: "Jan", participants: 65, assessments: 28, completion: 78 },
  { name: "Feb", participants: 78, assessments: 35, completion: 82 },
  { name: "Mar", participants: 92, assessments: 42, completion: 75 },
  { name: "Apr", participants: 88, assessments: 38, completion: 88 },
  { name: "May", participants: 105, assessments: 48, completion: 91 },
  { name: "Jun", participants: 118, assessments: 52, completion: 85 },
]

const emailDeliveryData = [
  { name: "Week 1", delivered: 95, failed: 5 },
  { name: "Week 2", delivered: 98, failed: 2 },
  { name: "Week 3", delivered: 92, failed: 8 },
  { name: "Week 4", delivered: 97, failed: 3 },
]

// Recent activity data
const recentActivities = [
  {
    id: 1,
    type: "invite",
    message: "Sent invite to Rohit Sharma for React Test",
    time: "2 minutes ago",
    category: "emails",
  },
  {
    id: 2,
    type: "completion",
    message: "Assessment DSA Basics completed by 25 students",
    time: "15 minutes ago",
    category: "assessments",
  },
  {
    id: 3,
    type: "creation",
    message: "New MCQ test created: System Design Round 1",
    time: "1 hour ago",
    category: "assessments",
  },
  {
    id: 4,
    type: "participant",
    message: "New participant registered: Sarah Wilson",
    time: "2 hours ago",
    category: "participants",
  },
  {
    id: 5,
    type: "interview",
    message: "Interview scheduled with Alex Johnson for tomorrow",
    time: "3 hours ago",
    category: "interviews",
  },
]

// Recent assessments data
const recentAssessments = [
  {
    id: 1,
    title: "React Round 1",
    type: "Coding",
    status: "Active",
    date: "June 13",
    createdBy: "Sarah Chen",
    participants: 24,
    tags: ["React", "JavaScript"],
  },
  {
    id: 2,
    title: "Python Basics",
    type: "MCQ",
    status: "Draft",
    date: "June 12",
    createdBy: "Mike Johnson",
    participants: 0,
    tags: ["Python", "Basics"],
  },
  {
    id: 3,
    title: "AI MCQ Set 2025",
    type: "MCQ",
    status: "Closed",
    date: "June 10",
    createdBy: "David Chen",
    participants: 45,
    tags: ["AI", "ML"],
  },
]

const statusColors = {
  Active: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  Draft: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  Closed: "bg-slate-500/20 text-slate-400 border-slate-500/30",
}

const activityIcons = {
  invite: Mail,
  completion: CheckCircle,
  creation: Plus,
  participant: Users,
  interview: Calendar,
}

interface DashboardContentProps {
  user: any
}

export function DashboardContent({ user }: DashboardContentProps) {
  const [activityFilter, setActivityFilter] = useState("all")
  const router = useRouter()

  const filteredActivities = recentActivities.filter(
    (activity) => activityFilter === "all" || activity.category === activityFilter,
  )

  return (
    <div className="space-y-8 pb-8">
      {/* Welcome Section with enhanced visual hierarchy */}
      <div className="space-y-4">
        <div className="flex items-center gap-3 group">
          <h1 className="text-3xl lg:text-4xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            Welcome back, {user?.firstName || "User"}
          </h1>
          <div className="relative">
            <Sparkles className="h-6 w-6 text-primary animate-pulse group-hover:scale-110 transition-transform duration-300" />
            <div className="absolute -inset-1 bg-primary/20 rounded-full blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </div>
        </div>
        <p className="text-muted-foreground text-lg font-medium">Here's what's happening with your talent assessments today.</p>
      </div>

      {/* Enhanced Metrics Cards with better visual hierarchy */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <Card className="group relative overflow-hidden rounded-2xl border-border/40 backdrop-blur-sm bg-gradient-to-br from-background to-muted/20 hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 relative z-10">
            <CardTitle className="text-sm font-semibold text-foreground group-hover:text-blue-400 transition-colors duration-300">Total Participants</CardTitle>
            <div className="rounded-xl bg-blue-500/10 p-2.5 group-hover:bg-blue-500/15 group-hover:scale-110 transition-all duration-300">
              <Users className="h-4 w-4 text-blue-400 group-hover:rotate-12 transition-transform duration-300" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-2xl font-bold text-foreground mb-1 group-hover:scale-110 transition-transform duration-300">1,247</div>
            <p className="text-xs text-muted-foreground mb-3">
              <span className="text-emerald-400 font-semibold group-hover:animate-pulse">+12.5%</span> from last month
            </p>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div className="h-full w-3/4 bg-gradient-to-r from-blue-500 to-blue-400 rounded-full transition-all duration-500 ease-out group-hover:w-4/5" />
            </div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden rounded-2xl border-border/40 backdrop-blur-sm bg-gradient-to-br from-background to-muted/20 hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 relative z-10">
            <CardTitle className="text-sm font-semibold text-foreground group-hover:text-purple-400 transition-colors duration-300">Assessments Created</CardTitle>
            <div className="rounded-xl bg-purple-500/10 p-2.5 group-hover:bg-purple-500/15 group-hover:scale-110 transition-all duration-300">
              <FileText className="h-4 w-4 text-purple-400 group-hover:rotate-12 transition-transform duration-300" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-2xl font-bold text-foreground mb-1 group-hover:scale-110 transition-transform duration-300">89</div>
            <p className="text-xs text-muted-foreground mb-3">
              <span className="text-emerald-400 font-semibold group-hover:animate-pulse">+8.2%</span> from last month
            </p>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div className="h-full w-3/5 bg-gradient-to-r from-purple-500 to-purple-400 rounded-full transition-all duration-500 ease-out group-hover:w-4/6" />
            </div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden rounded-2xl border-border/40 backdrop-blur-sm bg-gradient-to-br from-background to-muted/20 hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
          <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 relative z-10">
            <CardTitle className="text-sm font-semibold text-foreground group-hover:text-green-400 transition-colors duration-300">Invitations Sent</CardTitle>
            <div className="rounded-xl bg-green-500/10 p-2.5 group-hover:bg-green-500/15 group-hover:scale-110 transition-all duration-300">
              <Send className="h-4 w-4 text-green-400 group-hover:rotate-12 transition-transform duration-300" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-2xl font-bold text-foreground mb-1 group-hover:scale-110 transition-transform duration-300">342</div>
            <p className="text-xs text-muted-foreground mb-3">
              <span className="text-emerald-400 font-semibold group-hover:animate-pulse">+15.3%</span> this week
            </p>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div className="h-full w-4/5 bg-gradient-to-r from-green-500 to-green-400 rounded-full transition-all duration-500 ease-out group-hover:w-5/6" />
            </div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden rounded-2xl border-border/40 backdrop-blur-sm bg-gradient-to-br from-background to-muted/20 hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 relative z-10">
            <CardTitle className="text-sm font-semibold text-foreground group-hover:text-orange-400 transition-colors duration-300">Upcoming Interviews</CardTitle>
            <div className="rounded-xl bg-orange-500/10 p-2.5 group-hover:bg-orange-500/15 group-hover:scale-110 transition-all duration-300">
              <Calendar className="h-4 w-4 text-orange-400 group-hover:rotate-12 transition-transform duration-300" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-2xl font-bold text-foreground mb-1 group-hover:scale-110 transition-transform duration-300">24</div>
            <p className="text-xs text-muted-foreground mb-3">
              <span className="text-cyan-400 font-semibold group-hover:animate-pulse">+3</span> this week
            </p>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div className="h-full w-2/5 bg-gradient-to-r from-orange-500 to-orange-400 rounded-full transition-all duration-500 ease-out group-hover:w-3/6" />
            </div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden rounded-2xl border-border/40 backdrop-blur-sm bg-gradient-to-br from-background to-muted/20 hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 relative z-10">
            <CardTitle className="text-sm font-semibold text-foreground group-hover:text-cyan-400 transition-colors duration-300">Avg. Score This Month</CardTitle>
            <div className="rounded-xl bg-cyan-500/10 p-2.5 group-hover:bg-cyan-500/15 group-hover:scale-110 transition-all duration-300">
              <Target className="h-4 w-4 text-cyan-400 group-hover:rotate-12 transition-transform duration-300" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-2xl font-bold text-foreground mb-1 group-hover:scale-110 transition-transform duration-300">84.2%</div>
            <p className="text-xs text-muted-foreground mb-3">
              <span className="text-emerald-400 font-semibold group-hover:animate-pulse">+2.1%</span> improvement
            </p>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div className="h-full w-5/6 bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full transition-all duration-500 ease-out group-hover:w-11/12" />
            </div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden rounded-2xl border-border/40 backdrop-blur-sm bg-gradient-to-br from-background to-muted/20 hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
          <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 relative z-10">
            <CardTitle className="text-sm font-semibold text-foreground group-hover:text-red-400 transition-colors duration-300">Proctoring Alerts</CardTitle>
            <div className="rounded-xl bg-red-500/10 p-2.5 group-hover:bg-red-500/15 group-hover:scale-110 transition-all duration-300">
              <AlertTriangle className="h-4 w-4 text-red-400 group-hover:rotate-12 transition-transform duration-300" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-2xl font-bold text-foreground mb-1 group-hover:scale-110 transition-transform duration-300">7</div>
            <p className="text-xs text-muted-foreground mb-3">
              <span className="text-red-400 font-semibold group-hover:animate-pulse">3 new</span> flagged today
            </p>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div className="h-full w-1/4 bg-gradient-to-r from-red-500 to-red-400 rounded-full transition-all duration-500 ease-out group-hover:w-1/3" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Quick Actions */}
      <Card className="group relative overflow-hidden rounded-2xl border-border/40 backdrop-blur-sm bg-gradient-to-br from-background to-muted/20 hover:shadow-lg transition-all duration-300">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <CardHeader className="relative z-10">
          <CardTitle className="flex items-center gap-2 text-foreground group-hover:text-primary transition-colors duration-300">
            <Zap className="h-5 w-5 text-primary group-hover:rotate-12 group-hover:scale-110 transition-all duration-300" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent className="relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <Button
              onClick={() => router.push("/dashboard/assessments")}
              className="group/btn h-20 flex-col gap-2 rounded-xl bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105 hover:-translate-y-1"
            >
              <Plus className="h-5 w-5 group-hover/btn:rotate-90 transition-transform duration-300" />
              <span className="text-sm font-medium">Create Assessment</span>
            </Button>
            <Button
              onClick={() => router.push("/dashboard/email")}
              variant="outline"
              className="group/btn h-20 flex-col gap-2 rounded-xl border-border hover:border-border/60 hover:bg-accent transition-all duration-300 hover:scale-105 hover:-translate-y-1"
            >
              <Send className="h-5 w-5 text-muted-foreground group-hover/btn:text-primary group-hover/btn:translate-x-1 transition-all duration-300" />
              <span className="text-sm font-medium text-foreground">Send Invite</span>
            </Button>
            <Button
              onClick={() => router.push("/dashboard/participants")}
              variant="outline"
              className="group/btn h-20 flex-col gap-2 rounded-xl border-border hover:border-border/60 hover:bg-accent transition-all duration-300 hover:scale-105 hover:-translate-y-1"
            >
              <Upload className="h-5 w-5 text-muted-foreground group-hover/btn:text-primary group-hover/btn:translate-y-1 transition-all duration-300" />
              <span className="text-sm font-medium text-foreground">Import Participants</span>
            </Button>
            <Button
              onClick={() => router.push("/dashboard/events")}
              variant="outline"
              className="group/btn h-20 flex-col gap-2 rounded-xl border-border hover:border-border/60 hover:bg-accent transition-all duration-300 hover:scale-105 hover:-translate-y-1"
            >
              <CalendarPlus className="h-5 w-5 text-muted-foreground group-hover/btn:text-primary group-hover/btn:scale-110 transition-all duration-300" />
              <span className="text-sm font-medium text-foreground">Schedule Interview</span>
            </Button>
            <Button
              onClick={() => router.push("/dashboard/ai-tools")}
              variant="outline"
              className="group/btn h-20 flex-col gap-2 rounded-xl border-border hover:border-border/60 hover:bg-accent transition-all duration-300 hover:scale-105 hover:-translate-y-1"
            >
              <Bot className="h-5 w-5 text-muted-foreground group-hover/btn:text-primary group-hover/btn:animate-pulse transition-all duration-300" />
              <span className="text-sm font-medium text-foreground">Use AI Tool</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Enhanced Recent Assessments Table */}
        <div className="lg:col-span-2">
          <Card className="group relative overflow-hidden rounded-2xl border-border/40 backdrop-blur-sm bg-gradient-to-br from-background to-muted/20 hover:shadow-lg transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <CardHeader className="relative z-10">
              <CardTitle className="text-foreground font-semibold group-hover:text-blue-400 transition-colors duration-300">Recent Assessments</CardTitle>
            </CardHeader>
            <CardContent className="relative z-10">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-accent/50 transition-colors duration-200">
                    <TableHead className="text-muted-foreground font-semibold hover:text-foreground transition-colors duration-200">Title</TableHead>
                    <TableHead className="text-muted-foreground font-semibold hover:text-foreground transition-colors duration-200">Type</TableHead>
                    <TableHead className="text-muted-foreground font-semibold hover:text-foreground transition-colors duration-200">Status</TableHead>
                    <TableHead className="text-muted-foreground font-semibold hover:text-foreground transition-colors duration-200">Date</TableHead>
                    <TableHead className="text-right text-muted-foreground font-semibold hover:text-foreground transition-colors duration-200">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentAssessments.map((assessment, index) => (
                    <TableRow 
                      key={assessment.id} 
                      className="border-border hover:bg-accent/50 transition-all duration-300 group/row hover:shadow-sm hover:scale-[1.01]"
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      <TableCell>
                        <div className="space-y-2">
                          <div className="font-semibold text-foreground group-hover/row:text-primary transition-colors duration-300 group-hover/row:scale-105">{assessment.title}</div>
                          <div className="flex flex-wrap gap-1">
                            {assessment.tags.map((tag) => (
                              <Badge
                                key={tag}
                                variant="secondary"
                                className="rounded-lg bg-accent/50 text-foreground border-border text-xs font-medium hover:scale-105 transition-transform duration-200"
                              >
                                {tag}
                              </Badge>
                            ))}
                          </div>
                          <div className="text-xs text-muted-foreground group-hover/row:text-foreground transition-colors duration-300">
                            By {assessment.createdBy} • {assessment.participants} participants
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="rounded-lg border-border text-foreground group-hover/row:scale-105 transition-transform duration-200">
                          {assessment.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={`rounded-lg border group-hover/row:scale-105 transition-transform duration-200 ${statusColors[assessment.status as keyof typeof statusColors]}`}
                        >
                          {assessment.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-foreground font-medium group-hover/row:text-primary transition-colors duration-300">{assessment.date}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-accent group/btn hover:scale-110 transition-all duration-300">
                              <MoreHorizontal className="h-4 w-4 text-muted-foreground group-hover/btn:rotate-90 transition-transform duration-300" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            className="rounded-xl border-border bg-background/95 backdrop-blur-xl shadow-lg animate-scale-in"
                          >
                            <DropdownMenuItem className="rounded-lg hover:bg-accent hover:scale-105 transition-all duration-200">
                              <Eye className="mr-2 h-4 w-4" />
                              View
                            </DropdownMenuItem>
                            <DropdownMenuItem className="rounded-lg hover:bg-accent hover:scale-105 transition-all duration-200">
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            {assessment.status === "Draft" && (
                              <DropdownMenuItem className="rounded-lg hover:bg-accent hover:scale-105 transition-all duration-200">
                                <Play className="mr-2 h-4 w-4" />
                                Resume
                              </DropdownMenuItem>
                            )}
                            {assessment.status === "Closed" && (
                              <DropdownMenuItem className="rounded-lg hover:bg-accent hover:scale-105 transition-all duration-200">
                                <TrendingUp className="mr-2 h-4 w-4" />
                                View Results
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Recent Activity Feed */}
        <div className="lg:col-span-1">
          <Card className="group relative overflow-hidden rounded-2xl border-border/40 backdrop-blur-sm bg-gradient-to-br from-background to-muted/20 hover:shadow-lg transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <CardHeader className="relative z-10">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-foreground font-semibold group-hover:text-green-400 transition-colors duration-300">
                  <Activity className="h-5 w-5 text-green-400 group-hover:rotate-12 group-hover:scale-110 transition-all duration-300" />
                  Recent Activity
                </CardTitle>
                <Select value={activityFilter} onValueChange={setActivityFilter}>
                  <SelectTrigger className="w-24 h-8 rounded-lg bg-accent border-border hover:bg-accent/80 transition-colors duration-200 group/select hover:scale-105">
                    <Filter className="h-3 w-3 text-muted-foreground group-hover/select:rotate-180 transition-transform duration-300" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-border bg-background/95 backdrop-blur-xl shadow-lg">
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="participants">Participants</SelectItem>
                    <SelectItem value="assessments">Assessments</SelectItem>
                    <SelectItem value="emails">Emails</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="space-y-3">
                {filteredActivities.map((activity, index) => {
                  const IconComponent = activityIcons[activity.type as keyof typeof activityIcons]
                  return (
                    <div
                      key={activity.id}
                      className="group/activity flex items-start gap-3 p-3 rounded-xl bg-accent/20 hover:bg-accent/30 transition-all duration-300 hover:scale-[1.02] hover:shadow-md"
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      <div className="rounded-lg bg-primary/10 p-2 mt-0.5 group-hover/activity:bg-primary/15 group-hover/activity:scale-110 transition-all duration-300">
                        <IconComponent className="h-4 w-4 text-primary group-hover/activity:rotate-12 transition-transform duration-300" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <p className="text-sm text-foreground font-medium group-hover/activity:text-primary transition-colors duration-300">{activity.message}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1 group-hover/activity:text-foreground transition-colors duration-300">
                          <Clock className="h-3 w-3 group-hover/activity:animate-pulse" />
                          {activity.time}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Enhanced Performance Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="group relative overflow-hidden rounded-2xl border-border/40 backdrop-blur-sm bg-gradient-to-br from-background to-muted/20 hover:shadow-lg transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <CardHeader className="relative z-10">
            <CardTitle className="flex items-center gap-2 text-foreground font-semibold group-hover:text-blue-400 transition-colors duration-300">
              <TrendingUp className="h-5 w-5 text-blue-400 group-hover:rotate-12 group-hover:scale-110 transition-all duration-300" />
              Assessment Completion Rate
            </CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="h-80 group-hover:scale-[1.02] transition-transform duration-500">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="name" className="text-muted-foreground" />
                  <YAxis className="text-muted-foreground" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--background))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "0.75rem",
                      backdropFilter: "blur(12px)",
                      boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="completion"
                    stroke="hsl(var(--primary))"
                    strokeWidth={3}
                    dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden rounded-2xl border-border/40 backdrop-blur-sm bg-gradient-to-br from-background to-muted/20 hover:shadow-lg transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <CardHeader className="relative z-10">
            <CardTitle className="flex items-center gap-2 text-foreground font-semibold group-hover:text-green-400 transition-colors duration-300">
              <Mail className="h-5 w-5 text-green-400 group-hover:rotate-12 group-hover:scale-110 transition-all duration-300" />
              Email Delivery Status
            </CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="h-80 group-hover:scale-[1.02] transition-transform duration-500">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={emailDeliveryData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="name" className="text-muted-foreground" />
                  <YAxis className="text-muted-foreground" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--background))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "0.75rem",
                      backdropFilter: "blur(12px)",
                      boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)",
                    }}
                  />
                  <Bar dataKey="delivered" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="failed" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced System Status & Notices */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="group relative overflow-hidden rounded-2xl border-border/40 backdrop-blur-sm bg-gradient-to-br from-background to-muted/20 hover:shadow-lg transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <CardHeader className="pb-3 relative z-10">
            <CardTitle className="flex items-center gap-2 text-sm text-foreground font-semibold group-hover:text-blue-400 transition-colors duration-300">
              <Settings className="h-4 w-4 text-blue-400 group-hover:rotate-180 group-hover:scale-110 transition-all duration-300" />
              Plan Usage
            </CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground group-hover:text-foreground transition-colors duration-300">Email Quota</span>
                <span className="text-foreground font-semibold group-hover:scale-110 transition-transform duration-300">800/1000</span>
              </div>
              <Progress value={80} className="h-2 rounded-full bg-muted group-hover:scale-105 transition-transform duration-300" />
              <p className="text-xs text-amber-400 font-medium group-hover:animate-pulse">You've used 80% of your email quota</p>
            </div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden rounded-2xl border-border/40 backdrop-blur-sm bg-gradient-to-br from-background to-muted/20 hover:shadow-lg transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <CardHeader className="pb-3 relative z-10">
            <CardTitle className="flex items-center gap-2 text-sm text-foreground font-semibold group-hover:text-amber-400 transition-colors duration-300">
              <AlertTriangle className="h-4 w-4 text-amber-400 group-hover:rotate-12 group-hover:scale-110 transition-all duration-300" />
              Integration Status
            </CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="space-y-2">
              <div className="flex items-center justify-between group/item hover:bg-accent/20 p-2 rounded-lg transition-all duration-300">
                <span className="text-sm text-muted-foreground group-hover/item:text-foreground transition-colors duration-300">SMTP</span>
                <Badge variant="destructive" className="rounded-lg text-xs group-hover/item:scale-105 transition-transform duration-200">
                  Not Configured
                </Badge>
              </div>
              <div className="flex items-center justify-between group/item hover:bg-accent/20 p-2 rounded-lg transition-all duration-300">
                <span className="text-sm text-muted-foreground group-hover/item:text-foreground transition-colors duration-300">Calendar</span>
                <Badge variant="default" className="rounded-lg text-xs group-hover/item:scale-105 transition-transform duration-200">
                  Connected
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden rounded-2xl border-border/40 backdrop-blur-sm bg-gradient-to-br from-background to-muted/20 hover:shadow-lg transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <CardHeader className="pb-3 relative z-10">
            <CardTitle className="flex items-center gap-2 text-foreground font-semibold group-hover:text-primary transition-colors duration-300">
              <Bell className="h-4 w-4 text-primary group-hover:animate-pulse group-hover:scale-110 transition-all duration-300" />
              Latest Update
            </CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="space-y-2">
              <p className="text-sm text-foreground font-semibold group-hover:text-primary transition-colors duration-300">New AI Test Generator</p>
              <p className="text-xs text-muted-foreground group-hover:text-foreground transition-colors duration-300">
                Generate questions automatically with our new AI-powered tool.
              </p>
              <Button size="sm" variant="outline" className="rounded-lg text-xs border-border hover:border-border/60 hover:bg-accent group/btn hover:scale-105 transition-all duration-300">
                <span className="group-hover/btn:translate-x-1 transition-transform duration-300">Learn More</span>
                <ArrowUpRight className="ml-1 h-3 w-3 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform duration-300" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
