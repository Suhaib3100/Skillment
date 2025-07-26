"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { 
  ArrowLeft,
  Key, 
  Copy, 
  Mail, 
  RefreshCw,
  CheckCircle,
  XCircle,
  Target,
  Users,
  Send,
  Activity,
  TrendingUp,
  Zap,
  Shield
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { assessmentsApi } from "@/lib/api/api"
import { getAuthToken } from "@/lib/auth"

interface CandidateCredential {
  candidateId: string
  name: string
  email: string
  status: string
  allottedAt: string
  credentialExists: boolean
  credentialSent: boolean
  lastSentAt: string | null
  candidateLoginId: string | null // This is the CAND123456 format
}

interface Assessment {
  id: string
  title: string
  type: string
  duration: number
  totalMarks: number
}

export default function CredentialsPage() {
  const [candidateCredentials, setCandidateCredentials] = useState<CandidateCredential[]>([])
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [selectedAssessment, setSelectedAssessment] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const [credentialsLoading, setCredentialsLoading] = useState(false)
  const [resendingCredentials, setResendingCredentials] = useState<string | null>(null)
  const [bulkSending, setBulkSending] = useState(false)
  const [fixingIds, setFixingIds] = useState(false)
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
    if (selectedAssessment && Array.isArray(assessments) && assessments.length > 0) {
      loadCandidateCredentials()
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

  const loadCandidateCredentials = async () => {
    if (!selectedAssessment) return
    
    setCredentialsLoading(true)
    try {
      const token = getAuthToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      // Use the existing candidates API to get candidates for this assessment
      const { candidatesApi } = await import("@/lib/api")
      const candidates = await candidatesApi.getByAssessment(selectedAssessment)
      
      // Transform the candidates data to match the credentials interface
      const credentialsData = candidates.map((candidate: any) => ({
        candidateId: candidate.id,
        name: candidate.name,
        email: candidate.email,
        status: candidate.status || 'invited',
        allottedAt: candidate.allottedAt || candidate.createdAt,
        credentialExists: candidate.hasCredentials || false,
        credentialSent: candidate.hasCredentials || false,
        lastSentAt: candidate.updatedAt,
        candidateLoginId: candidate.loginId || null
      }))
      
      setCandidateCredentials(credentialsData)
    } catch (error: any) {
      console.error('Error loading credentials:', error)
      setCandidateCredentials([])
      toast({
        title: "Error Loading Credentials",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setCredentialsLoading(false)
    }
  }

  const resendCredentials = async (candidateId: string) => {
    setResendingCredentials(candidateId)
    try {
      const token = getAuthToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      // Use the existing candidates API to send email
      const { candidatesApi } = await import("@/lib/api")
      await candidatesApi.sendEmail(candidateId)
      
      toast({
        title: "Credentials Sent Successfully",
        description: `New credentials have been sent to the candidate`,
      })
      
      // Reload credentials to update the status
      loadCandidateCredentials()
    } catch (error: any) {
      console.error('Error sending credentials:', error)
      toast({
        title: "Error Sending Credentials",
        description: error.message || "Failed to send credentials. Please try again.",
        variant: "destructive",
      })
    } finally {
      setResendingCredentials(null)
    }
  }

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast({
        title: "Copied!",
        description: `${label} copied to clipboard`,
      })
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Failed to copy to clipboard",
        variant: "destructive",
      })
    }
  }

  const sendAllCredentials = async () => {
    const pendingCredentials = candidateCredentials.filter(c => !c.credentialSent)
    if (pendingCredentials.length === 0) {
      toast({
        title: "No Pending Credentials",
        description: "All credentials have already been sent",
      })
      return
    }

    setBulkSending(true)
    try {
      const { candidatesApi } = await import("@/lib/api")
      let successCount = 0
      let errorCount = 0

      for (const credential of pendingCredentials) {
        try {
          await candidatesApi.sendEmail(credential.candidateId)
          successCount++
        } catch (error) {
          errorCount++
          console.error(`Failed to send to ${credential.email}:`, error)
        }
      }

      toast({
        title: "Bulk Send Complete",
        description: `${successCount} credentials sent successfully${errorCount > 0 ? `, ${errorCount} failed` : ''}`,
      })

      // Reload credentials to update the status
      loadCandidateCredentials()
    } catch (error: any) {
      toast({
        title: "Bulk Send Failed",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setBulkSending(false)
    }
  }

  const fixCredentialIds = async () => {
    setFixingIds(true)
    try {
      const { candidatesApi } = await import("@/lib/api")
      const result = await candidatesApi.fixCredentialIds()
      
      toast({
        title: "Credential IDs Fixed",
        description: `Fixed ${result.fixedCount} credential IDs to CAND format`,
      })
      // Reload credentials to see the fixed IDs
      loadCandidateCredentials()
    } catch (error: any) {
      toast({
        title: "Fix Failed",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setFixingIds(false)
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <div className="relative">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary/20 border-t-primary mx-auto"></div>
            <div className="absolute inset-0 animate-ping rounded-full h-12 w-12 border-2 border-primary/30"></div>
          </div>
          <div className="space-y-2">
            <p className="text-muted-foreground font-medium">Loading credentials...</p>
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
  const sentCredentials = Array.isArray(candidateCredentials) ? candidateCredentials.filter(c => c.credentialSent).length : 0
  const totalCredentials = Array.isArray(candidateCredentials) ? candidateCredentials.length : 0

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
              Credentials Management
            </h1>
            <p className="text-muted-foreground flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Manage candidate login credentials and access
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
                onClick={loadCandidateCredentials} 
                variant="outline" 
                className="rounded-xl hover:bg-primary/10 hover:text-primary hover:border-primary/50 transition-all duration-300 group"
              >
                <RefreshCw className="mr-2 h-4 w-4 group-hover:rotate-180 transition-transform duration-500" />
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
                  <Key className="h-4 w-4 group-hover:scale-110 transition-transform duration-300" />
                  Total Credentials
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors duration-300">
                  {totalCredentials}
                </div>
                <div className="text-xs text-muted-foreground mt-1">Active credentials</div>
              </CardContent>
            </Card>

            <Card className="card-gradient rounded-3xl border-border/40 group hover:scale-[1.02] transition-all duration-500 hover:border-emerald-500/30">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 group-hover:text-emerald-400 transition-colors duration-300">
                  <Send className="h-4 w-4 group-hover:scale-110 transition-transform duration-300" />
                  Sent
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-emerald-400 group-hover:scale-110 transition-transform duration-300">
                  {sentCredentials}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {totalCredentials > 0 ? `${Math.round((sentCredentials / totalCredentials) * 100)}% sent` : 'No credentials'}
                </div>
              </CardContent>
            </Card>

            <Card className="card-gradient rounded-3xl border-border/40 group hover:scale-[1.02] transition-all duration-500 hover:border-amber-500/30">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 group-hover:text-amber-400 transition-colors duration-300">
                  <XCircle className="h-4 w-4 group-hover:scale-110 transition-transform duration-300" />
                  Pending
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-amber-400 group-hover:scale-110 transition-transform duration-300">
                  {totalCredentials - sentCredentials}
                </div>
                <div className="text-xs text-muted-foreground mt-1">Awaiting delivery</div>
              </CardContent>
            </Card>

            <Card className="card-gradient rounded-3xl border-border/40 group hover:scale-[1.02] transition-all duration-500 hover:border-blue-500/30">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 group-hover:text-blue-400 transition-colors duration-300">
                  <TrendingUp className="h-4 w-4 group-hover:scale-110 transition-transform duration-300" />
                  Success Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground group-hover:text-blue-400 transition-colors duration-300">
                  {totalCredentials > 0 ? `${Math.round((sentCredentials / totalCredentials) * 100)}%` : "0%"}
                </div>
                <div className="text-xs text-muted-foreground mt-1">Delivery success</div>
              </CardContent>
            </Card>
          </div>

          {/* Credentials Table */}
          <Card className="card-gradient rounded-3xl border-border/40 group hover:scale-[1.005] transition-all duration-500">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 group-hover:text-primary transition-colors duration-300">
                  <Key className="h-5 w-5 group-hover:scale-110 transition-transform duration-300" />
                  Candidate Credentials ({candidateCredentials.length})
                </CardTitle>
                <div className="flex items-center gap-3">
                  {candidateCredentials.filter(c => !c.credentialSent).length > 0 && (
                    <Button 
                      onClick={sendAllCredentials} 
                      disabled={bulkSending}
                      className="rounded-xl primary-gradient hover:scale-105 transition-all duration-300 group"
                    >
                      {bulkSending ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2" />
                          Sending All...
                        </>
                      ) : (
                        <>
                          <Send className="mr-2 h-4 w-4 group-hover:translate-y-1 transition-transform duration-300" />
                          Send All Pending ({candidateCredentials.filter(c => !c.credentialSent).length})
                        </>
                      )}
                    </Button>
                  )}
                  <Button
                    onClick={fixCredentialIds}
                    disabled={fixingIds}
                    variant="outline"
                    className="rounded-xl border-orange-200 text-orange-700 hover:bg-orange-50 hover:scale-105 transition-all duration-300 group"
                  >
                    {fixingIds ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2" />
                        Fixing...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4 group-hover:rotate-180 transition-transform duration-500" />
                        Fix IDs
                      </>
                    )}
                  </Button>
                  <Button 
                    onClick={loadCandidateCredentials} 
                    variant="outline" 
                    className="rounded-xl hover:bg-primary/10 hover:text-primary hover:border-primary/50 transition-all duration-300 group"
                  >
                    <RefreshCw className="mr-2 h-4 w-4 group-hover:rotate-180 transition-transform duration-500" />
                    Refresh
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {credentialsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="relative">
                    <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary/20 border-t-primary"></div>
                    <div className="absolute inset-0 animate-ping rounded-full h-8 w-8 border-2 border-primary/30"></div>
                  </div>
                </div>
              ) : candidateCredentials.length === 0 ? (
                <div className="text-center py-12">
                  <div className="relative mb-6">
                    <Key className="h-16 w-16 mx-auto text-muted-foreground/50" />
                    <div className="absolute inset-0 animate-ping rounded-full h-16 w-16 bg-primary/20"></div>
                  </div>
                  <p className="text-muted-foreground mb-6 text-lg">No candidate credentials found for this assessment</p>
                  <Button 
                    onClick={() => router.push(`/dashboard/assessments/candidates?assessmentId=${selectedAssessment}`)}
                    className="rounded-xl primary-gradient hover:scale-105 transition-all duration-300 group"
                  >
                    <Users className="mr-2 h-4 w-4 group-hover:scale-110 transition-transform duration-300" />
                    Allocate Candidates First
                  </Button>
                </div>
              ) : (
                <div className="rounded-xl border overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-muted/50 transition-colors duration-200">
                        <TableHead className="font-semibold">Name</TableHead>
                        <TableHead className="font-semibold">Email</TableHead>
                        <TableHead className="font-semibold">Candidate ID</TableHead>
                        <TableHead className="font-semibold">Status</TableHead>
                        <TableHead className="font-semibold">Credentials Sent</TableHead>
                        <TableHead className="font-semibold">Last Sent</TableHead>
                        <TableHead className="font-semibold">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {candidateCredentials.map((credential, index) => (
                        <TableRow 
                          key={credential.candidateId}
                          className="hover:bg-muted/30 transition-all duration-300 group cursor-pointer"
                          style={{ animationDelay: `${index * 50}ms` }}
                        >
                          <TableCell className="font-medium group-hover:text-primary transition-colors duration-300">
                            {credential.name}
                          </TableCell>
                          <TableCell className="group-hover:text-muted-foreground transition-colors duration-300">
                            {credential.email}
                          </TableCell>
                          <TableCell>
                            {credential.candidateLoginId ? (
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="font-mono group-hover:scale-105 transition-transform duration-300">
                                  {credential.candidateLoginId}
                                </Badge>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => copyToClipboard(credential.candidateLoginId!, 'Candidate ID')}
                                  className="h-6 w-6 p-0 hover:bg-primary/10 hover:text-primary hover:scale-110 transition-all duration-300"
                                >
                                  <Copy className="h-3 w-3" />
                                </Button>
                              </div>
                            ) : (
                              <span className="text-muted-foreground">Not generated</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="group-hover:scale-110 transition-transform duration-300">
                                <Badge className={`rounded-xl border ${getStatusColor(credential.status)} group-hover:scale-105 transition-transform duration-300`}>
                                  {credential.status}
                                </Badge>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            {credential.credentialSent ? (
                              <div className="flex items-center gap-2 text-green-600 group-hover:text-green-500 transition-colors duration-300">
                                <CheckCircle className="h-4 w-4 group-hover:scale-110 transition-transform duration-300" />
                                <span>Sent</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 text-red-600 group-hover:text-red-500 transition-colors duration-300">
                                <XCircle className="h-4 w-4 group-hover:scale-110 transition-transform duration-300" />
                                <span>Not Sent</span>
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="group-hover:text-primary transition-colors duration-300">
                            {credential.lastSentAt
                              ? new Date(credential.lastSentAt).toLocaleDateString()
                              : "Never"}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => resendCredentials(credential.candidateId)}
                                disabled={resendingCredentials === credential.candidateId}
                                className="rounded-xl hover:bg-primary/10 hover:text-primary hover:border-primary/50 hover:scale-110 transition-all duration-300"
                              >
                                {resendingCredentials === credential.candidateId ? (
                                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-primary mr-2" />
                                ) : (
                                  <Mail className="mr-2 h-3 w-3" />
                                )}
                                {credential.credentialSent ? 'Resend' : 'Send'}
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
    </div>
  )
}