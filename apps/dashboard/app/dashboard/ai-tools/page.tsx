"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Bot, FileText, Zap, Users, Brain, Target } from "lucide-react"

export default function AIToolsPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent transition-all duration-300 hover:scale-105">
          AI Tools
        </h1>
        <p className="text-muted-foreground flex items-center gap-2">
          <Brain className="h-4 w-4 transition-transform duration-300 hover:rotate-12" />
          Leverage AI to enhance your recruitment and assessment process
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="card-gradient rounded-3xl border-border/40 transition-all duration-300 hover:scale-[1.02] hover:bg-gradient-to-br hover:from-background hover:to-accent/20 group">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 transition-colors duration-300 group-hover:text-primary">
              <Bot className="h-5 w-5 text-primary transition-transform duration-300 group-hover:scale-110" />
              Resume Parser
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground transition-colors duration-300 group-hover:text-foreground">Automatically extract and analyze resume data using AI</p>
            <Button className="w-full rounded-2xl transition-all duration-300 hover:scale-105 hover:shadow-lg group-hover:bg-primary group-hover:text-primary-foreground">Launch Tool</Button>
          </CardContent>
        </Card>

        <Card className="card-gradient rounded-3xl border-border/40 transition-all duration-300 hover:scale-[1.02] hover:bg-gradient-to-br hover:from-background hover:to-accent/20 group">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 transition-colors duration-300 group-hover:text-primary">
              <Target className="h-5 w-5 text-primary transition-transform duration-300 group-hover:scale-110" />
              Auto-Scorer
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground transition-colors duration-300 group-hover:text-foreground">AI-powered automatic scoring for assessments</p>
            <Button className="w-full rounded-2xl transition-all duration-300 hover:scale-105 hover:shadow-lg group-hover:bg-primary group-hover:text-primary-foreground">Configure Scoring</Button>
          </CardContent>
        </Card>

        <Card className="card-gradient rounded-3xl border-border/40 transition-all duration-300 hover:scale-[1.02] hover:bg-gradient-to-br hover:from-background hover:to-accent/20 group">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 transition-colors duration-300 group-hover:text-primary">
              <FileText className="h-5 w-5 text-primary transition-transform duration-300 group-hover:scale-110" />
              Email Generator
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground transition-colors duration-300 group-hover:text-foreground">Generate personalized emails using AI</p>
            <Button className="w-full rounded-2xl transition-all duration-300 hover:scale-105 hover:shadow-lg group-hover:bg-primary group-hover:text-primary-foreground">Generate Email</Button>
          </CardContent>
        </Card>

        <Card className="card-gradient rounded-3xl border-border/40 transition-all duration-300 hover:scale-[1.02] hover:bg-gradient-to-br hover:from-background hover:to-accent/20 group">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 transition-colors duration-300 group-hover:text-primary">
              <Zap className="h-5 w-5 text-primary transition-transform duration-300 group-hover:scale-110" />
              Test Case Generator
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground transition-colors duration-300 group-hover:text-foreground">Automatically generate test cases for coding assessments</p>
            <Button className="w-full rounded-2xl transition-all duration-300 hover:scale-105 hover:shadow-lg group-hover:bg-primary group-hover:text-primary-foreground">Create Test Cases</Button>
          </CardContent>
        </Card>

        <Card className="card-gradient rounded-3xl border-border/40 transition-all duration-300 hover:scale-[1.02] hover:bg-gradient-to-br hover:from-background hover:to-accent/20 group">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 transition-colors duration-300 group-hover:text-primary">
              <Users className="h-5 w-5 text-primary transition-transform duration-300 group-hover:scale-110" />
              Candidate Recommender
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground transition-colors duration-300 group-hover:text-foreground">AI-powered candidate recommendations</p>
            <Button className="w-full rounded-2xl transition-all duration-300 hover:scale-105 hover:shadow-lg group-hover:bg-primary group-hover:text-primary-foreground">View Recommendations</Button>
          </CardContent>
        </Card>

        <Card className="card-gradient rounded-3xl border-border/40 transition-all duration-300 hover:scale-[1.02] hover:bg-gradient-to-br hover:from-background hover:to-accent/20 group">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 transition-colors duration-300 group-hover:text-primary">
              <Brain className="h-5 w-5 text-primary transition-transform duration-300 group-hover:scale-110" />
              Question Generator
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground transition-colors duration-300 group-hover:text-foreground">Generate assessment questions using AI</p>
            <Button className="w-full rounded-2xl transition-all duration-300 hover:scale-105 hover:shadow-lg group-hover:bg-primary group-hover:text-primary-foreground">Generate Questions</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
