"use client"

import { useState, useEffect } from "react"
import { Search, Plus, MoreHorizontal, Eye, Edit, Archive, Trash2, Play, Users, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { CreateAssessmentPage } from "./create-assessment-page"
import { assessmentsApi, type Assessment } from "@/lib/api/api"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"

const statusColors = {
  live: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  draft: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  archived: "bg-slate-500/20 text-slate-400 border-slate-500/30",
}

const typeColors = {
  mcq: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  coding: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  proctored: "bg-red-500/20 text-red-400 border-red-500/30",
  hybrid: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
}

export function AssessmentsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [selectedAssessments, setSelectedAssessments] = useState<string[]>([])
  const [showCreatePage, setShowCreatePage] = useState(false)
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()
  const router = useRouter()

  // Load assessments on component mount
  useEffect(() => {
    loadAssessments()
  }, [])

  const loadAssessments = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await assessmentsApi.getAll()
      setAssessments(response.data || (response as any))
    } catch (err: any) {
      setError(err.message)
      toast({
        title: "Error Loading Assessments",
        description: err.message,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteAssessment = async (id: string) => {
    try {
      await assessmentsApi.delete(id)
      setAssessments(assessments.filter((a) => a.id !== id))
      toast({
        title: "Assessment Deleted",
        description: "Assessment has been deleted successfully.",
      })
    } catch (err: any) {
      toast({
        title: "Error Deleting Assessment",
        description: err.message,
        variant: "destructive",
      })
    }
  }

  const handleArchiveAssessment = async (id: string) => {
    try {
      const updatedAssessment = await assessmentsApi.archive(id)
      setAssessments(assessments.map((a) => (a.id === id ? updatedAssessment : a)))
      toast({
        title: "Assessment Archived",
        description: "Assessment has been archived successfully.",
      })
    } catch (err: any) {
      toast({
        title: "Error Archiving Assessment",
        description: err.message,
        variant: "destructive",
      })
    }
  }

  const filteredAssessments = assessments.filter((assessment) => {
    const tags: string[] = Array.isArray(assessment.tags) ? assessment.tags : []
    const matchesSearch =
      assessment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tags.some((tag: string) => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesTab = activeTab === "all" || assessment.status === activeTab
    const matchesType = typeFilter === "all" || assessment.type === typeFilter
    return matchesSearch && matchesTab && matchesType
  })

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedAssessments(filteredAssessments.map((a: Assessment) => a.id))
    } else {
      setSelectedAssessments([])
    }
  }

  const handleSelectAssessment = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedAssessments([...selectedAssessments, id])
    } else {
      setSelectedAssessments(selectedAssessments.filter((aid: string) => aid !== id))
    }
  }

  const handleBulkArchive = async () => {
    try {
      await Promise.all(selectedAssessments.map((id) => assessmentsApi.archive(id)))
      await loadAssessments()
      setSelectedAssessments([])
      toast({
        title: "Assessments Archived",
        description: `${selectedAssessments.length} assessments have been archived.`,
      })
    } catch (err: any) {
      toast({
        title: "Error Archiving Assessments",
        description: err.message,
        variant: "destructive",
      })
    }
  }

  const handleBulkDelete = async () => {
    try {
      await Promise.all(selectedAssessments.map((id) => assessmentsApi.delete(id)))
      await loadAssessments()
      setSelectedAssessments([])
      toast({
        title: "Assessments Deleted",
        description: `${selectedAssessments.length} assessments have been deleted.`,
      })
    } catch (err: any) {
      toast({
        title: "Error Deleting Assessments",
        description: err.message,
        variant: "destructive",
      })
    }
  }

  if (showCreatePage) {
    return (
      <CreateAssessmentPage
        onBack={() => {
          setShowCreatePage(false)
          loadAssessments() // Reload assessments after creating
        }}
      />
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Loading assessments...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">
            Assessments
          </h1>
          <p className="text-muted-foreground">Create, manage, and track all your assessments</p>
        </div>
        <Button onClick={() => setShowCreatePage(true)} className="rounded-2xl primary-gradient glow-primary">
          <Plus className="mr-2 h-4 w-4" />
          Create Assessment
        </Button>
      </div>

      {/* Enhanced Stats Cards */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card className="group relative overflow-hidden rounded-3xl border-border/40 backdrop-blur-sm bg-gradient-to-br from-background to-muted/20 hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <CardHeader className="pb-2 relative z-10">
            <CardTitle className="text-sm font-medium text-muted-foreground group-hover:text-blue-400 transition-colors duration-300">Total Assessments</CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-2xl font-bold text-foreground group-hover:scale-110 transition-transform duration-300">{assessments.length}</div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden rounded-3xl border-border/40 backdrop-blur-sm bg-gradient-to-br from-background to-muted/20 hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <CardHeader className="pb-2 relative z-10">
            <CardTitle className="text-sm font-medium text-muted-foreground group-hover:text-emerald-400 transition-colors duration-300">Live</CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-2xl font-bold text-emerald-400 group-hover:scale-110 transition-transform duration-300">
              {assessments.filter((a) => a.status === "live").length}
            </div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden rounded-3xl border-border/40 backdrop-blur-sm bg-gradient-to-br from-background to-muted/20 hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
          <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <CardHeader className="pb-2 relative z-10">
            <CardTitle className="text-sm font-medium text-muted-foreground group-hover:text-amber-400 transition-colors duration-300">Drafts</CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-2xl font-bold text-amber-400 group-hover:scale-110 transition-transform duration-300">
              {assessments.filter((a) => a.status === "draft").length}
            </div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden rounded-3xl border-border/40 backdrop-blur-sm bg-gradient-to-br from-background to-muted/20 hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <CardHeader className="pb-2 relative z-10">
            <CardTitle className="text-sm font-medium text-muted-foreground group-hover:text-purple-400 transition-colors duration-300">Total Questions</CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-2xl font-bold text-foreground group-hover:scale-110 transition-transform duration-300">
              {assessments.reduce((sum, a) => sum + (a.totalQuestions || 0), 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Error Display */}
      {error && (
        <Card className="group border-red-500/30 bg-red-500/10 hover:bg-red-500/15 transition-all duration-300 hover:scale-[1.01]">
          <CardContent className="p-4">
            <p className="text-red-400 group-hover:text-red-300 transition-colors duration-300">Error: {error}</p>
            <Button onClick={loadAssessments} variant="outline" size="sm" className="mt-2 hover:bg-red-500/10 hover:border-red-400/50 transition-all duration-300">
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Enhanced Tabs and Filters */}
      <Card className="group relative overflow-hidden rounded-3xl border-border/40 backdrop-blur-sm bg-gradient-to-br from-background to-muted/20 hover:shadow-lg transition-all duration-300">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <CardContent className="p-6 relative z-10">
          <div className="flex flex-col gap-4">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-4 lg:w-[400px] rounded-2xl bg-muted/50 p-1 group/tabs hover:bg-muted/70 transition-colors duration-300">
                <TabsTrigger value="all" className="rounded-xl hover:scale-105 transition-transform duration-200">
                  All
                </TabsTrigger>
                <TabsTrigger value="live" className="rounded-xl hover:scale-105 transition-transform duration-200">
                  Live
                </TabsTrigger>
                <TabsTrigger value="draft" className="rounded-xl hover:scale-105 transition-transform duration-200">
                  Drafts
                </TabsTrigger>
                <TabsTrigger value="archived" className="rounded-xl hover:scale-105 transition-transform duration-200">
                  Archived
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-1 gap-4">
                <div className="relative flex-1 max-w-md group/search">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground group-hover/search:text-primary transition-colors duration-300" />
                  <Input
                    placeholder="Search assessments..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 rounded-2xl bg-background border-border focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-300 group-hover/search:border-primary/50"
                  />
                </div>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-40 rounded-2xl bg-background border-border focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-300 hover:border-primary/50 group/select hover:scale-105">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-border bg-background/95 backdrop-blur-xl shadow-lg">
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="mcq">MCQ</SelectItem>
                    <SelectItem value="coding">Coding</SelectItem>
                    <SelectItem value="proctored">Proctored</SelectItem>
                    <SelectItem value="hybrid">Hybrid</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {selectedAssessments.length > 0 && (
                <div className="flex gap-2">
                  <Button 
                    onClick={handleBulkArchive} 
                    variant="outline" 
                    size="sm" 
                    className="rounded-2xl hover:bg-amber-500/10 hover:border-amber-400/50 hover:text-amber-400 transition-all duration-300 group/btn hover:scale-105"
                  >
                    <Archive className="mr-2 h-4 w-4 group-hover/btn:rotate-12 transition-transform duration-300" />
                    Archive ({selectedAssessments.length})
                  </Button>
                  <Button
                    onClick={handleBulkDelete}
                    variant="outline"
                    size="sm"
                    className="rounded-2xl text-red-400 hover:text-red-300 hover:bg-red-500/10 hover:border-red-400/50 transition-all duration-300 group/btn hover:scale-105"
                  >
                    <Trash2 className="mr-2 h-4 w-4 group-hover/btn:rotate-12 transition-transform duration-300" />
                    Delete
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Assessments Table */}
      <Card className="group relative overflow-hidden rounded-3xl border-border/40 backdrop-blur-sm bg-gradient-to-br from-background to-muted/20 hover:shadow-lg transition-all duration-300">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <CardContent className="p-0 relative z-10">
          <Table>
            <TableHeader>
              <TableRow className="border-border/40 hover:bg-accent/50 transition-colors duration-200">
                <TableHead className="w-12 pl-6">
                  <Checkbox
                    checked={
                      selectedAssessments.length === filteredAssessments.length && filteredAssessments.length > 0
                    }
                    onCheckedChange={handleSelectAll}
                    className="rounded-md hover:scale-110 transition-transform duration-200"
                  />
                </TableHead>
                <TableHead className="text-muted-foreground font-medium hover:text-foreground transition-colors duration-200">Assessment</TableHead>
                <TableHead className="text-muted-foreground font-medium hover:text-foreground transition-colors duration-200">Type</TableHead>
                <TableHead className="text-muted-foreground font-medium hover:text-foreground transition-colors duration-200">Status</TableHead>
                <TableHead className="text-muted-foreground font-medium hover:text-foreground transition-colors duration-200">Questions</TableHead>
                <TableHead className="text-muted-foreground font-medium hover:text-foreground transition-colors duration-200">Duration</TableHead>
                <TableHead className="text-muted-foreground font-medium hover:text-foreground transition-colors duration-200">Created</TableHead>
                <TableHead className="text-right text-muted-foreground font-medium pr-6 hover:text-foreground transition-colors duration-200">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAssessments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8">
                    <div className="text-muted-foreground group-hover:text-foreground transition-colors duration-300">
                      {searchTerm || typeFilter !== "all" || activeTab !== "all"
                        ? "No assessments match your filters"
                        : "No assessments found. Create your first assessment to get started."}
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredAssessments.map((assessment, index) => (
                  <TableRow 
                    key={assessment.id} 
                    className="border-border/40 hover:bg-accent/30 transition-all duration-300 group/row hover:shadow-sm hover:scale-[1.01]"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <TableCell className="pl-6">
                      <Checkbox
                        checked={selectedAssessments.includes(assessment.id)}
                        onCheckedChange={(checked) => handleSelectAssessment(assessment.id, checked as boolean)}
                        className="rounded-md hover:scale-110 transition-transform duration-200"
                      />
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-medium text-foreground group-hover/row:text-primary transition-colors duration-300 group-hover/row:scale-105">{assessment.title}</div>
                        <div className="flex flex-wrap gap-1">
                          {assessment.tags?.slice(0, 2).map((tag: string) => (
                            <Badge
                              key={tag}
                              variant="secondary"
                              className="rounded-xl bg-accent/50 text-foreground border-border text-xs hover:scale-105 transition-transform duration-200"
                            >
                              {tag}
                            </Badge>
                          ))}
                          {assessment.tags && assessment.tags.length > 2 && (
                            <Badge
                              variant="secondary"
                              className="rounded-xl bg-accent/50 text-foreground border-border text-xs hover:scale-105 transition-transform duration-200"
                            >
                              +{assessment.tags.length - 2}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={`rounded-xl border hover:scale-105 transition-transform duration-200 ${typeColors[assessment.type as keyof typeof typeColors] || typeColors.mcq} capitalize`}
                      >
                        {assessment.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={`rounded-xl border hover:scale-105 transition-transform duration-200 ${statusColors[assessment.status as keyof typeof statusColors] || statusColors.draft} capitalize`}
                      >
                        {assessment.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-foreground group-hover/row:text-primary transition-colors duration-300 group-hover/row:scale-105">{assessment.totalQuestions || 0}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 group-hover/row:scale-105 transition-transform duration-300">
                        <Clock className="h-4 w-4 text-muted-foreground group-hover/row:text-primary transition-colors duration-300" />
                        <span className="font-medium text-foreground group-hover/row:text-primary transition-colors duration-300">{assessment.duration}m</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-foreground group-hover/row:text-primary transition-colors duration-300">
                        {new Date(assessment.createdAt).toLocaleDateString()}
                      </div>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => router.push(`/assessments/manage/${assessment.id}`)}
                          className="h-8 w-8 rounded-xl hover:bg-accent/80 group/btn hover:scale-110 transition-all duration-300"
                        >
                          <Eye className="h-4 w-4 group-hover/btn:rotate-12 transition-transform duration-300" />
                        </Button>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl hover:bg-accent/80 group/btn hover:scale-110 transition-all duration-300">
                              <MoreHorizontal className="h-4 w-4 group-hover/btn:rotate-90 transition-transform duration-300" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            className="rounded-2xl border-border bg-background/95 backdrop-blur-xl shadow-lg animate-scale-in"
                          >
                            <DropdownMenuItem
                              className="rounded-xl hover:bg-accent hover:scale-105 transition-all duration-200"
                              onClick={() => router.push(`/assessments/manage/${assessment.id}`)}
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem className="rounded-xl hover:bg-accent hover:scale-105 transition-all duration-200">
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Assessment
                            </DropdownMenuItem>
                            <DropdownMenuItem className="rounded-xl hover:bg-accent hover:scale-105 transition-all duration-200">
                              <Play className="mr-2 h-4 w-4" />
                              Start Test
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="rounded-xl hover:bg-accent hover:scale-105 transition-all duration-200"
                              onClick={() => handleArchiveAssessment(assessment.id)}
                            >
                              <Archive className="mr-2 h-4 w-4" />
                              Archive
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="rounded-xl text-red-400 focus:text-red-300 hover:bg-red-500/10 hover:scale-105 transition-all duration-200"
                              onClick={() => handleDeleteAssessment(assessment.id)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
