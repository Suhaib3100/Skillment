"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { 
  ArrowLeft,
  Users, 
  Eye, 
  Mail, 
  Download,
  Plus,
  Target,
  Clock,
  BarChart3,
  CheckCircle,
  XCircle,
  AlertTriangle,
  User,
  Calendar,
  Timer,
  Award,
  Send,
  TrendingUp,
  Activity,
  Zap
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { CandidateAllocation } from "@/components/assessments/candidate-allocation"
import { assessmentsApi } from "@/lib/api/api"

interface Candidate {
  id: string
  name: string
  email: string
  status: string
  score?: number
  timeSpent?: number
  startedAt?: string
  submittedAt?: string
  assessmentId: string
  loginId?: string
  hasCredentials?: boolean
  assessment?: {
    title: string
    type: string
    duration: number
  }
}

interface Assessment {
  id: string
  title: string
  type: string
  duration: number
  totalMarks: number
}

export default function CandidatesPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [selectedAssessment, setSelectedAssessment] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [isResending, setIsResending] = useState<string | null>(null)
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()

  useEffect(() => {
    loadAssessments()
    const assessmentId = searchParams.get('assessmentId')
    if (assessmentId) {
      setSelectedAssessment(assessmentId)
    }
  }, [searchParams])

  useEffect(() => {
    if (Array.isArray(assessments) && assessments.length > 0 && selectedAssessment) {
      loadCandidates()
    }
  }, [selectedAssessment, assessments])

  const loadAssessments = async () => {
    try {
      const data = await assessmentsApi.getAll()
      setAssessments(Array.isArray(data) ? data : [])
    } catch (error: any) {
      console.error('Error loading assessments:', error)
      setAssessments([])
      toast({
        title: "Error Loading Assessments",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const loadCandidates = async () => {
    if (!selectedAssessment) return
    
    try {
      const { candidatesApi } = await import("@/lib/api")
      const data = await candidatesApi.getByAssessment(selectedAssessment)
      setCandidates(Array.isArray(data) ? data : [])
    } catch (error: any) {
      console.error('Error loading candidates:', error)
      setCandidates([])
      toast({
        title: "Error Loading Candidates",
        description: error.message,
        variant: "destructive",
      })
    }
  }

  const getStatusColor = (status: string) => {
    const colors = {
      invited: "bg-blue-500/20 text-blue-400 border-blue-500/30",
      started: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
      completed: "bg-green-500/20 text-green-400 border-green-500/30",
      expired: "bg-red-500/20 text-red-400 border-red-500/30",
    }
    return colors[status as keyof typeof colors] || colors.invited
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4" />
      case 'started':
        return <Clock className="h-4 w-4" />
      case 'expired':
        return <XCircle className="h-4 w-4" />
      default:
        return <AlertTriangle className="h-4 w-4" />
    }
  }

  const downloadResults = () => {
    if (!selectedAssessment) return
    
    const assessment = Array.isArray(assessments) ? assessments.find(a => a.id === selectedAssessment) : null
    const csvContent = [
      ["Name", "Email", "Status", "Score", "Time Spent", "Started At", "Submitted At"],
      ...candidates.map(c => [
        c.name,
        c.email,
        c.status,
        c.score?.toString() || "",
        c.timeSpent ? `${Math.round(c.timeSpent / 60)}m` : "",
        c.startedAt ? new Date(c.startedAt).toLocaleString() : "",
        c.submittedAt ? new Date(c.submittedAt).toLocaleString() : "",
      ])
    ].map(row => row.join(",")).join("\n")

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${assessment?.title || 'assessment'}-candidates.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const viewCandidateDetails = (candidate: Candidate) => {
    setSelectedCandidate(candidate)
    setIsDetailsOpen(true)
  }

  const resendEmail = async (candidate: Candidate) => {
    setIsResending(candidate.id)
    try {
      const { candidatesApi } = await import("@/lib/api")
      await candidatesApi.sendEmail(candidate.id)
      toast({
        title: "Email Sent Successfully",
        description: `New credentials have been sent to ${candidate.email}`,
      })
    } catch (error: any) {
      console.error('Error resending email:', error)
      toast({
        title: "Email Failed",
        description: error.message || "Failed to send email. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsResending(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <div className="relative">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary/20 border-t-primary mx-auto"></div>
            <div className="absolute inset-0 animate-ping rounded-full h-12 w-12 border-2 border-primary/30"></div>
          </div>
          <div className="space-y-2">
            <p className="text-muted-foreground font-medium">Loading candidates...</p>
            <div className="flex justify-center space-x-1">
              <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const currentAssessment = Array.isArray(assessments) ? assessments.find(a => a.id === selectedAssessment) : null
  const completedCandidates = Array.isArray(candidates) ? candidates.filter(c => c.status === 'completed').length : 0
  const averageScore = Array.isArray(candidates) && completedCandidates > 0 ? 
    candidates
      .filter(c => c.score !== null && c.score !== undefined)
      .reduce((sum, c) => sum + (c.score || 0), 0) / completedCandidates : 0

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            onClick={() => router.back()}
            variant="ghost"
            size="icon"
            className="rounded-xl hover:bg-primary/10 hover:text-primary transition-all duration-300 group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform duration-300" />
          </Button>
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">
              Candidate Management
            </h1>
            <p className="text-muted-foreground flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Manage candidates across all assessments
            </p>
          </div>
        </div>
      </div>

      {/* Assessment Selector */}
      <Card className="card-gradient rounded-3xl border-border/40 group hover:scale-[1.01] transition-all duration-500">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 group-hover:text-primary transition-colors duration-300">
            <Target className="h-5 w-5 group-hover:scale-110 transition-transform duration-300" />
            Select Assessment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <select
              value={selectedAssessment}
              onChange={(e) => setSelectedAssessment(e.target.value)}
              className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 hover:border-primary/50 transition-colors duration-300"
            >
              <option value="">Select an assessment...</option>
              {Array.isArray(assessments) && assessments.map((assessment) => (
                <option key={assessment.id} value={assessment.id}>
                  {assessment.title} ({assessment.type.toUpperCase()})
                </option>
              ))}
            </select>
            {selectedAssessment && (
              <Button 
                onClick={loadCandidates} 
                variant="outline" 
                className="rounded-xl hover:bg-primary/10 hover:text-primary hover:border-primary/50 transition-all duration-300 group"
              >
                <BarChart3 className="mr-2 h-4 w-4 group-hover:rotate-180 transition-transform duration-500" />
                Refresh
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {selectedAssessment && currentAssessment && (
        <>
          {/* Overview Cards */}
          <div className="grid gap-6 md:grid-cols-4">
            <Card className="card-gradient rounded-3xl border-border/40 group hover:scale-[1.02] transition-all duration-500 hover:border-primary/30">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 group-hover:text-primary transition-colors duration-300">
                  <Users className="h-4 w-4 group-hover:scale-110 transition-transform duration-300" />
                  Total Candidates
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors duration-300">
                  {candidates.length}
                </div>
                <div className="text-xs text-muted-foreground mt-1">Active participants</div>
              </CardContent>
            </Card>

            <Card className="card-gradient rounded-3xl border-border/40 group hover:scale-[1.02] transition-all duration-500 hover:border-emerald-500/30">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 group-hover:text-emerald-400 transition-colors duration-300">
                  <CheckCircle className="h-4 w-4 group-hover:scale-110 transition-transform duration-300" />
                  Completed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-emerald-400 group-hover:scale-110 transition-transform duration-300">
                  {completedCandidates}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {candidates.length > 0 ? `${Math.round((completedCandidates / candidates.length) * 100)}% completion rate` : 'No candidates'}
                </div>
              </CardContent>
            </Card>

            <Card className="card-gradient rounded-3xl border-border/40 group hover:scale-[1.02] transition-all duration-500 hover:border-blue-500/30">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 group-hover:text-blue-400 transition-colors duration-300">
                  <TrendingUp className="h-4 w-4 group-hover:scale-110 transition-transform duration-300" />
                  Average Score
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground group-hover:text-blue-400 transition-colors duration-300">
                  {completedCandidates > 0 ? `${Math.round(averageScore)}%` : "N/A"}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {completedCandidates > 0 ? 'Based on completed assessments' : 'No completed assessments'}
                </div>
              </CardContent>
            </Card>

            <Card className="card-gradient rounded-3xl border-border/40 group hover:scale-[1.02] transition-all duration-500 hover:border-amber-500/30">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 group-hover:text-amber-400 transition-colors duration-300">
                  <Clock className="h-4 w-4 group-hover:scale-110 transition-transform duration-300" />
                  Duration
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground group-hover:text-amber-400 transition-colors duration-300">
                  {currentAssessment.duration}m
                </div>
                <div className="text-xs text-muted-foreground mt-1">Assessment time limit</div>
              </CardContent>
            </Card>
          </div>

          {/* Candidates Table */}
          <Card className="card-gradient rounded-3xl border-border/40 group hover:scale-[1.005] transition-all duration-500">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 group-hover:text-primary transition-colors duration-300">
                  <Users className="h-5 w-5 group-hover:scale-110 transition-transform duration-300" />
                  Candidates ({candidates.length})
                </CardTitle>
                <div className="flex items-center gap-3">
                  {candidates.length > 0 && (
                    <Button 
                      onClick={downloadResults} 
                      variant="outline" 
                      className="rounded-xl hover:bg-primary/10 hover:text-primary hover:border-primary/50 transition-all duration-300 group"
                    >
                      <Download className="mr-2 h-4 w-4 group-hover:translate-y-1 transition-transform duration-300" />
                      Export Results
                    </Button>
                  )}
                  <CandidateAllocation
                    assessmentId={selectedAssessment}
                    assessmentTitle={currentAssessment.title}
                    onSuccess={loadCandidates}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {candidates.length === 0 ? (
                <div className="text-center py-12">
                  <div className="relative mb-6">
                    <Users className="h-16 w-16 mx-auto text-muted-foreground/50" />
                    <div className="absolute inset-0 animate-ping rounded-full h-16 w-16 bg-primary/20"></div>
                  </div>
                  <p className="text-muted-foreground mb-6 text-lg">No candidates allocated to this assessment yet</p>
                  <div className="flex justify-center">
                    <CandidateAllocation
                      assessmentId={selectedAssessment}
                      assessmentTitle={currentAssessment.title}
                      onSuccess={loadCandidates}
                    />
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-muted/50 transition-colors duration-200">
                        <TableHead className="font-semibold">Name</TableHead>
                        <TableHead className="font-semibold">Email</TableHead>
                        <TableHead className="font-semibold">Status</TableHead>
                        <TableHead className="font-semibold">Score</TableHead>
                        <TableHead className="font-semibold">Time Spent</TableHead>
                        <TableHead className="font-semibold">Submitted</TableHead>
                        <TableHead className="font-semibold">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {candidates.map((candidate, index) => (
                        <TableRow 
                          key={candidate.id}
                          className="hover:bg-muted/30 transition-all duration-300 group cursor-pointer"
                          style={{ animationDelay: `${index * 50}ms` }}
                        >
                          <TableCell className="font-medium group-hover:text-primary transition-colors duration-300">
                            {candidate.name}
                          </TableCell>
                          <TableCell className="group-hover:text-muted-foreground transition-colors duration-300">
                            {candidate.email}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="group-hover:scale-110 transition-transform duration-300">
                                {getStatusIcon(candidate.status)}
                              </div>
                              <Badge className={`rounded-xl border ${getStatusColor(candidate.status)} group-hover:scale-105 transition-transform duration-300`}>
                                {candidate.status}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell className="group-hover:text-primary transition-colors duration-300">
                            {candidate.score !== null && candidate.score !== undefined
                              ? `${candidate.score}/${currentAssessment.totalMarks}`
                              : "N/A"}
                          </TableCell>
                          <TableCell className="group-hover:text-primary transition-colors duration-300">
                            {candidate.timeSpent ? `${Math.round(candidate.timeSpent / 60)}m` : "N/A"}
                          </TableCell>
                          <TableCell className="group-hover:text-primary transition-colors duration-300">
                            {candidate.submittedAt
                              ? new Date(candidate.submittedAt).toLocaleDateString()
                              : "N/A"}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                              <Button 
                                size="sm" 
                                variant="ghost" 
                                className="rounded-xl hover:bg-blue-500/10 hover:text-blue-400 transition-all duration-300 hover:scale-110"
                                onClick={() => viewCandidateDetails(candidate)}
                                title="View Details"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="ghost" 
                                className="rounded-xl hover:bg-green-500/10 hover:text-green-400 transition-all duration-300 hover:scale-110"
                                onClick={() => resendEmail(candidate)}
                                disabled={isResending === candidate.id}
                                title="Resend Credentials Email"
                              >
                                {isResending === candidate.id ? (
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current" />
                                ) : (
                                  <Send className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {/* Candidate Details Modal */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Candidate Details
            </DialogTitle>
          </DialogHeader>
          {selectedCandidate && (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 group">
                  <label className="text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors duration-300">Name</label>
                  <p className="text-lg font-semibold group-hover:text-primary transition-colors duration-300">{selectedCandidate.name}</p>
                </div>
                <div className="space-y-2 group">
                  <label className="text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors duration-300">Email</label>
                  <p className="text-lg group-hover:text-primary transition-colors duration-300">{selectedCandidate.email}</p>
                </div>
              </div>

              {/* Credentials Information */}
              <div className="bg-blue-50 dark:bg-blue-950/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800 hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-300 group">
                <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-3 flex items-center gap-2 group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors duration-300">
                  <User className="h-4 w-4 group-hover:scale-110 transition-transform duration-300" />
                  Login Credentials
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-blue-700 dark:text-blue-300">Candidate ID</label>
                    <p className="text-lg font-mono bg-white dark:bg-gray-800 px-3 py-2 rounded-lg border hover:border-blue-400 transition-colors duration-300">
                      {selectedCandidate.loginId || 'N/A'}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-blue-700 dark:text-blue-300">Password</label>
                    <p className="text-lg font-mono bg-white dark:bg-gray-800 px-3 py-2 rounded-lg border hover:border-blue-400 transition-colors duration-300">
                      {selectedCandidate.hasCredentials ? 'Generated (sent via email)' : 'Not Available'}
                    </p>
                  </div>
                </div>
                {selectedCandidate.hasCredentials && (
                  <p className="text-sm text-blue-600 dark:text-blue-400 mt-2 flex items-center gap-2">
                    <Zap className="h-4 w-4" />
                    Password is sent via email. Use "Resend Credentials" to generate a new password.
                  </p>
                )}
              </div>

              {/* Status and Assessment */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 group">
                  <label className="text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors duration-300">Status</label>
                  <div className="flex items-center gap-2">
                    <div className="group-hover:scale-110 transition-transform duration-300">
                      {getStatusIcon(selectedCandidate.status)}
                    </div>
                    <Badge className={`rounded-xl border ${getStatusColor(selectedCandidate.status)} group-hover:scale-105 transition-transform duration-300`}>
                      {selectedCandidate.status}
                    </Badge>
                  </div>
                </div>
                <div className="space-y-2 group">
                  <label className="text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors duration-300">Assessment</label>
                  <p className="text-lg group-hover:text-primary transition-colors duration-300">{currentAssessment?.title}</p>
                </div>
              </div>

              {/* Performance Metrics */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2 group">
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-1 group-hover:text-primary transition-colors duration-300">
                    <Award className="h-4 w-4 group-hover:scale-110 transition-transform duration-300" />
                    Score
                  </label>
                  <p className="text-2xl font-bold group-hover:text-primary transition-colors duration-300">
                    {selectedCandidate.score !== null && selectedCandidate.score !== undefined
                      ? `${selectedCandidate.score}/${currentAssessment?.totalMarks}`
                      : "Not Available"}
                  </p>
                  {selectedCandidate.score !== null && selectedCandidate.score !== undefined && currentAssessment?.totalMarks && (
                    <p className="text-sm text-muted-foreground">
                      {Math.round((selectedCandidate.score / currentAssessment.totalMarks) * 100)}% Score
                    </p>
                  )}
                </div>
                <div className="space-y-2 group">
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-1 group-hover:text-primary transition-colors duration-300">
                    <Timer className="h-4 w-4 group-hover:scale-110 transition-transform duration-300" />
                    Time Spent
                  </label>
                  <p className="text-2xl font-bold group-hover:text-primary transition-colors duration-300">
                    {selectedCandidate.timeSpent ? `${Math.round(selectedCandidate.timeSpent / 60)}m` : "N/A"}
                  </p>
                  {selectedCandidate.timeSpent && currentAssessment?.duration && (
                    <p className="text-sm text-muted-foreground">
                      {Math.round((selectedCandidate.timeSpent / 60 / currentAssessment.duration) * 100)}% of allotted time
                    </p>
                  )}
                </div>
                <div className="space-y-2 group">
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-1 group-hover:text-primary transition-colors duration-300">
                    <Clock className="h-4 w-4 group-hover:scale-110 transition-transform duration-300" />
                    Duration
                  </label>
                  <p className="text-2xl font-bold group-hover:text-primary transition-colors duration-300">{currentAssessment?.duration}m</p>
                  <p className="text-sm text-muted-foreground">Allotted Time</p>
                </div>
              </div>

              {/* Timestamps */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 group">
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-1 group-hover:text-primary transition-colors duration-300">
                    <Calendar className="h-4 w-4 group-hover:scale-110 transition-transform duration-300" />
                    Started At
                  </label>
                  <p className="text-lg group-hover:text-primary transition-colors duration-300">
                    {selectedCandidate.startedAt 
                      ? new Date(selectedCandidate.startedAt).toLocaleString()
                      : "Not Started"}
                  </p>
                </div>
                <div className="space-y-2 group">
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-1 group-hover:text-primary transition-colors duration-300">
                    <CheckCircle className="h-4 w-4 group-hover:scale-110 transition-transform duration-300" />
                    Submitted At
                  </label>
                  <p className="text-lg group-hover:text-primary transition-colors duration-300">
                    {selectedCandidate.submittedAt 
                      ? new Date(selectedCandidate.submittedAt).toLocaleString()
                      : "Not Submitted"}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-4 border-t">
                <Button 
                  onClick={() => resendEmail(selectedCandidate)}
                  disabled={isResending === selectedCandidate.id}
                  className="rounded-xl hover:scale-105 transition-all duration-300"
                  variant="outline"
                >
                  {isResending === selectedCandidate.id ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      Resend Credentials
                    </>
                  )}
                </Button>
                <Button 
                  onClick={() => setIsDetailsOpen(false)}
                  variant="ghost"
                  className="rounded-xl hover:bg-primary/10 hover:text-primary transition-all duration-300"
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}