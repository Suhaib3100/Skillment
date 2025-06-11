"use client"
import { useState, useEffect, useRef, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import {
  Play,
  Square,
  Download,
  Share2,
  Settings,
  Sun,
  Moon,
  RotateCcw,
  History,
  FileText,
  Plus,
  X,
  Clock,
  MemoryStick,
  Zap,
  Check,
  AlertCircle,
  Info,
  Terminal,
  Code2,
  Maximize2,
  Minimize2,
} from "lucide-react"
import { ModernNavbar } from "@/components/ui/aceternity/modern-navbar"
import { MinimalistFooter } from "@/components/ui/aceternity/minimalist-footer"
import { AnimatedButton } from "@/components/ui/aceternity/animated-button"
import { CodeEditor } from "./code-editor"
import { TerminalOutput } from "./terminal-output"
import { SnippetLibrary } from "./snippet-library"
import { VersionHistory } from "./version-history"
import { ShareDialog } from "./share-dialog"

interface CodeFile {
  id: string
  name: string
  content: string
  language: string
}

interface ExecutionResult {
  output: string
  error?: string
  executionTime: number
  memoryUsage: number
  status: "success" | "error" | "timeout"
}

interface VersionEntry {
  id: string
  timestamp: Date
  content: string
  description: string
}

export default function OnlineCompiler() {
  // Core state
  const [language, setLanguage] = useState<"python" | "java" | "javascript" | "cpp">("python")
  const [files, setFiles] = useState<CodeFile[]>([
    {
      id: "main",
      name: "main.py",
      content: `# Welcome to Skillment Online Compiler
def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)

# Test the function
number = int(input("Enter a number: "))
result = fibonacci(number)
print(f"Fibonacci of {number} is {result}")`,
      language: "python",
    },
  ])
  const [activeFileId, setActiveFileId] = useState("main")
  const [input, setInput] = useState("10")
  const [output, setOutput] = useState("")
  const [isRunning, setIsRunning] = useState(false)
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null)

  // UI state
  const [isDarkMode, setIsDarkMode] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showSnippets, setShowSnippets] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [showShare, setShowShare] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [fontSize, setFontSize] = useState(14)
  const [autoSave, setAutoSave] = useState(true)
  const [notifications, setNotifications] = useState<
    Array<{ id: string; type: "success" | "error" | "info"; message: string }>
  >([])

  // Advanced features
  const [versions, setVersions] = useState<VersionEntry[]>([])
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [isCollaborative, setIsCollaborative] = useState(false)
  const [collaborators, setCollaborators] = useState<string[]>([])

  // Refs
  const editorRef = useRef<any>(null)
  const terminalRef = useRef<HTMLDivElement>(null)
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout>()

  // Get active file
  const activeFile = files.find((f) => f.id === activeFileId) || files[0]

  // Language configurations
  const languageConfigs = {
    python: { extension: "py", name: "Python", icon: "🐍" },
    java: { extension: "java", name: "Java", icon: "☕" },
    javascript: { extension: "js", name: "JavaScript", icon: "🟨" },
    cpp: { extension: "cpp", name: "C++", icon: "⚡" },
  }

  // Auto-save functionality
  const saveToLocalStorage = useCallback(() => {
    if (autoSave) {
      const saveData = {
        files,
        activeFileId,
        input,
        language,
        timestamp: new Date().toISOString(),
      }
      localStorage.setItem("skillment-compiler-session", JSON.stringify(saveData))
      setLastSaved(new Date())

      // Add to version history
      const newVersion: VersionEntry = {
        id: Date.now().toString(),
        timestamp: new Date(),
        content: activeFile.content,
        description: `Auto-save: ${activeFile.name}`,
      }
      setVersions((prev) => [newVersion, ...prev.slice(0, 49)]) // Keep last 50 versions
    }
  }, [files, activeFileId, input, language, autoSave, activeFile])

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("skillment-compiler-session")
    if (saved) {
      try {
        const data = JSON.parse(saved)
        setFiles(data.files || files)
        setActiveFileId(data.activeFileId || "main")
        setInput(data.input || "")
        setLanguage(data.language || "python")
        setLastSaved(new Date(data.timestamp))

        showNotification("Session restored from auto-save", "info")
      } catch (error) {
        console.error("Failed to restore session:", error)
      }
    }
  }, [])

  // Auto-save on changes
  useEffect(() => {
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current)
    }

    autoSaveTimeoutRef.current = setTimeout(() => {
      saveToLocalStorage()
    }, 2000) // Save after 2 seconds of inactivity

    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current)
      }
    }
  }, [saveToLocalStorage])

  // Notification system
  const showNotification = (message: string, type: "success" | "error" | "info" = "info") => {
    const id = Date.now().toString()
    setNotifications((prev) => [...prev, { id, type, message }])

    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id))
    }, 5000)
  }

  // Language change handler
  const handleLanguageChange = (newLanguage: typeof language) => {
    setLanguage(newLanguage)
    const config = languageConfigs[newLanguage]

    // Update file extensions
    const updatedFiles = files.map((file) => ({
      ...file,
      name: file.name.replace(/\.[^.]+$/, `.${config.extension}`),
      language: newLanguage,
    }))
    setFiles(updatedFiles)

    showNotification(`Switched to ${config.name}`, "success")
  }

  // File management
  const addNewFile = () => {
    const config = languageConfigs[language]
    const newFile: CodeFile = {
      id: Date.now().toString(),
      name: `file${files.length + 1}.${config.extension}`,
      content: getDefaultContent(language),
      language,
    }
    setFiles((prev) => [...prev, newFile])
    setActiveFileId(newFile.id)
    showNotification(`Created ${newFile.name}`, "success")
  }

  const closeFile = (fileId: string) => {
    if (files.length === 1) {
      showNotification("Cannot close the last file", "error")
      return
    }

    const fileIndex = files.findIndex((f) => f.id === fileId)
    setFiles((prev) => prev.filter((f) => f.id !== fileId))

    if (activeFileId === fileId) {
      const newActiveIndex = fileIndex > 0 ? fileIndex - 1 : 0
      setActiveFileId(files[newActiveIndex]?.id || files[0]?.id)
    }
  }

  const updateFileContent = (content: string) => {
    setFiles((prev) => prev.map((file) => (file.id === activeFileId ? { ...file, content } : file)))
  }

  const renameFile = (fileId: string, newName: string) => {
    setFiles((prev) => prev.map((file) => (file.id === fileId ? { ...file, name: newName } : file)))
  }

  // Code execution
  const runCode = async () => {
    setIsRunning(true)
    setOutput("")
    setExecutionResult(null)

    try {
      // Simulate code execution (replace with actual API call)
      const startTime = Date.now()

      // Mock execution delay
      await new Promise((resolve) => setTimeout(resolve, 1000 + Math.random() * 2000))

      const executionTime = Date.now() - startTime
      const mockResult: ExecutionResult = {
        output: `Input: ${input}\nFibonacci of ${input} is 55\n\nExecution completed successfully.`,
        executionTime,
        memoryUsage: Math.floor(Math.random() * 50) + 10, // Mock memory usage
        status: "success",
      }

      setOutput(mockResult.output)
      setExecutionResult(mockResult)
      showNotification("Code executed successfully", "success")
    } catch (error) {
      const errorResult: ExecutionResult = {
        output: "",
        error: "Runtime error: Something went wrong",
        executionTime: 0,
        memoryUsage: 0,
        status: "error",
      }
      setExecutionResult(errorResult)
      showNotification("Execution failed", "error")
    } finally {
      setIsRunning(false)
    }
  }

  // Utility functions
  const getDefaultContent = (lang: string) => {
    const templates = {
      python: `# Python code
print("Hello, World!")`,
      java: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}`,
      javascript: `// JavaScript code
console.log("Hello, World!");`,
      cpp: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    return 0;
}`,
    }
    return templates[lang] || templates.python
  }

  const downloadFiles = () => {
    if (files.length === 1) {
      // Download single file
      const file = files[0]
      const blob = new Blob([file.content], { type: "text/plain" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = file.name
      a.click()
      URL.revokeObjectURL(url)
    } else {
      // Download as zip (simplified - would need JSZip in real implementation)
      showNotification("Multi-file download coming soon", "info")
    }
  }

  const shareCode = () => {
    setShowShare(true)
  }

  const clearCode = () => {
    updateFileContent(getDefaultContent(language))
    setInput("")
    setOutput("")
    setExecutionResult(null)
    showNotification("Code cleared", "info")
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case "Enter":
            e.preventDefault()
            runCode()
            break
          case "s":
            e.preventDefault()
            saveToLocalStorage()
            showNotification("Saved manually", "success")
            break
          case "n":
            e.preventDefault()
            addNewFile()
            break
          case "/":
            e.preventDefault()
            setShowSnippets(true)
            break
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  return (
    <div
      className={cn(
        "min-h-screen transition-colors duration-300",
        isDarkMode ? "bg-black text-white" : "bg-white text-black",
      )}
    >
      <ModernNavbar />

      {/* Notifications */}
      <div className="fixed top-20 right-4 z-50 space-y-2">
        <AnimatePresence>
          {notifications.map((notification) => (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100 }}
              className={cn(
                "px-4 py-3 rounded-lg shadow-lg backdrop-blur-sm border flex items-center space-x-2",
                notification.type === "success" && "bg-green-500/20 border-green-500/30 text-green-400",
                notification.type === "error" && "bg-red-500/20 border-red-500/30 text-red-400",
                notification.type === "info" && "bg-blue-500/20 border-blue-500/30 text-blue-400",
              )}
            >
              {notification.type === "success" && <Check className="w-4 h-4" />}
              {notification.type === "error" && <AlertCircle className="w-4 h-4" />}
              {notification.type === "info" && <Info className="w-4 h-4" />}
              <span className="text-sm">{notification.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="pt-24 pb-8">
        <div className="max-w-8xl mx-auto px-4 lg:px-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold">Online Compiler</h1>
              {lastSaved && <span className="text-sm text-gray-400">Last saved: {lastSaved.toLocaleTimeString()}</span>}
            </div>

            <div className="flex items-center space-x-2">
              {/* Language Selector */}
              <div className="relative">
                <select
                  value={language}
                  onChange={(e) => handleLanguageChange(e.target.value as typeof language)}
                  className="bg-zinc-800 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                >
                  <option value="python">🐍 Python</option>
                  <option value="java">☕ Java</option>
                  <option value="javascript">🟨 JavaScript</option>
                  <option value="cpp">⚡ C++</option>
                </select>
              </div>

              {/* Theme Toggle */}
              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="p-2 rounded-lg bg-zinc-800 border border-white/10 hover:bg-zinc-700 transition-colors"
              >
                {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              {/* Fullscreen Toggle */}
              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="p-2 rounded-lg bg-zinc-800 border border-white/10 hover:bg-zinc-700 transition-colors"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              {/* Settings */}
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="p-2 rounded-lg bg-zinc-800 border border-white/10 hover:bg-zinc-700 transition-colors"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Main Layout */}
          <div
            className={cn(
              "grid gap-6 transition-all duration-300",
              isFullscreen ? "h-[calc(100vh-200px)]" : "h-[800px]",
            )}
          >
            <div className="grid lg:grid-cols-3 gap-6 h-full">
              {/* Left Panel - Code Editor */}
              <div className="lg:col-span-2 flex flex-col">
                {/* File Tabs */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2 overflow-x-auto">
                    {files.map((file) => (
                      <div
                        key={file.id}
                        className={cn(
                          "flex items-center space-x-2 px-3 py-2 rounded-lg border cursor-pointer transition-colors",
                          activeFileId === file.id
                            ? "bg-orange-500/20 border-orange-500/30 text-orange-400"
                            : "bg-zinc-800 border-white/10 hover:bg-zinc-700",
                        )}
                        onClick={() => setActiveFileId(file.id)}
                      >
                        <FileText className="w-4 h-4" />
                        <span className="text-sm whitespace-nowrap">{file.name}</span>
                        {files.length > 1 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              closeFile(file.id)
                            }}
                            className="hover:text-red-400 transition-colors"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      onClick={addNewFile}
                      className="p-2 rounded-lg bg-zinc-800 border border-white/10 hover:bg-zinc-700 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setShowSnippets(true)}
                      className="p-2 rounded-lg bg-zinc-800 border border-white/10 hover:bg-zinc-700 transition-colors"
                      title="Code Snippets (Ctrl+/)"
                    >
                      <Code2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setShowHistory(true)}
                      className="p-2 rounded-lg bg-zinc-800 border border-white/10 hover:bg-zinc-700 transition-colors"
                      title="Version History"
                    >
                      <History className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Code Editor */}
                <div className="flex-1 bg-zinc-900 rounded-lg border border-white/10 overflow-hidden">
                  <CodeEditor
                    ref={editorRef}
                    value={activeFile.content}
                    onChange={updateFileContent}
                    language={language}
                    theme={isDarkMode ? "dark" : "light"}
                    fontSize={fontSize}
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center space-x-2">
                    <AnimatedButton
                      onClick={runCode}
                      disabled={isRunning}
                      colors={["#ea580c", "#dc2626", "#be185d"]}
                      className="px-6 py-3 group"
                    >
                      {isRunning ? (
                        <>
                          <Square className="w-4 h-4 mr-2" />
                          Running...
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 mr-2" />
                          Run Code
                        </>
                      )}
                    </AnimatedButton>

                    <button
                      onClick={clearCode}
                      className="px-4 py-2 bg-zinc-800 border border-white/10 rounded-lg hover:bg-zinc-700 transition-colors flex items-center space-x-2"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Clear</span>
                    </button>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={shareCode}
                      className="px-4 py-2 bg-zinc-800 border border-white/10 rounded-lg hover:bg-zinc-700 transition-colors flex items-center space-x-2"
                    >
                      <Share2 className="w-4 h-4" />
                      <span>Share</span>
                    </button>

                    <button
                      onClick={downloadFiles}
                      className="px-4 py-2 bg-zinc-800 border border-white/10 rounded-lg hover:bg-zinc-700 transition-colors flex items-center space-x-2"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>

                {/* Execution Metrics */}
                {executionResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 grid grid-cols-3 gap-4"
                  >
                    <div className="bg-zinc-800/50 rounded-lg p-3 flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-blue-400" />
                      <div>
                        <div className="text-sm text-gray-400">Execution Time</div>
                        <div className="font-medium">{executionResult.executionTime}ms</div>
                      </div>
                    </div>
                    <div className="bg-zinc-800/50 rounded-lg p-3 flex items-center space-x-2">
                      <MemoryStick className="w-4 h-4 text-green-400" />
                      <div>
                        <div className="text-sm text-gray-400">Memory Usage</div>
                        <div className="font-medium">{executionResult.memoryUsage}MB</div>
                      </div>
                    </div>
                    <div className="bg-zinc-800/50 rounded-lg p-3 flex items-center space-x-2">
                      <Zap className="w-4 h-4 text-orange-400" />
                      <div>
                        <div className="text-sm text-gray-400">Status</div>
                        <div
                          className={cn(
                            "font-medium capitalize",
                            executionResult.status === "success" ? "text-green-400" : "text-red-400",
                          )}
                        >
                          {executionResult.status}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Right Panel - Input/Output */}
              <div className="flex flex-col space-y-6">
                {/* Input Section */}
                <div className="bg-zinc-900 rounded-lg border border-white/10 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium flex items-center space-x-2">
                      <Terminal className="w-4 h-4" />
                      <span>Input</span>
                    </h3>
                    <button onClick={() => setInput("")} className="text-gray-400 hover:text-white transition-colors">
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Enter input for your program..."
                    className="w-full h-24 bg-black/50 border border-white/10 rounded-lg p-3 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500/50 resize-none font-mono text-sm"
                  />
                </div>

                {/* Output Section */}
                <div className="flex-1 bg-zinc-900 rounded-lg border border-white/10 overflow-hidden">
                  <TerminalOutput
                    ref={terminalRef}
                    output={output}
                    error={executionResult?.error}
                    isRunning={isRunning}
                    input={input}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Keyboard Shortcuts Help */}
          <div className="mt-6 text-center">
            <div className="inline-flex items-center space-x-4 text-sm text-gray-400">
              <span>
                <kbd className="px-2 py-1 bg-zinc-800 rounded">Ctrl+Enter</kbd> Run
              </span>
              <span>
                <kbd className="px-2 py-1 bg-zinc-800 rounded">Ctrl+S</kbd> Save
              </span>
              <span>
                <kbd className="px-2 py-1 bg-zinc-800 rounded">Ctrl+N</kbd> New File
              </span>
              <span>
                <kbd className="px-2 py-1 bg-zinc-800 rounded">Ctrl+/</kbd> Snippets
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <SnippetLibrary
        isOpen={showSnippets}
        onClose={() => setShowSnippets(false)}
        language={language}
        onInsert={(snippet) => {
          updateFileContent(activeFile.content + "\n\n" + snippet)
          setShowSnippets(false)
        }}
      />

      <VersionHistory
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        versions={versions}
        onRestore={(version) => {
          updateFileContent(version.content)
          setShowHistory(false)
          showNotification(`Restored version from ${version.timestamp.toLocaleString()}`, "success")
        }}
      />

      <ShareDialog
        isOpen={showShare}
        onClose={() => setShowShare(false)}
        code={activeFile.content}
        input={input}
        language={language}
      />

      <MinimalistFooter />
    </div>
  )
}
