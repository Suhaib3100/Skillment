"use client"
import { forwardRef, useEffect, useRef, useImperativeHandle } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { Terminal, Copy, Check } from "lucide-react"
import { useState } from "react"

interface TerminalOutputProps {
  output: string
  error?: string
  isRunning: boolean
  input: string
  className?: string
}

export const TerminalOutput = forwardRef<HTMLDivElement, TerminalOutputProps>(
  ({ output, error, isRunning, input, className }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null)
    const [copied, setCopied] = useState(false)

    useImperativeHandle(ref, () => containerRef.current!)

    // Auto-scroll to bottom when output changes
    useEffect(() => {
      if (containerRef.current) {
        containerRef.current.scrollTop = containerRef.current.scrollHeight
      }
    }, [output, error, isRunning])

    const copyOutput = async () => {
      const textToCopy = error || output
      if (textToCopy) {
        await navigator.clipboard.writeText(textToCopy)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }
    }

    return (
      <div className={cn("h-full flex flex-col", className)}>
        {/* Terminal Header */}
        <div className="flex items-center justify-between p-3 border-b border-white/10 bg-zinc-800/50">
          <div className="flex items-center space-x-2">
            <Terminal className="w-4 h-4 text-green-400" />
            <span className="text-sm font-medium">Output</span>
            {isRunning && (
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse" />
                <span className="text-xs text-orange-400">Running</span>
              </div>
            )}
          </div>

          {(output || error) && (
            <button
              onClick={copyOutput}
              className="p-1 rounded hover:bg-white/10 transition-colors"
              title="Copy output"
            >
              {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-gray-400" />}
            </button>
          )}
        </div>

        {/* Terminal Content */}
        <div ref={containerRef} className="flex-1 p-4 font-mono text-sm overflow-y-auto bg-black/30">
          <AnimatePresence mode="wait">
            {isRunning ? (
              <motion.div
                key="running"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-2"
              >
                <div className="text-green-400">$ Running your code...</div>
                {input && <div className="text-blue-400">Input: {input}</div>}
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" />
                  <div
                    className="w-2 h-2 bg-orange-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0.1s" }}
                  />
                  <div
                    className="w-2 h-2 bg-orange-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  />
                </div>
              </motion.div>
            ) : error ? (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-2"
              >
                <div className="text-green-400">$ python main.py</div>
                {input && <div className="text-blue-400">Input: {input}</div>}
                <div className="text-red-400 whitespace-pre-wrap">{error}</div>
                <div className="text-red-400">Process exited with error code 1</div>
              </motion.div>
            ) : output ? (
              <motion.div
                key="output"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-2"
              >
                <div className="text-green-400">$ python main.py</div>
                {input && <div className="text-blue-400">Input: {input}</div>}
                <div className="text-white whitespace-pre-wrap">{output}</div>
                <div className="text-green-400">Process finished with exit code 0</div>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-gray-500 italic"
              >
                Output will appear here when you run your code...
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    )
  },
)

TerminalOutput.displayName = "TerminalOutput"
