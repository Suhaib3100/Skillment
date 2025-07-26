"use client"

import type React from "react"

import { useState } from "react"
import { ArrowLeft, ArrowRight, Save, Eye, Play, Plus, Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Checkbox } from "@/components/ui/checkbox"
import { AssessmentTypeSelector } from "./assessment-type-selector"
import { ProctoringConfiguration } from "./proctoring-configuration"
import { CodingQuestionBuilder } from "./coding-question-builder"
import { MCQQuestionBuilder } from "./mcq-question-builder"
import { AIToolsPanel } from "./ai-tools-panel"
import { QuestionManager } from "./question-manager"
import { assessmentsApi } from "@/lib/api/api"
import { useToast } from "@/hooks/use-toast"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"

interface CreateAssessmentPageProps {
  onBack: () => void
}

export function CreateAssessmentPage({ onBack }: CreateAssessmentPageProps) {
  const [currentStep, setCurrentStep] = useState(1)
  const [selectedType, setSelectedType] = useState("")
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    instructions: "",
    duration: 60,
    tags: [] as string[],
    totalMarks: 100,
    passingMarks: 60,
    attemptLimit: 1,
    showResults: true,
    showCorrectAnswers: false,
    enableProctoring: false,
    randomizeQuestions: false,
    randomizeOptions: false,
    allowBackNavigation: true,
    timeWarnings: true,
    autoSubmit: true,
    type: "",
    totalQuestions: 0,
  })
  const [questions, setQuestions] = useState<any[]>([])
  const [proctoringConfig, setProctoringConfig] = useState({
    webcamMonitoring: false,
    screenRecording: false,
    tabSwitchDetection: false,
    copyPasteDetection: false,
    rightClickDisable: false,
    fullscreenMode: false,
    idVerification: false,
    environmentCheck: false,
    suspiciousActivityThreshold: 3,
    warningBeforeFlagging: true,
    videoQuality: "720p",
    recordingFrequency: "continuous",
    dataRetention: "30 days",
    autoDeleteAfter: "after review",
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  const steps = [
    { id: 1, title: "Assessment Type", description: "Choose the type of assessment" },
    { id: 2, title: "Basic Configuration", description: "Set up basic assessment details" },
    { id: 3, title: "Advanced Settings", description: "Configure advanced options" },
    { id: 4, title: "Proctoring Setup", description: "Configure monitoring options" },
    { id: 5, title: "Questions", description: "Add and manage questions" },
    { id: 6, title: "AI Tools", description: "Enhance with AI features" },
    { id: 7, title: "Preview & Publish", description: "Review and publish" },
  ]

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSaveDraft = async () => {
    setLoading(true)
    setError(null)
    try {
      const payload = {
        ...formData,
        type: selectedType,
        totalQuestions: questions.length,
        questions: formatQuestionsForBackend(questions),
        status: "draft",
        ...proctoringConfig,
      }
      await assessmentsApi.create(payload)
      toast({
        title: "Draft Saved",
        description: "Your assessment has been saved as a draft.",
      })
    } catch (err: any) {
      setError(err.message)
      toast({
        title: "Error Saving Draft",
        description: err.message,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleTypeSelect = (type: string) => {
    setFormData((prev) => ({ ...prev, type }))
    setSelectedType(type)
  }

  const handleTagsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const tags = e.target.value
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
    setFormData({ ...formData, tags })
  }

  const handlePublish = async () => {
    setLoading(true)
    setError(null)

    if (!formData.title || !selectedType || !formData.duration || !formData.totalMarks) {
      setError("Please fill all required fields.")
      toast({
        title: "Validation Error",
        description: "Please fill all required fields.",
        variant: "destructive",
      })
      setLoading(false)
      return
    }

    if (questions.length === 0) {
      setError("Please add at least one question.")
      toast({
        title: "Validation Error",
        description: "Please add at least one question.",
        variant: "destructive",
      })
      setCurrentStep(5) // Auto-scroll to Questions step
      setLoading(false)
      return
    }

    try {
      const payload = {
        ...formData,
        type: selectedType,
        totalQuestions: questions.length,
        questions: formatQuestionsForBackend(questions),
        status: "live",
        ...proctoringConfig,
      }

      await assessmentsApi.create(payload)

      toast({
        title: "Assessment Published",
        description: "Your assessment has been published successfully.",
      })

      // Reset form and go back
      setFormData({
        title: "",
        description: "",
        instructions: "",
        duration: 60,
        tags: [],
        totalMarks: 100,
        passingMarks: 60,
        attemptLimit: 1,
        showResults: true,
        showCorrectAnswers: false,
        enableProctoring: false,
        randomizeQuestions: false,
        randomizeOptions: false,
        allowBackNavigation: true,
        timeWarnings: true,
        autoSubmit: true,
        type: "",
        totalQuestions: 0,
      })
      setQuestions([])
      setCurrentStep(1)
      setSelectedType("")
      onBack()
    } catch (err: any) {
      setError(err.message)
      toast({
        title: "Error Publishing Assessment",
        description: err.message || "An error occurred while publishing.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Format questions for backend with proper data structure
  const formatQuestionsForBackend = (questions: any[]) => {
    console.log('🔧 Formatting questions for backend:', questions.length);
    
    return questions.map((question, index) => {
      console.log(`📝 Formatting question ${index + 1}:`, {
        type: question.type,
        hasOptions: !!question.options,
        optionsLength: question.options?.length || 0,
        hasMcqData: !!question.mcqData,
        mcqDataOptions: question.mcqData?.options?.length || 0
      });
      
      const baseQuestion = {
        question: question.question || question.title || '',
        type: question.type === 'mcq' ? 'multiple_choice' : question.type,
        marks: question.marks || 1,
        order: index + 1,
        hints: question.hints || [],
        explanation: question.explanation || '',
        difficulty: question.difficulty || 'medium',
        tags: question.tags || [],
      }

      // Format MCQ questions from MCQQuestionBuilder
      if (question.type === 'mcq' || question.type === 'multiple_choice') {
        // Try to get options from both mcqData and direct options
        const options = question.mcqData?.options || question.options || [];
        
        console.log(`📊 MCQ Question options:`, options);
        
        if (options.length === 0) {
          console.error(`❌ MCQ question has no options!`, question);
        }
        
        const mcqData = {
          question: question.question || '',
          options: options,
          explanation: question.explanation || '',
          multipleCorrect: question.multipleCorrect || false,
        }

        const formatted = {
          ...baseQuestion,
          type: 'multiple_choice',
          mcqData: mcqData,
          // Also include legacy fields for backward compatibility
          options: options,
          correctAnswer: options?.filter((opt: any) => opt.isCorrect).map((opt: any) => opt.id) || []
        };
        
        console.log(`✅ Formatted MCQ question:`, {
          type: formatted.type,
          hasOptions: !!formatted.options,
          optionsCount: formatted.options?.length || 0,
          hasMcqData: !!formatted.mcqData,
          mcqDataOptionsCount: formatted.mcqData?.options?.length || 0
        });
        
        return formatted;
      }

      // Format Coding questions from CodingQuestionBuilder
      if (question.type === 'coding') {
        const codingData = {
          title: question.title || question.question || '',
          description: question.description || '',
          timeLimit: question.timeLimit || 60,
          memoryLimit: question.memoryLimit || 128,
          languages: question.languages || ['javascript'],
          starterCode: question.starterCode || {},
          testCases: question.testCases || [],
        }

        return {
          ...baseQuestion,
          question: question.title || question.question || '',
          type: 'coding',
          codingData: codingData
        }
      }

      // Add AI metadata if present
      if (question.aiMetadata) {
        return {
          ...baseQuestion,
          aiMetadata: question.aiMetadata
        }
      }

      return baseQuestion
    })
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <AssessmentTypeSelector selectedType={selectedType} onTypeSelect={handleTypeSelect} />

      case 2:
        return (
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Basic Configuration</h2>
              <p className="text-muted-foreground">Set up the fundamental details of your assessment</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card className="card-gradient rounded-3xl border-border/40 group relative overflow-hidden transition-all duration-300 hover:scale-[1.02]">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <CardHeader className="relative z-10">
                  <CardTitle className="group-hover:text-blue-400 transition-colors duration-300">Assessment Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 relative z-10">
                  <div className="space-y-2">
                    <Label htmlFor="title" className="group-hover:text-blue-400 transition-colors duration-300">Assessment Title *</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="e.g., Frontend Developer Assessment"
                      className="rounded-2xl transition-all duration-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 group-hover:border-blue-500/50"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description" className="group-hover:text-blue-400 transition-colors duration-300">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Brief description of the assessment"
                      className="rounded-2xl transition-all duration-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 group-hover:border-blue-500/50"
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="instructions" className="group-hover:text-blue-400 transition-colors duration-300">Instructions for Candidates</Label>
                    <Textarea
                      id="instructions"
                      value={formData.instructions}
                      onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                      placeholder="Detailed instructions for candidates..."
                      className="rounded-2xl transition-all duration-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 group-hover:border-blue-500/50"
                      rows={4}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="tags" className="group-hover:text-blue-400 transition-colors duration-300">Tags</Label>
                    <Input
                      id="tags"
                      value={formData.tags.join(", ")}
                      onChange={handleTagsChange}
                      placeholder="React, JavaScript, Frontend (comma separated)"
                      className="rounded-2xl transition-all duration-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 group-hover:border-blue-500/50"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="card-gradient rounded-3xl border-border/40 group relative overflow-hidden transition-all duration-300 hover:scale-[1.02]">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <CardHeader className="relative z-10">
                  <CardTitle className="group-hover:text-emerald-400 transition-colors duration-300">Assessment Parameters</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 relative z-10">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="duration" className="group-hover:text-emerald-400 transition-colors duration-300">Duration (minutes)</Label>
                      <Input
                        id="duration"
                        type="number"
                        value={formData.duration}
                        onChange={(e) => setFormData({ ...formData, duration: Number.parseInt(e.target.value) })}
                        className="rounded-2xl transition-all duration-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 group-hover:border-emerald-500/50 hover:scale-105"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="attemptLimit" className="group-hover:text-emerald-400 transition-colors duration-300">Attempt Limit</Label>
                      <Input
                        id="attemptLimit"
                        type="number"
                        value={formData.attemptLimit}
                        onChange={(e) => setFormData({ ...formData, attemptLimit: Number.parseInt(e.target.value) })}
                        className="rounded-2xl transition-all duration-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 group-hover:border-emerald-500/50 hover:scale-105"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="totalMarks" className="group-hover:text-emerald-400 transition-colors duration-300">Total Marks</Label>
                      <Input
                        id="totalMarks"
                        type="number"
                        value={formData.totalMarks}
                        onChange={(e) => setFormData({ ...formData, totalMarks: Number.parseInt(e.target.value) })}
                        className="rounded-2xl transition-all duration-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 group-hover:border-emerald-500/50 hover:scale-105"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="passingMarks" className="group-hover:text-emerald-400 transition-colors duration-300">Passing Marks</Label>
                      <Input
                        id="passingMarks"
                        type="number"
                        value={formData.passingMarks}
                        onChange={(e) => setFormData({ ...formData, passingMarks: Number.parseInt(e.target.value) })}
                        className="rounded-2xl transition-all duration-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 group-hover:border-emerald-500/50 hover:scale-105"
                      />
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h4 className="font-semibold text-foreground group-hover:text-emerald-400 transition-colors duration-300">Result Settings</h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 rounded-2xl hover:bg-muted/50 transition-all duration-300 group/setting">
                        <div className="space-y-0.5">
                          <Label className="group-hover/setting:text-emerald-400 transition-colors duration-300">Show Results to Candidates</Label>
                          <p className="text-sm text-muted-foreground group-hover/setting:text-muted-foreground/80 transition-colors duration-300">Display scores after completion</p>
                        </div>
                        <Switch
                          checked={formData.showResults}
                          onCheckedChange={(checked) => setFormData({ ...formData, showResults: checked })}
                          className="group-hover/setting:scale-110 transition-transform duration-300"
                        />
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-2xl hover:bg-muted/50 transition-all duration-300 group/setting">
                        <div className="space-y-0.5">
                          <Label className="group-hover/setting:text-emerald-400 transition-colors duration-300">Show Correct Answers</Label>
                          <p className="text-sm text-muted-foreground group-hover/setting:text-muted-foreground/80 transition-colors duration-300">Display correct answers after submission</p>
                        </div>
                        <Switch
                          checked={formData.showCorrectAnswers}
                          onCheckedChange={(checked) => setFormData({ ...formData, showCorrectAnswers: checked })}
                          className="group-hover/setting:scale-110 transition-transform duration-300"
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Advanced Settings</h2>
              <p className="text-muted-foreground">Configure advanced behavior and security options</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card className="card-gradient rounded-3xl border-border/40 group relative overflow-hidden transition-all duration-300 hover:scale-[1.02]">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <CardHeader className="relative z-10">
                  <CardTitle className="group-hover:text-purple-400 transition-colors duration-300">Question Behavior</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 relative z-10">
                  <div className="flex items-center justify-between p-3 rounded-2xl hover:bg-muted/50 transition-all duration-300 group/behavior">
                    <div className="space-y-0.5">
                      <Label className="group-hover/behavior:text-purple-400 transition-colors duration-300">Randomize Questions</Label>
                      <p className="text-sm text-muted-foreground group-hover/behavior:text-muted-foreground/80 transition-colors duration-300">Shuffle question order for each candidate</p>
                    </div>
                    <Switch
                      checked={formData.randomizeQuestions}
                      onCheckedChange={(checked) => setFormData({ ...formData, randomizeQuestions: checked })}
                      className="group-hover/behavior:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-2xl hover:bg-muted/50 transition-all duration-300 group/behavior">
                    <div className="space-y-0.5">
                      <Label className="group-hover/behavior:text-purple-400 transition-colors duration-300">Randomize Options</Label>
                      <p className="text-sm text-muted-foreground group-hover/behavior:text-muted-foreground/80 transition-colors duration-300">Shuffle MCQ options for each question</p>
                    </div>
                    <Switch
                      checked={formData.randomizeOptions}
                      onCheckedChange={(checked) => setFormData({ ...formData, randomizeOptions: checked })}
                      className="group-hover/behavior:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-2xl hover:bg-muted/50 transition-all duration-300 group/behavior">
                    <div className="space-y-0.5">
                      <Label className="group-hover/behavior:text-purple-400 transition-colors duration-300">Allow Back Navigation</Label>
                      <p className="text-sm text-muted-foreground group-hover/behavior:text-muted-foreground/80 transition-colors duration-300">Let candidates go back to previous questions</p>
                    </div>
                    <Switch
                      checked={formData.allowBackNavigation}
                      onCheckedChange={(checked) => setFormData({ ...formData, allowBackNavigation: checked })}
                      className="group-hover/behavior:scale-110 transition-transform duration-300"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="card-gradient rounded-3xl border-border/40 group relative overflow-hidden transition-all duration-300 hover:scale-[1.02]">
                <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <CardHeader className="relative z-10">
                  <CardTitle className="group-hover:text-amber-400 transition-colors duration-300">Time Management</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 relative z-10">
                  <div className="flex items-center justify-between p-3 rounded-2xl hover:bg-muted/50 transition-all duration-300 group/time">
                    <div className="space-y-0.5">
                      <Label className="group-hover/time:text-amber-400 transition-colors duration-300">Time Warnings</Label>
                      <p className="text-sm text-muted-foreground group-hover/time:text-muted-foreground/80 transition-colors duration-300">Show warnings when time is running out</p>
                    </div>
                    <Switch
                      checked={formData.timeWarnings}
                      onCheckedChange={(checked) => setFormData({ ...formData, timeWarnings: checked })}
                      className="group-hover/time:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-2xl hover:bg-muted/50 transition-all duration-300 group/time">
                    <div className="space-y-0.5">
                      <Label className="group-hover/time:text-amber-400 transition-colors duration-300">Auto Submit</Label>
                      <p className="text-sm text-muted-foreground group-hover/time:text-muted-foreground/80 transition-colors duration-300">Automatically submit when time expires</p>
                    </div>
                    <Switch
                      checked={formData.autoSubmit}
                      onCheckedChange={(checked) => setFormData({ ...formData, autoSubmit: checked })}
                      className="group-hover/time:scale-110 transition-transform duration-300"
                    />
                  </div>

                  <div className="space-y-4">
                    <Label className="group-hover:text-amber-400 transition-colors duration-300">Warning Times (minutes before end)</Label>
                    <div className="grid grid-cols-3 gap-2">
                      {[30, 15, 5].map((time) => (
                        <div key={time} className="flex items-center space-x-2 p-2 rounded-xl hover:bg-muted/50 transition-all duration-300 group/warning">
                          <Checkbox id={`warning-${time}`} className="group-hover/warning:scale-110 transition-transform duration-300" />
                          <Label htmlFor={`warning-${time}`} className="text-sm group-hover/warning:text-amber-400 transition-colors duration-300 cursor-pointer">
                            {time}m
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )

      case 4:
        return (
          <ProctoringConfiguration
            config={proctoringConfig}
            onConfigChange={setProctoringConfig}
            enabled={formData.enableProctoring}
            onEnabledChange={(enabled) => setFormData({ ...formData, enableProctoring: enabled })}
          />
        )

      case 5:
        return (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-2">Questions</h2>
                <p className="text-muted-foreground">Add and manage your assessment questions</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="rounded-2xl hover:scale-105 transition-all duration-300 group">
                  <Copy className="mr-2 h-4 w-4 group-hover:rotate-12 transition-transform duration-300" />
                  Import from Bank
                </Button>
                <Button className="rounded-2xl primary-gradient glow-primary hover:scale-105 transition-all duration-300 group">
                  <Plus className="mr-2 h-4 w-4 group-hover:rotate-90 transition-transform duration-300" />
                  Add Question
                </Button>
              </div>
            </div>

            {/* Show warning if no questions */}
            {questions.length === 0 && (
              <Alert variant="destructive" className="mb-4 animate-pulse">
                <AlertTitle>No questions added</AlertTitle>
                <AlertDescription>
                  You must add at least one question to publish this assessment.
                </AlertDescription>
              </Alert>
            )}

            <Tabs defaultValue={selectedType === "coding" ? "coding" : "mcq"} className="w-full">
              <TabsList className="grid w-full grid-cols-3 rounded-2xl bg-muted/50 p-1">
                <TabsTrigger value="mcq" className="rounded-xl hover:scale-105 transition-all duration-300">
                  MCQ Questions
                </TabsTrigger>
                <TabsTrigger value="coding" className="rounded-xl hover:scale-105 transition-all duration-300">
                  Coding Questions
                </TabsTrigger>
                <TabsTrigger value="upload" className="rounded-xl hover:scale-105 transition-all duration-300">
                  Bulk Upload
                </TabsTrigger>
              </TabsList>

              <TabsContent value="mcq" className="space-y-6">
                <MCQQuestionBuilder onAddQuestion={(q) => setQuestions((prev) => [...prev, { ...q, type: "multiple_choice", id: Date.now().toString(), order: prev.length + 1 }])} />
                {questions.filter((q) => q.type === "multiple_choice" || q.type === "mcq").length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-semibold">
                      Added MCQ Questions ({questions.filter((q) => q.type === "multiple_choice" || q.type === "mcq").length})
                    </h4>
                    <ul className="space-y-2">
                      {questions
                        .filter((q) => q.type === "multiple_choice" || q.type === "mcq")
                        .map((q, idx) => (
                          <li key={idx} className="border-b pb-2 hover:bg-muted/30 p-2 rounded-xl transition-all duration-300 group">
                            <div className="font-semibold group-hover:text-blue-400 transition-colors duration-300">
                              Q{idx + 1}: {q.question}
                            </div>
                            <div className="text-sm text-muted-foreground group-hover:text-muted-foreground/80 transition-colors duration-300">Marks: {q.marks}</div>
                          </li>
                        ))}
                    </ul>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="coding" className="space-y-6">
                <CodingQuestionBuilder
                  onAddQuestion={(q) => setQuestions((prev) => [...prev, { ...q, type: "coding", id: Date.now().toString(), order: prev.length + 1 }])}
                />
                {questions.filter((q) => q.type === "coding").length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-semibold">
                      Added Coding Questions ({questions.filter((q) => q.type === "coding").length})
                    </h4>
                    <ul className="space-y-2">
                      {questions
                        .filter((q) => q.type === "coding")
                        .map((q, idx) => (
                          <li key={idx} className="border-b pb-2 hover:bg-muted/30 p-2 rounded-xl transition-all duration-300 group">
                            <div className="font-semibold group-hover:text-purple-400 transition-colors duration-300">
                              Q{idx + 1}: {q.title || q.question}
                            </div>
                            <div className="text-sm text-muted-foreground group-hover:text-muted-foreground/80 transition-colors duration-300">Marks: {q.marks}</div>
                          </li>
                        ))}
                    </ul>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="upload" className="space-y-6">
                <Card className="card-gradient rounded-3xl border-border/40 group relative overflow-hidden transition-all duration-300 hover:scale-[1.02]">
                  <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <CardContent className="p-8 text-center space-y-6 relative z-10">
                    <div className="w-20 h-20 rounded-3xl bg-accent/50 mx-auto flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <Plus className="h-10 w-10 text-muted-foreground group-hover:rotate-90 transition-transform duration-300" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-foreground group-hover:text-green-400 transition-colors duration-300">Bulk Upload Questions</h3>
                      <p className="text-muted-foreground mt-2 group-hover:text-muted-foreground/80 transition-colors duration-300">Upload questions from CSV, Excel, or JSON files</p>
                    </div>
                    <div className="flex gap-4 justify-center">
                      <Button variant="outline" className="rounded-2xl hover:scale-105 transition-all duration-300 group/btn">
                        Download Template
                      </Button>
                      <Button className="rounded-2xl primary-gradient hover:scale-105 transition-all duration-300 group/btn">
                        Choose File
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* Question Manager */}
            {questions.length > 0 && (
              <QuestionManager
                questions={questions}
                onUpdateQuestion={(questionId, updates) => {
                  setQuestions(questions.map(q => q.id === questionId ? { ...q, ...updates } : q))
                }}
                onDeleteQuestion={(questionId) => {
                  setQuestions(questions.filter(q => q.id !== questionId))
                }}
                onReorderQuestions={(reorderedQuestions) => {
                  setQuestions(reorderedQuestions)
                }}
                onDuplicateQuestion={(duplicatedQuestion) => {
                  setQuestions([...questions, duplicatedQuestion])
                }}
              />
            )}
          </div>
        )

      case 6:
        return <AIToolsPanel selectedType={selectedType} />

      case 7:
        return (
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Preview & Publish</h2>
              <p className="text-muted-foreground">Review your assessment before publishing</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <Card className="card-gradient rounded-3xl border-border/40 group relative overflow-hidden transition-all duration-300 hover:scale-[1.02]">
                  <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <CardHeader className="relative z-10">
                    <CardTitle className="flex items-center gap-3 group-hover:text-indigo-400 transition-colors duration-300">
                      <div className="w-10 h-10 rounded-2xl primary-gradient flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                        <Eye className="h-5 w-5 text-primary-foreground group-hover:rotate-12 transition-transform duration-300" />
                      </div>
                      {formData.title || "Untitled Assessment"}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6 relative z-10">
                    <p className="text-muted-foreground group-hover:text-muted-foreground/80 transition-colors duration-300">{formData.description}</p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-4 rounded-2xl bg-accent/30 hover:bg-accent/50 transition-all duration-300 hover:scale-105 group/stat">
                        <div className="text-2xl font-bold text-foreground group-hover/stat:text-indigo-400 transition-colors duration-300">{formData.duration}</div>
                        <div className="text-sm text-muted-foreground group-hover/stat:text-muted-foreground/80 transition-colors duration-300">Minutes</div>
                      </div>
                      <div className="text-center p-4 rounded-2xl bg-accent/30 hover:bg-accent/50 transition-all duration-300 hover:scale-105 group/stat">
                        <div className="text-2xl font-bold text-foreground group-hover/stat:text-indigo-400 transition-colors duration-300">{formData.totalMarks}</div>
                        <div className="text-sm text-muted-foreground group-hover/stat:text-muted-foreground/80 transition-colors duration-300">Total Marks</div>
                      </div>
                      <div className="text-center p-4 rounded-2xl bg-accent/30 hover:bg-accent/50 transition-all duration-300 hover:scale-105 group/stat">
                        <div className="text-2xl font-bold text-foreground group-hover/stat:text-indigo-400 transition-colors duration-300">{formData.attemptLimit}</div>
                        <div className="text-sm text-muted-foreground group-hover/stat:text-muted-foreground/80 transition-colors duration-300">Attempts</div>
                      </div>
                      <div className="text-center p-4 rounded-2xl bg-accent/30 hover:bg-accent/50 transition-all duration-300 hover:scale-105 group/stat">
                        <div className="text-2xl font-bold text-foreground group-hover/stat:text-indigo-400 transition-colors duration-300">{questions.length}</div>
                        <div className="text-sm text-muted-foreground group-hover/stat:text-muted-foreground/80 transition-colors duration-300">Questions</div>
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <h4 className="font-semibold text-foreground group-hover:text-indigo-400 transition-colors duration-300">Enabled Features</h4>
                      <div className="flex flex-wrap gap-2">
                        {formData.showResults && (
                          <Badge className="rounded-xl bg-emerald-500/20 text-emerald-400 border-emerald-500/30 hover:scale-110 transition-transform duration-300 hover:bg-emerald-500/30">
                            Show Results
                          </Badge>
                        )}
                        {formData.enableProctoring && (
                          <Badge className="rounded-xl bg-red-500/20 text-red-400 border-red-500/30 hover:scale-110 transition-transform duration-300 hover:bg-red-500/30">Proctored</Badge>
                        )}
                        {formData.randomizeQuestions && (
                          <Badge className="rounded-xl bg-blue-500/20 text-blue-400 border-blue-500/30 hover:scale-110 transition-transform duration-300 hover:bg-blue-500/30">
                            Randomized
                          </Badge>
                        )}
                        {formData.timeWarnings && (
                          <Badge className="rounded-xl bg-amber-500/20 text-amber-400 border-amber-500/30 hover:scale-110 transition-transform duration-300 hover:bg-amber-500/30">
                            Time Warnings
                          </Badge>
                        )}
                      </div>
                    </div>

                    {error && (
                      <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 animate-pulse">
                        <p className="text-red-400 text-sm">{error}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <Card className="card-gradient rounded-3xl border-border/40 group relative overflow-hidden transition-all duration-300 hover:scale-[1.02]">
                  <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <CardHeader className="relative z-10">
                    <CardTitle className="group-hover:text-orange-400 transition-colors duration-300">Publish Options</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 relative z-10">
                    <div className="space-y-2">
                      <Label className="group-hover:text-orange-400 transition-colors duration-300">Availability</Label>
                      <Select defaultValue="immediate">
                        <SelectTrigger className="rounded-2xl transition-all duration-300 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 group-hover:border-orange-500/50">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-2xl">
                          <SelectItem value="immediate">Publish Immediately</SelectItem>
                          <SelectItem value="scheduled">Schedule for Later</SelectItem>
                          <SelectItem value="draft">Save as Draft</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="group-hover:text-orange-400 transition-colors duration-300">Access Control</Label>
                      <Select defaultValue="invite">
                        <SelectTrigger className="rounded-2xl transition-all duration-300 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 group-hover:border-orange-500/50">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-2xl">
                          <SelectItem value="invite">Invite Only</SelectItem>
                          <SelectItem value="public">Public Link</SelectItem>
                          <SelectItem value="password">Password Protected</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <Separator />

                    <div className="space-y-3">
                      <Button
                        onClick={handlePublish}
                        disabled={loading || questions.length === 0}
                        className="w-full rounded-2xl primary-gradient glow-primary hover:scale-105 transition-all duration-300 group"
                      >
                        {loading ? "Publishing..." : "Publish Assessment"}
                      </Button>
                      <Button
                        onClick={handleSaveDraft}
                        variant="outline"
                        className="w-full rounded-2xl hover:scale-105 transition-all duration-300 group"
                        disabled={loading}
                      >
                        <Save className="mr-2 h-4 w-4 group-hover:rotate-12 transition-transform duration-300" />
                        Save as Draft
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
      {/* Header */}
      <div className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="flex items-center justify-between p-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={onBack} className="rounded-xl">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Create Assessment</h1>
              <p className="text-sm text-muted-foreground">
                Step {currentStep} of {steps.length}: {steps[currentStep - 1]?.title}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleSaveDraft} className="rounded-2xl hover:scale-105 transition-all duration-300 group" disabled={loading}>
              <Save className="mr-2 h-4 w-4 group-hover:rotate-12 transition-transform duration-300" />
              Save Draft
            </Button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="px-6 pb-4">
          <div className="flex items-center justify-between mb-2">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all hover:scale-110 ${
                    step.id === currentStep
                      ? "primary-gradient text-primary-foreground glow-primary"
                      : step.id < currentStep
                        ? "bg-emerald-500 text-white hover:bg-emerald-600"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {step.id}
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`w-12 h-0.5 mx-2 transition-all ${
                      step.id < currentStep ? "bg-emerald-500" : "bg-muted"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground">{steps[currentStep - 1]?.description}</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="max-w-7xl mx-auto">{renderStepContent()}</div>
      </div>

      {/* Footer Navigation */}
      <div className="sticky bottom-0 border-t border-border/40 bg-background/80 backdrop-blur-xl p-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Button variant="outline" onClick={handlePrevious} disabled={currentStep === 1} className="rounded-2xl hover:scale-105 transition-all duration-300 group">
            <ArrowLeft className="mr-2 h-4 w-4 group-hover:-translate-x-1 transition-transform duration-300" />
            Previous
          </Button>

          <div className="text-sm text-muted-foreground">
            {currentStep} of {steps.length} steps completed
          </div>

          {currentStep === steps.length ? (
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleSaveDraft} className="rounded-2xl hover:scale-105 transition-all duration-300 group" disabled={loading}>
                <Save className="mr-2 h-4 w-4 group-hover:rotate-12 transition-transform duration-300" />
                Save as Draft
              </Button>
              <Button
                onClick={handlePublish}
                disabled={loading || questions.length === 0}
                className="rounded-2xl primary-gradient glow-primary hover:scale-105 transition-all duration-300 group"
              >
                {loading ? "Publishing..." : "Publish Assessment"}
              </Button>
            </div>
          ) : (
            <Button
              onClick={handleNext}
              disabled={currentStep === 1 && !selectedType}
              className="rounded-2xl primary-gradient glow-primary hover:scale-105 transition-all duration-300 group"
            >
              Next
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
