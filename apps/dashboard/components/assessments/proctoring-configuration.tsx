"use client"

import { Shield, Monitor, AlertTriangle, Camera, Lock, User, Settings, Eye, EyeOff, Zap, Clock, Database } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface ProctoringConfigurationProps {
  config: any
  onConfigChange: (config: any) => void
  enabled: boolean
  onEnabledChange: (enabled: boolean) => void
}

export function ProctoringConfiguration({
  config,
  onConfigChange,
  enabled,
  onEnabledChange,
}: ProctoringConfigurationProps) {
  const updateConfig = (key: string, value: any) => {
    onConfigChange({ ...config, [key]: value })
  }

  const proctoringFeatures = [
    {
      key: "webcamMonitoring",
      title: "Webcam Monitoring",
      description: "Continuously monitor candidate through webcam",
      icon: Camera,
      level: "high",
      color: "from-red-500/20 to-red-600/20",
      iconColor: "text-red-400",
      hoverColor: "hover:from-red-500/10 hover:to-red-600/10",
    },
    {
      key: "screenRecording",
      title: "Screen Recording",
      description: "Record candidate's screen during the assessment",
      icon: Monitor,
      level: "high",
      color: "from-orange-500/20 to-orange-600/20",
      iconColor: "text-orange-400",
      hoverColor: "hover:from-orange-500/10 hover:to-orange-600/10",
    },
    {
      key: "tabSwitchDetection",
      title: "Tab Switch Detection",
      description: "Detect when candidate switches browser tabs",
      icon: AlertTriangle,
      level: "medium",
      color: "from-amber-500/20 to-amber-600/20",
      iconColor: "text-amber-400",
      hoverColor: "hover:from-amber-500/10 hover:to-amber-600/10",
    },
    {
      key: "copyPasteDetection",
      title: "Copy/Paste Detection",
      description: "Monitor clipboard activities during assessment",
      icon: Settings,
      level: "medium",
      color: "from-blue-500/20 to-blue-600/20",
      iconColor: "text-blue-400",
      hoverColor: "hover:from-blue-500/10 hover:to-blue-600/10",
    },
    {
      key: "rightClickDisable",
      title: "Right Click Disable",
      description: "Disable right-click context menu",
      icon: Lock,
      level: "low",
      color: "from-emerald-500/20 to-emerald-600/20",
      iconColor: "text-emerald-400",
      hoverColor: "hover:from-emerald-500/10 hover:to-emerald-600/10",
    },
    {
      key: "fullscreenMode",
      title: "Fullscreen Mode",
      description: "Force assessment to run in fullscreen",
      icon: Monitor,
      level: "medium",
      color: "from-purple-500/20 to-purple-600/20",
      iconColor: "text-purple-400",
      hoverColor: "hover:from-purple-500/10 hover:to-purple-600/10",
    },
    {
      key: "idVerification",
      title: "ID Verification",
      description: "Verify candidate identity before starting",
      icon: User,
      level: "high",
      color: "from-indigo-500/20 to-indigo-600/20",
      iconColor: "text-indigo-400",
      hoverColor: "hover:from-indigo-500/10 hover:to-indigo-600/10",
    },
    {
      key: "environmentCheck",
      title: "Environment Check",
      description: "Check candidate's testing environment",
      icon: Shield,
      level: "medium",
      color: "from-cyan-500/20 to-cyan-600/20",
      iconColor: "text-cyan-400",
      hoverColor: "hover:from-cyan-500/10 hover:to-cyan-600/10",
    },
  ]

  const getLevelColor = (level: string) => {
    switch (level) {
      case "high":
        return "bg-red-500/20 text-red-400 border-red-500/30 hover:bg-red-500/30 hover:scale-105"
      case "medium":
        return "bg-amber-500/20 text-amber-400 border-amber-500/30 hover:bg-amber-500/30 hover:scale-105"
      case "low":
        return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/30 hover:scale-105"
      default:
        return "bg-slate-500/20 text-slate-400 border-slate-500/30 hover:bg-slate-500/30 hover:scale-105"
    }
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/40 flex items-center justify-center animate-pulse">
            <Shield className="h-6 w-6 text-primary" />
          </div>
          <h2 className="text-3xl font-bold text-foreground">Proctoring Configuration</h2>
        </div>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Configure monitoring and security features for your assessment. Choose the level of supervision that best fits your needs.
        </p>
      </div>

      {/* Master Toggle */}
      <Card className="card-gradient rounded-3xl border-border/40 group relative overflow-hidden transition-all duration-500 hover:scale-[1.02] hover:border-primary/30">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 delay-100"></div>
        <CardContent className="p-8 relative z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-primary/20 to-primary/40 flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-lg">
                <Shield className="h-8 w-8 text-primary group-hover:scale-110 transition-transform duration-300" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors duration-300 flex items-center gap-2">
                  {enabled ? <Eye className="h-5 w-5 text-green-400" /> : <EyeOff className="h-5 w-5 text-muted-foreground" />}
                  Enable Proctoring
                </h3>
                <p className="text-muted-foreground group-hover:text-primary/80 transition-colors duration-300 max-w-md">
                  Turn on monitoring and anti-cheating features for this assessment. {enabled ? "Proctoring is currently active." : "Click to enable proctoring features."}
                </p>
                {enabled && (
                  <div className="flex items-center gap-2 text-sm text-green-400 animate-fade-in">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span>Active</span>
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-sm font-medium text-muted-foreground">Status</div>
                <div className={`text-lg font-bold ${enabled ? 'text-green-400' : 'text-muted-foreground'}`}>
                  {enabled ? 'Enabled' : 'Disabled'}
                </div>
              </div>
              <Switch 
                checked={enabled} 
                onCheckedChange={onEnabledChange} 
                className="group-hover:scale-110 transition-all duration-300 data-[state=checked]:bg-primary data-[state=checked]:shadow-lg data-[state=checked]:shadow-primary/25" 
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {enabled && (
        <div className="space-y-8 animate-slide-in-up">
          <Alert className="rounded-2xl border-amber-500/30 bg-gradient-to-r from-amber-500/10 to-orange-500/10 group hover:scale-[1.02] transition-all duration-300">
            <AlertTriangle className="h-5 w-5 text-amber-400 group-hover:scale-110 transition-transform duration-300" />
            <AlertDescription className="text-amber-400 group-hover:text-amber-300 transition-colors duration-300">
              <strong>Important:</strong> Proctoring features require candidate consent and may affect user experience. Ensure compliance with privacy regulations and inform candidates about monitoring activities.
            </AlertDescription>
          </Alert>

          {/* Monitoring Features */}
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h3 className="text-2xl font-bold text-foreground flex items-center justify-center gap-2">
                <Monitor className="h-6 w-6 text-primary" />
                Monitoring Features
              </h3>
              <p className="text-muted-foreground">Configure individual monitoring capabilities</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {proctoringFeatures.map((feature, index) => (
                <Card 
                  key={feature.key} 
                  className={`card-gradient rounded-3xl border-border/40 group relative overflow-hidden transition-all duration-500 hover:scale-[1.03] hover:border-primary/30 animate-fade-in`}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className={`absolute inset-0 bg-gradient-to-r ${feature.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.hoverColor} opacity-0 group-hover:opacity-100 transition-opacity duration-700 delay-100`}></div>
                  <CardContent className="p-6 relative z-10">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-lg`}>
                          <feature.icon className={`h-6 w-6 ${feature.iconColor} group-hover:scale-110 transition-transform duration-300`} />
                        </div>
                        <div className="space-y-1">
                          <h4 className="font-bold text-foreground group-hover:text-primary transition-colors duration-300 text-lg">{feature.title}</h4>
                          <p className="text-sm text-muted-foreground group-hover:text-primary/80 transition-colors duration-300">{feature.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge className={`rounded-xl border text-xs font-medium transition-all duration-300 group-hover:scale-110 ${getLevelColor(feature.level)}`}>
                          {feature.level}
                        </Badge>
                        <Switch
                          checked={config[feature.key]}
                          onCheckedChange={(checked) => updateConfig(feature.key, checked)}
                          className="group-hover:scale-110 transition-all duration-300 data-[state=checked]:bg-primary data-[state=checked]:shadow-lg data-[state=checked]:shadow-primary/25"
                        />
                      </div>
                    </div>
                    
                    {/* Feature Status Indicator */}
                    <div className="flex items-center justify-between pt-4 border-t border-border/20">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${config[feature.key] ? 'bg-green-400 animate-pulse' : 'bg-muted-foreground'}`}></div>
                        <span className={`text-xs font-medium ${config[feature.key] ? 'text-green-400' : 'text-muted-foreground'}`}>
                          {config[feature.key] ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {feature.level === 'high' ? 'Critical' : feature.level === 'medium' ? 'Important' : 'Optional'}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Advanced Settings */}
          <Card className="card-gradient rounded-3xl border-border/40 group relative overflow-hidden transition-all duration-500 hover:scale-[1.01] hover:border-primary/30">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <CardHeader className="relative z-10">
              <CardTitle className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors duration-300 flex items-center gap-3">
                <Settings className="h-6 w-6 text-primary group-hover:rotate-180 transition-transform duration-500" />
                Advanced Proctoring Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-8 relative z-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6 p-6 rounded-2xl bg-gradient-to-br from-blue-500/5 to-blue-600/5 border border-blue-500/20 group hover:scale-[1.02] transition-all duration-300">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-2xl bg-blue-500/20 flex items-center justify-center group-hover:scale-110 transition-all duration-300">
                      <AlertTriangle className="h-5 w-5 text-blue-400" />
                    </div>
                    <div>
                      <Label className="text-lg font-semibold text-foreground group-hover:text-blue-400 transition-colors duration-300">Suspicious Activity Threshold</Label>
                      <p className="text-sm text-muted-foreground group-hover:text-blue-400/80 transition-colors duration-300">Number of violations before flagging candidate</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <Slider
                      value={[config.suspiciousActivityThreshold]}
                      onValueChange={([value]) => updateConfig("suspiciousActivityThreshold", value)}
                      max={10}
                      min={1}
                      step={1}
                      className="w-full group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Lock className="h-3 w-3" />
                        1 (Strict)
                      </span>
                      <span className="font-bold text-primary bg-primary/10 px-3 py-1 rounded-lg">
                        {config.suspiciousActivityThreshold} violations
                      </span>
                      <span className="flex items-center gap-1">
                        <Shield className="h-3 w-3" />
                        10 (Lenient)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-6 p-6 rounded-2xl bg-gradient-to-br from-amber-500/5 to-amber-600/5 border border-amber-500/20 group hover:scale-[1.02] transition-all duration-300">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-2xl bg-amber-500/20 flex items-center justify-center group-hover:scale-110 transition-all duration-300">
                      <AlertTriangle className="h-5 w-5 text-amber-400" />
                    </div>
                    <div>
                      <Label className="text-lg font-semibold text-foreground group-hover:text-amber-400 transition-colors duration-300">Warning Before Flagging</Label>
                      <p className="text-sm text-muted-foreground group-hover:text-amber-400/80 transition-colors duration-300">Show warning before marking as suspicious</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={config.warningBeforeFlagging}
                        onCheckedChange={(checked) => updateConfig("warningBeforeFlagging", checked)}
                        className="group-hover:scale-110 transition-all duration-300 data-[state=checked]:bg-amber-500 data-[state=checked]:shadow-lg data-[state=checked]:shadow-amber-500/25"
                      />
                      <Label className="text-sm font-medium group-hover:text-amber-400 transition-colors duration-300">Enable warnings</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${config.warningBeforeFlagging ? 'bg-amber-400 animate-pulse' : 'bg-muted-foreground'}`}></div>
                      <span className={`text-xs font-medium ${config.warningBeforeFlagging ? 'text-amber-400' : 'text-muted-foreground'}`}>
                        {config.warningBeforeFlagging ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <Separator className="my-8" />

              <div className="space-y-6">
                <h4 className="text-xl font-bold text-foreground flex items-center gap-3">
                  <Camera className="h-5 w-5 text-primary" />
                  Recording Settings
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3 p-4 rounded-2xl bg-gradient-to-br from-purple-500/5 to-purple-600/5 border border-purple-500/20 group hover:scale-[1.02] transition-all duration-300">
                    <Label className="text-sm font-semibold text-foreground group-hover:text-purple-400 transition-colors duration-300">Video Quality</Label>
                    <Select defaultValue="medium">
                      <SelectTrigger className="rounded-2xl group-hover:scale-105 transition-transform duration-300">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl">
                        <SelectItem value="low">Low (480p)</SelectItem>
                        <SelectItem value="medium">Medium (720p)</SelectItem>
                        <SelectItem value="high">High (1080p)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3 p-4 rounded-2xl bg-gradient-to-br from-green-500/5 to-green-600/5 border border-green-500/20 group hover:scale-[1.02] transition-all duration-300">
                    <Label className="text-sm font-semibold text-foreground group-hover:text-green-400 transition-colors duration-300">Recording Frequency</Label>
                    <Select defaultValue="continuous">
                      <SelectTrigger className="rounded-2xl group-hover:scale-105 transition-transform duration-300">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl">
                        <SelectItem value="continuous">Continuous</SelectItem>
                        <SelectItem value="periodic">Every 30 seconds</SelectItem>
                        <SelectItem value="triggered">On suspicious activity</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <h4 className="text-xl font-bold text-foreground flex items-center gap-3">
                  <Database className="h-5 w-5 text-primary" />
                  Data Retention
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3 p-4 rounded-2xl bg-gradient-to-br from-cyan-500/5 to-cyan-600/5 border border-cyan-500/20 group hover:scale-[1.02] transition-all duration-300">
                    <Label className="text-sm font-semibold text-foreground group-hover:text-cyan-400 transition-colors duration-300">Keep Recordings For</Label>
                    <Select defaultValue="30">
                      <SelectTrigger className="rounded-2xl group-hover:scale-105 transition-transform duration-300">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl">
                        <SelectItem value="7">7 days</SelectItem>
                        <SelectItem value="30">30 days</SelectItem>
                        <SelectItem value="90">90 days</SelectItem>
                        <SelectItem value="365">1 year</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3 p-4 rounded-2xl bg-gradient-to-br from-orange-500/5 to-orange-600/5 border border-orange-500/20 group hover:scale-[1.02] transition-all duration-300">
                    <Label className="text-sm font-semibold text-foreground group-hover:text-orange-400 transition-colors duration-300">Auto-delete After</Label>
                    <Select defaultValue="review">
                      <SelectTrigger className="rounded-2xl group-hover:scale-105 transition-transform duration-300">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl">
                        <SelectItem value="immediate">Immediate</SelectItem>
                        <SelectItem value="review">After review</SelectItem>
                        <SelectItem value="retention">Retention period</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
