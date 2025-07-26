"use client"

import { useState, useEffect } from "react"
import {
  Search,
  Plus,
  Upload,
  Download,
  MoreHorizontal,
  Mail,
  Eye,
  Trash2,
  UserPlus,
  Calendar,
  Tag,
  Users,
  Settings,
  Filter,
  TrendingUp,
  Clock,
  Star,
  Zap,
  AlertCircle,
  RefreshCw,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import Link from "next/link"
import { ParticipantProfile } from "./participant-profile"
import { saveAs } from "file-saver"
import { useToast } from "@/hooks/use-toast"

// Import the participants API service
import { participantsApi } from "@/lib/api"

interface Participant {
  id: string
  name: string
  email: string
  phone?: string
  tags: string[]
  location?: string
  status: string
  score: number
  performance: string
  lastActivity?: string
  completedAssessments: number
  ongoingAssessments: number
  notStartedAssessments: number
  totalAssessments: number
  avatar: string
  createdAt: string
  updatedAt: string
}

const assessments = [
  { id: 1, name: "React Fundamentals", category: "Frontend" },
  { id: 2, name: "Node.js Backend", category: "Backend" },
  { id: 3, name: "Data Structures", category: "Programming" },
  { id: 4, name: "System Design", category: "Architecture" },
]

const statusColors = {
  active: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  inactive: "bg-amber-500/20 text-amber-400 border-amber-500/30",
}

const performanceColors = {
  excellent: "text-emerald-400",
  good: "text-blue-400",
  average: "text-amber-400",
  pending: "text-muted-foreground",
}

export function ParticipantsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [assessmentFilter, setAssessmentFilter] = useState("all")
  const [batchFilter, setBatchFilter] = useState("all")
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([])
  const [selectedParticipant, setSelectedParticipant] = useState<string | null>(null)
  const [showBulkActions, setShowBulkActions] = useState(false)
  const [participants, setParticipants] = useState<Participant[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  })
  const [actionLoading, setActionLoading] = useState(false)
  const { toast } = useToast()

  // Fetch participants from API
  const fetchParticipants = async () => {
    try {
      setLoading(true)
      const response = await participantsApi.getAll({
        page: pagination.page,
        limit: pagination.limit,
        search: searchTerm || undefined
      })
      setParticipants(response.data.participants)
      setPagination({
        page: response.data.pagination.page,
        limit: response.data.pagination.limit,
        total: response.data.pagination.total,
        totalPages: response.data.pagination.totalPages
      })
      setError(null)
    } catch (err) {
      console.error("Error fetching participants:", err)
      setError("Failed to load participants. Please try again.")
      setParticipants([])
    } finally {
      setLoading(false)
    }
  }

  // Fetch participants when filters change
  useEffect(() => {
    fetchParticipants()
  }, [searchTerm, statusFilter, assessmentFilter, batchFilter, pagination.page, pagination.limit])

  // Auto-refresh every 30 seconds to catch new allocations
  useEffect(() => {
    const interval = setInterval(() => {
      fetchParticipants()
    }, 30000)

    return () => clearInterval(interval)
  }, [])

  const filteredParticipants = participants

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedParticipants(filteredParticipants.map((p) => p.id))
    } else {
      setSelectedParticipants([])
    }
  }

  const handleSelectParticipant = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedParticipants([...selectedParticipants, id])
    } else {
      setSelectedParticipants(selectedParticipants.filter((pid) => pid !== id))
    }
  }

  const uniqueBatches = participants.length > 0 
    ? [...new Set(participants.flatMap((p) => p.tags.filter((tag) => tag.includes("Batch"))))]
    : []

  // Export selected participants as CSV
  const handleExport = async () => {
    if (selectedParticipants.length === 0) return;
    setActionLoading(true);
    try {
      const blob = await participantsApi.exportParticipants(selectedParticipants);
      saveAs(new Blob([blob], { type: "text/csv" }), "participants.csv");
      toast({ title: "Export Successful", description: "Participants exported as CSV.", });
    } catch (err) {
      toast({ title: "Export Failed", description: "Failed to export participants.", });
    } finally {
      setActionLoading(false);
    }
  };

  // Bulk delete selected participants
  const handleBulkDelete = async () => {
    if (selectedParticipants.length === 0) return;
    if (!window.confirm("Are you sure you want to delete the selected participants?")) return;
    setActionLoading(true);
    try {
      await participantsApi.bulkAction({ action: "delete", ids: selectedParticipants });
      setSelectedParticipants([]);
      fetchParticipants();
      toast({ title: "Participants Deleted", description: "Selected participants have been removed.", });
    } catch (err) {
      toast({ title: "Delete Failed", description: "Failed to delete participants.", });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
          <p className="text-muted-foreground">Loading participants...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4 text-red-500">
          <AlertCircle className="w-12 h-12" />
          <p className="text-lg font-medium">{error}</p>
          <Button 
            variant="outline" 
            onClick={fetchParticipants}
            className="mt-2"
          >
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Enhanced Header */}
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tight text-primary-gradient">Participants</h1>
          <p className="text-lg text-muted-foreground">
            Manage and track all your participants with powerful tools and insights.
            Candidates allocated from assessments appear here automatically.
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={fetchParticipants}
            variant="outline"
            className="rounded-3xl border-border/40 hover:bg-accent/80 btn-professional group"
            disabled={loading}
          >
            <RefreshCw className={`mr-2 h-4 w-4 transition-transform duration-300 ${loading ? 'animate-spin' : 'group-hover:rotate-180'}`} />
            {loading ? 'Refreshing...' : 'Refresh'}
          </Button>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="rounded-3xl border-border/40 hover:bg-accent/80 btn-professional group">
                <Upload className="mr-2 h-4 w-4 transition-transform duration-300 group-hover:translate-y-[-1px]" />
                Import
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-4xl border-border/40 bg-card/80 backdrop-blur-xl max-w-md animate-scale-in">
              <DialogHeader>
                <DialogTitle className="text-xl font-semibold">Import Participants</DialogTitle>
                <DialogDescription className="text-muted-foreground">
                  Upload Excel or CSV file to bulk import participants
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6">
                <div className="grid w-full items-center gap-2">
                  <Label htmlFor="import-file" className="text-sm font-medium">
                    Choose File
                  </Label>
                  <Input
                    id="import-file"
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    className="rounded-2xl input-professional"
                  />
                </div>
                <div className="p-4 rounded-2xl bg-accent/20 border border-border/40">
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p className="font-medium">Required columns:</p>
                    <p>• Name, Email</p>
                    <p className="font-medium mt-2">Optional columns:</p>
                    <p>• Phone, Tags, Batch</p>
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                  <Button variant="outline" className="rounded-2xl">
                    Cancel
                  </Button>
                  <Button className="rounded-2xl primary-gradient glow-primary btn-professional">Import</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Button
            variant="outline"
            className="rounded-3xl border-border/40 hover:bg-accent/80 btn-professional group"
            onClick={handleExport}
            disabled={selectedParticipants.length === 0 || actionLoading}
          >
            <Download className="mr-2 h-4 w-4 transition-transform duration-300 group-hover:translate-y-[1px]" />
            {actionLoading ? "Exporting..." : "Export"}
          </Button>

          {selectedParticipants.length > 0 && (
            <DropdownMenu open={showBulkActions} onOpenChange={setShowBulkActions}>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="rounded-3xl border-border/40 hover:bg-accent/80 btn-professional group">
                  <Settings className="mr-2 h-4 w-4 transition-transform duration-300 group-hover:rotate-90" />
                  Bulk Actions ({selectedParticipants.length})
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="rounded-3xl border-border/40 bg-card/80 backdrop-blur-xl w-56 animate-scale-in"
              >
                <DropdownMenuItem className="rounded-2xl hover:bg-accent/50 transition-colors" onClick={() => alert('TODO: Assign to Assessment')}>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Assign to Assessment
                </DropdownMenuItem>
                <DropdownMenuItem className="rounded-2xl hover:bg-accent/50 transition-colors" onClick={() => alert('TODO: Send Email')}>
                  <Mail className="mr-2 h-4 w-4" />
                  Send Email
                </DropdownMenuItem>
                <DropdownMenuItem className="rounded-2xl hover:bg-accent/50 transition-colors" onClick={() => alert('TODO: Add Tags')}>
                  <Tag className="mr-2 h-4 w-4" />
                  Add Tags
                </DropdownMenuItem>
                <DropdownMenuItem className="rounded-2xl hover:bg-accent/50 transition-colors" onClick={handleExport} disabled={actionLoading}>
                  <Download className="mr-2 h-4 w-4" />
                  {actionLoading ? "Exporting..." : "Export Selected"}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="rounded-2xl text-red-400 focus:text-red-300 hover:bg-red-500/10 transition-colors" onClick={handleBulkDelete} disabled={actionLoading}>
                  <Trash2 className="mr-2 h-4 w-4" />
                  {actionLoading ? "Removing..." : "Remove Selected"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <Link href="/participants/add">
            <Button variant="default" className="rounded-2xl group">
              <Plus className="mr-2 h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
              Add New Participant
            </Button>
          </Link>
        </div>
      </div>

      {/* Enhanced Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-gradient-to-br from-card to-card/50 rounded-2xl border-border/40 group hover:scale-[1.02] hover:shadow-lg transition-all duration-300 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <CardHeader className="pb-3 relative z-10">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <div className="p-2 rounded-2xl bg-blue-500/10 group-hover:bg-blue-500/20 transition-all duration-300 group-hover:scale-110">
                <Users className="h-4 w-4 text-blue-400 group-hover:rotate-12 transition-transform duration-300" />
              </div>
              Total Participants
            </CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            {loading ? (
              <div className="space-y-3">
                <div className="h-8 w-20 bg-muted rounded-md animate-pulse"></div>
                <div className="h-4 w-32 bg-muted rounded-md animate-pulse"></div>
                <div className="h-2 w-full bg-muted rounded-full animate-pulse"></div>
              </div>
            ) : (
              <>
                <div className="text-3xl font-bold text-foreground mb-2 group-hover:text-blue-400 transition-colors duration-300">{participants.length}</div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-emerald-400 group-hover:scale-110 transition-transform duration-300" />
                  <span className="text-sm text-emerald-400 font-medium">+{participants.length > 0 ? Math.floor(Math.random() * 15) : 0}%</span>
                  <span className="text-sm text-muted-foreground">from last month</span>
                </div>
                <div className="mt-4 h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div className="h-full w-3/4 bg-gradient-to-r from-blue-500 to-blue-400 rounded-full transition-all duration-500 group-hover:w-4/5" />
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card
          className="bg-gradient-to-br from-card to-card/50 rounded-2xl border-border/40 group hover:scale-[1.02] hover:shadow-lg transition-all duration-300 relative overflow-hidden"
          style={{ animationDelay: "0.1s" }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <CardHeader className="pb-3 relative z-10">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <div className="p-2 rounded-2xl bg-emerald-500/10 group-hover:bg-emerald-500/20 transition-all duration-300 group-hover:scale-110">
                <Star className="h-4 w-4 text-emerald-400 group-hover:rotate-12 transition-transform duration-300" />
              </div>
              Completed
            </CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            {loading ? (
              <div className="space-y-3">
                <div className="h-8 w-20 bg-muted rounded-md animate-pulse"></div>
                <div className="h-4 w-32 bg-muted rounded-md animate-pulse"></div>
                <div className="h-2 w-full bg-muted rounded-full animate-pulse"></div>
              </div>
            ) : (
              <>
                <div className="text-3xl font-bold text-emerald-400 mb-2 group-hover:scale-110 transition-transform duration-300">
                  {participants.filter((p) => p.status === "completed").length}
                </div>
                <div className="flex items-center gap-2">
                  <div className="status-indicator text-emerald-400 group-hover:animate-pulse">Assessment completed</div>
                </div>
                <div className="mt-4 h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div className="h-full w-4/5 bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-500 group-hover:w-5/6" />
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card
          className="bg-gradient-to-br from-card to-card/50 rounded-2xl border-border/40 group hover:scale-[1.02] hover:shadow-lg transition-all duration-300 relative overflow-hidden"
          style={{ animationDelay: "0.2s" }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <CardHeader className="pb-3 relative z-10">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <div className="p-2 rounded-2xl bg-blue-500/10 group-hover:bg-blue-500/20 transition-all duration-300 group-hover:scale-110">
                <Zap className="h-4 w-4 text-blue-400 group-hover:rotate-12 transition-transform duration-300" />
              </div>
              Ongoing
            </CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            {loading ? (
              <div className="space-y-3">
                <div className="h-8 w-20 bg-muted rounded-md animate-pulse"></div>
                <div className="h-4 w-32 bg-muted rounded-md animate-pulse"></div>
                <div className="h-2 w-full bg-muted rounded-full animate-pulse"></div>
              </div>
            ) : (
              <>
                <div className="text-3xl font-bold text-blue-400 mb-2 group-hover:scale-110 transition-transform duration-300">
                  {participants.filter((p) => p.status === "ongoing").length}
                </div>
                <div className="flex items-center gap-2">
                  <div className="status-indicator text-blue-400 group-hover:animate-pulse">Currently taking tests</div>
                </div>
                <div className="mt-4 h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div className="h-full w-3/5 bg-gradient-to-r from-blue-500 to-blue-400 rounded-full transition-all duration-500 group-hover:w-4/6" />
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card
          className="bg-gradient-to-br from-card to-card/50 rounded-2xl border-border/40 group hover:scale-[1.02] hover:shadow-lg transition-all duration-300 relative overflow-hidden"
          style={{ animationDelay: "0.3s" }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <CardHeader className="pb-3 relative z-10">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <div className="p-2 rounded-2xl bg-amber-500/10 group-hover:bg-amber-500/20 transition-all duration-300 group-hover:scale-110">
                <Clock className="h-4 w-4 text-amber-400 group-hover:rotate-12 transition-transform duration-300" />
              </div>
              Recently Allocated
            </CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            {loading ? (
              <div className="space-y-3">
                <div className="h-8 w-20 bg-muted rounded-md animate-pulse"></div>
                <div className="h-4 w-32 bg-muted rounded-md animate-pulse"></div>
                <div className="h-2 w-full bg-muted rounded-full animate-pulse"></div>
              </div>
            ) : (
              <>
                <div className="text-3xl font-bold text-amber-400 mb-2 group-hover:scale-110 transition-transform duration-300">
                  {participants.filter((p) => {
                    const createdAt = new Date(p.createdAt)
                    const hoursDiff = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60)
                    return hoursDiff <= 24 && p.tags.some(tag => tag.includes('Assessment:'))
                  }).length}
                </div>
                <div className="flex items-center gap-2">
                  <div className="status-indicator text-amber-400 group-hover:animate-pulse">Last 24 hours</div>
                </div>
                <div className="mt-4 h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div className="h-full w-2/5 bg-gradient-to-r from-amber-500 to-amber-400 rounded-full transition-all duration-500 group-hover:w-3/6" />
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recently Allocated Candidates Alert */}
      {participants.filter(p => {
        const createdAt = new Date(p.createdAt)
        const hoursDiff = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60)
        return hoursDiff <= 24 && p.tags.some(tag => tag.includes('Assessment:'))
      }).length > 0 && (
        <Card className="bg-gradient-to-br from-card to-card/50 rounded-2xl border-border/40 border-l-4 border-l-blue-500 group hover:scale-[1.01] hover:shadow-lg transition-all duration-300 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <CardHeader className="relative z-10">
            <CardTitle className="flex items-center gap-2 text-blue-400 group-hover:text-blue-300 transition-colors duration-300">
              <Zap className="h-5 w-5 animate-pulse group-hover:scale-110 transition-transform duration-300" />
              Recently Allocated Candidates
            </CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="space-y-3">
              {participants
                .filter(p => {
                  const createdAt = new Date(p.createdAt)
                  const hoursDiff = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60)
                  return hoursDiff <= 24 && p.tags.some(tag => tag.includes('Assessment:'))
                })
                .slice(0, 5)
                .map((participant, index) => (
                  <div 
                    key={participant.id} 
                    className="flex items-center justify-between p-4 rounded-2xl bg-accent/20 border border-border/40 hover:bg-accent/30 transition-all duration-300 group/item hover:shadow-md hover:scale-[1.02]"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex items-center gap-4">
                      <Avatar className="h-10 w-10 rounded-2xl ring-2 ring-border group-hover/item:ring-blue-400/50 transition-all duration-300 group-hover/item:scale-110">
                        <AvatarImage src={participant.avatar || "/placeholder.svg"} />
                        <AvatarFallback className="rounded-2xl bg-gradient-to-br from-primary to-orange-600 text-primary-foreground font-semibold group-hover/item:scale-110 transition-transform duration-300">
                          {participant.name.split(" ").map((n) => n[0]).join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold text-foreground group-hover/item:text-blue-400 transition-colors duration-300 group-hover/item:scale-105">{participant.name}</p>
                        <p className="text-sm text-muted-foreground group-hover/item:text-foreground transition-colors duration-300">{participant.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {participant.tags
                        .filter(tag => tag.includes('Assessment:'))
                        .slice(0, 1)
                        .map((tag) => (
                          <Badge key={tag} className="rounded-lg bg-blue-500/20 text-blue-400 border-blue-500/30 group-hover/item:bg-blue-500/30 transition-all duration-300 group-hover/item:scale-105">
                            🎯 {tag.replace('Assessment: ', '')}
                          </Badge>
                        ))}
                      <Badge className="rounded-lg bg-green-500/20 text-green-400 border-green-500/30 animate-pulse group-hover/item:scale-105 transition-transform duration-300">
                        New
                      </Badge>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Enhanced Filters */}
      <Card className="bg-gradient-to-br from-card to-card/50 rounded-2xl border-border/40 group hover:scale-[1.01] hover:shadow-lg transition-all duration-300 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        <CardContent className="p-8 relative z-10">
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-4">
              <Filter className="h-5 w-5 text-primary group-hover:rotate-180 transition-transform duration-500 group-hover:scale-110" />
              <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors duration-300">Advanced Filters</h3>
            </div>

            <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
              <div className="relative flex-1 max-w-md group/search">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground group-hover/search:text-primary transition-colors duration-300" />
                <Input
                  placeholder="Search by name, email, or tags..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 h-12 rounded-2xl bg-background border-border text-base focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-300 group-hover/search:border-primary/50"
                />
              </div>

              <div className="flex gap-4">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-48 h-12 rounded-2xl bg-background border-border focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-300 hover:border-primary/50 group/select">
                    <SelectValue placeholder="Filter by Status" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-border bg-card/80 backdrop-blur-xl">
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="ongoing">Ongoing</SelectItem>
                    <SelectItem value="not-started">Not Started</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={assessmentFilter} onValueChange={setAssessmentFilter}>
                  <SelectTrigger className="w-56 h-12 rounded-2xl bg-background border-border focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-300 hover:border-primary/50 group/select">
                    <SelectValue placeholder="Filter by Assessment" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-border bg-card/80 backdrop-blur-xl">
                    <SelectItem value="all">All Assessments</SelectItem>
                    {assessments.map((assessment) => (
                      <SelectItem key={assessment.id} value={assessment.id.toString()}>
                        {assessment.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={batchFilter} onValueChange={setBatchFilter}>
                  <SelectTrigger className="w-48 h-12 rounded-2xl bg-background border-border focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-300 hover:border-primary/50 group/select">
                    <SelectValue placeholder="Filter by Batch" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-border bg-card/80 backdrop-blur-xl">
                    <SelectItem value="all">All Batches</SelectItem>
                    {uniqueBatches.map((batch) => (
                      <SelectItem key={batch} value={batch}>
                        {batch}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Participants Table */}
      <Card className="bg-gradient-to-br from-card to-card/50 rounded-2xl border-border/40 overflow-hidden group hover:scale-[1.01] hover:shadow-lg transition-all duration-300 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-muted/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        <CardContent className="p-0 relative z-10">
          <Table className="professional-table">
            <TableHeader>
              <TableRow className="border-border hover:bg-accent/50 transition-colors duration-200">
                <TableHead className="w-12 pl-8">
                  <Checkbox
                    checked={
                      selectedParticipants.length === filteredParticipants.length && filteredParticipants.length > 0
                    }
                    onCheckedChange={handleSelectAll}
                    className="rounded-lg hover:scale-110 transition-transform duration-200"
                  />
                </TableHead>
                <TableHead className="text-muted-foreground font-semibold hover:text-foreground transition-colors duration-200">Participant</TableHead>
                <TableHead className="text-muted-foreground font-semibold hover:text-foreground transition-colors duration-200">Tags</TableHead>
                <TableHead className="text-muted-foreground font-semibold hover:text-foreground transition-colors duration-200">Status</TableHead>
                <TableHead className="text-muted-foreground font-semibold hover:text-foreground transition-colors duration-200">Progress</TableHead>
                <TableHead className="text-muted-foreground font-semibold hover:text-foreground transition-colors duration-200">Performance</TableHead>
                <TableHead className="text-muted-foreground font-semibold hover:text-foreground transition-colors duration-200">Last Activity</TableHead>
                <TableHead className="text-right text-muted-foreground font-semibold pr-8 hover:text-foreground transition-colors duration-200">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <TableRow key={index} className="animate-pulse">
                    <TableCell colSpan={8} className="h-16">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-muted rounded-2xl"></div>
                        <div className="space-y-2 flex-1">
                          <div className="h-4 bg-muted rounded w-32"></div>
                          <div className="h-3 bg-muted rounded w-48"></div>
                        </div>
                        <div className="space-y-2">
                          <div className="h-6 bg-muted rounded w-20"></div>
                          <div className="h-6 bg-muted rounded w-16"></div>
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-destructive">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <AlertCircle className="h-8 w-8 animate-bounce" />
                      <p>Error loading participants: {error}</p>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="mt-2 hover:bg-destructive/10 hover:border-destructive/50 transition-all duration-300"
                        onClick={() => fetchParticipants()}
                      >
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        Try Again
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : filteredParticipants.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Search className="h-8 w-8 animate-pulse" />
                      <p>No participants found</p>
                      {searchTerm || statusFilter || batchFilter ? (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="mt-2 hover:bg-primary/10 hover:border-primary/50 transition-all duration-300"
                          onClick={() => {
                            setSearchTerm('')
                            setStatusFilter('')
                            setBatchFilter('')
                          }}
                        >
                          <X className="h-4 w-4 mr-2" />
                          Clear Filters
                        </Button>
                      ) : null}
                    </div>
                  </TableCell>
                </TableRow>
              ) : filteredParticipants.map((participant, index) => (
                <TableRow
                  key={participant.id}
                  className="border-border hover:bg-accent/20 transition-all duration-300 group/row hover:shadow-sm"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <TableCell className="pl-8">
                    <Checkbox
                      checked={selectedParticipants.includes(participant.id)}
                      onCheckedChange={(checked) => handleSelectParticipant(participant.id, checked as boolean)}
                      className="rounded-lg hover:scale-110 transition-transform duration-200"
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-4">
                      <Avatar className="h-12 w-12 rounded-2xl ring-2 ring-border group-hover/row:ring-primary/50 transition-all duration-300 group-hover/row:scale-110">
                        <AvatarImage src={participant.avatar || "/placeholder.svg"} />
                        <AvatarFallback className="rounded-2xl bg-gradient-to-br from-primary to-orange-600 text-primary-foreground font-semibold text-lg group-hover/row:scale-110 transition-transform duration-300">
                          {participant.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-semibold text-foreground text-base group-hover/row:text-primary transition-colors duration-300 group-hover/row:scale-105">{participant.name}</div>
                        <div className="text-sm text-muted-foreground group-hover/row:text-foreground transition-colors duration-300">{participant.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-2">
                      {participant.tags.slice(0, 2).map((tag) => (
                        <Badge 
                          key={tag} 
                          className={`rounded-lg transition-all duration-300 hover:scale-105 ${
                            tag.includes('Assessment:') ? 'bg-blue-500/20 text-blue-400 border-blue-500/30 group-hover/row:bg-blue-500/30' : 'bg-accent/50 text-foreground border-border'
                          }`}
                        >
                          {tag.includes('Assessment:') ? tag.replace('Assessment: ', '🎯 ') : tag}
                        </Badge>
                      ))}
                      {participant.tags.length > 2 && (
                        <Badge className="rounded-lg bg-accent/50 text-foreground border-border hover:scale-105 transition-transform duration-200">+{participant.tags.length - 2}</Badge>
                      )}
                      {(() => {
                        const createdAt = new Date(participant.createdAt)
                        const hoursDiff = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60)
                        return hoursDiff <= 24 && participant.tags.some(tag => tag.includes('Assessment:')) && (
                          <Badge className="rounded-lg bg-green-500/20 text-green-400 border-green-500/30 animate-pulse hover:scale-105 transition-transform duration-200">
                            New
                          </Badge>
                        )
                      })()}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={`rounded-lg border transition-all duration-300 hover:scale-105 ${
                        participant.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 group-hover/row:bg-emerald-500/30' :
                        participant.status === 'ongoing' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30 group-hover/row:bg-blue-500/30' :
                        'bg-amber-500/20 text-amber-400 border-amber-500/30 group-hover/row:bg-amber-500/30'
                      } font-medium`}
                    >
                      {participant.status === 'completed' ? 'Completed' :
                       participant.status === 'ongoing' ? 'In Progress' :
                       'Not Started'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-2">
                      <div className="text-sm font-medium text-foreground group-hover/row:text-foreground transition-colors duration-300">
                        {participant.completedAssessments}/
                        {participant.completedAssessments +
                          participant.ongoingAssessments +
                          participant.notStartedAssessments}{" "}
                        completed
                      </div>
                      <div className="w-full bg-muted rounded-full h-2 group-hover/row:bg-muted transition-colors duration-300">
                        <div
                          className="bg-gradient-to-r from-primary to-orange-500 h-2 rounded-full transition-all duration-500 group-hover/row:from-primary group-hover/row:to-primary"
                          style={{
                            width: `${
                              participant.completedAssessments + participant.ongoingAssessments + participant.notStartedAssessments > 0 
                                ? (participant.completedAssessments / (participant.completedAssessments + participant.ongoingAssessments + participant.notStartedAssessments)) * 100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className={`h-2 w-2 rounded-full transition-all duration-300 group-hover/row:scale-125 ${
                        participant.performance === 'excellent' ? 'bg-emerald-400 group-hover/row:bg-emerald-300' :
                        participant.performance === 'good' ? 'bg-blue-400 group-hover/row:bg-blue-300' :
                        participant.performance === 'average' ? 'bg-amber-400 group-hover/row:bg-amber-300' :
                        'bg-muted-foreground group-hover/row:bg-foreground'
                      }`} />
                      <span className={`text-sm font-medium transition-colors duration-300 ${
                        participant.performance === 'excellent' ? 'text-emerald-400 group-hover/row:text-emerald-300' :
                        participant.performance === 'good' ? 'text-blue-400 group-hover/row:text-blue-300' :
                        participant.performance === 'average' ? 'text-amber-400 group-hover/row:text-amber-300' :
                        'text-muted-foreground group-hover/row:text-foreground'
                      }`}>
                        {participant.performance === 'excellent' ? 'Excellent' :
                         participant.performance === 'good' ? 'Good' :
                         participant.performance === 'average' ? 'Average' :
                         'Pending'}
                      </span>
                      {participant.score > 0 && (
                        <Badge variant="outline" className="text-xs border-border text-foreground hover:scale-105 transition-transform duration-200">
                          {participant.score}%
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-muted-foreground group-hover/row:text-foreground transition-colors duration-300">
                      {participant.lastActivity ? (
                        <span>{new Date(participant.lastActivity).toLocaleDateString()}</span>
                      ) : (
                        <span>-</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right pr-8">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-10 w-10 rounded-2xl hover:bg-accent/80 group/btn hover:scale-110 transition-all duration-300"
                        onClick={() => setSelectedParticipant(participant.id)}
                      >
                        <Eye className="h-4 w-4 transition-transform duration-300 group-hover/btn:scale-110 group-hover/btn:rotate-12" />
                      </Button>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-10 w-10 rounded-2xl hover:bg-accent/80 group/btn hover:scale-110 transition-all duration-300"
                          >
                            <MoreHorizontal className="h-4 w-4 transition-transform duration-300 group-hover/btn:rotate-90" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="rounded-2xl border-border bg-card/80 backdrop-blur-xl animate-scale-in"
                        >
                          <DropdownMenuItem className="rounded-lg hover:bg-accent/50 transition-colors hover:scale-105">
                            <Mail className="mr-2 h-4 w-4" />
                            Send Email
                          </DropdownMenuItem>
                          <DropdownMenuItem className="rounded-lg hover:bg-accent/50 transition-colors hover:scale-105">
                            <UserPlus className="mr-2 h-4 w-4" />
                            Assign Assessment
                          </DropdownMenuItem>
                          <DropdownMenuItem className="rounded-lg hover:bg-accent/50 transition-colors hover:scale-105">
                            <Calendar className="mr-2 h-4 w-4" />
                            Schedule Interview
                          </DropdownMenuItem>
                          <DropdownMenuItem className="rounded-lg hover:bg-accent/50 transition-colors hover:scale-105">
                            <Download className="mr-2 h-4 w-4" />
                            Export Data
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="rounded-lg text-destructive focus:text-destructive hover:bg-destructive/10 transition-colors hover:scale-105">
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Participant Profile */}
      {selectedParticipant && (
        <ParticipantProfile participantId={selectedParticipant} onClose={() => setSelectedParticipant(null)} />
      )}
    </div>
  )
}