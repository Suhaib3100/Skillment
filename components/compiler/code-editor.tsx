"use client"
import { forwardRef, useEffect, useRef, useImperativeHandle } from "react"
import type React from "react"

import { cn } from "@/lib/utils"

interface CodeEditorProps {
  value: string
  onChange: (value: string) => void
  language: string
  theme: "light" | "dark"
  fontSize: number
  className?: string
}

export const CodeEditor = forwardRef<any, CodeEditorProps>(
  ({ value, onChange, language, theme, fontSize, className }, ref) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null)
    const lineNumbersRef = useRef<HTMLDivElement>(null)

    useImperativeHandle(ref, () => ({
      focus: () => textareaRef.current?.focus(),
      getSelection: () => textareaRef.current?.selectionStart,
    }))

    // Update line numbers
    useEffect(() => {
      if (lineNumbersRef.current) {
        const lines = value.split("\n").length
        const lineNumbers = Array.from({ length: lines }, (_, i) => i + 1)
        lineNumbersRef.current.innerHTML = lineNumbers.map((num) => `<div class="leading-6">${num}</div>`).join("")
      }
    }, [value])

    // Handle tab key
    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Tab") {
        e.preventDefault()
        const textarea = e.currentTarget
        const start = textarea.selectionStart
        const end = textarea.selectionEnd
        const newValue = value.substring(0, start) + "  " + value.substring(end)
        onChange(newValue)

        // Set cursor position after the inserted spaces
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = start + 2
        }, 0)
      }
    }

    // Auto-indent on Enter
    const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter") {
        const textarea = e.currentTarget
        const start = textarea.selectionStart
        const lines = value.substring(0, start).split("\n")
        const currentLine = lines[lines.length - 1]
        const indent = currentLine.match(/^\s*/)?.[0] || ""

        // Add extra indent for certain patterns
        let extraIndent = ""
        if (currentLine.trim().endsWith(":") || currentLine.trim().endsWith("{")) {
          extraIndent = "  "
        }

        setTimeout(() => {
          const newValue = value.substring(0, start) + "\n" + indent + extraIndent + value.substring(start)
          onChange(newValue)
          textarea.selectionStart = textarea.selectionEnd = start + 1 + indent.length + extraIndent.length
        }, 0)
      }
    }

    return (
      <div className={cn("relative h-full flex", className)}>
        {/* Line Numbers */}
        <div
          ref={lineNumbersRef}
          className="bg-zinc-800/50 text-gray-500 text-right pr-4 pl-2 py-4 font-mono text-sm select-none border-r border-white/10"
          style={{ fontSize: `${fontSize}px` }}
        />

        {/* Code Editor */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onKeyPress={handleKeyPress}
            className={cn(
              "w-full h-full bg-transparent text-white font-mono resize-none outline-none p-4 leading-6",
              "placeholder:text-gray-500 selection:bg-orange-500/30",
            )}
            style={{ fontSize: `${fontSize}px` }}
            placeholder={`Write your ${language} code here...`}
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
          />

          {/* Syntax highlighting overlay would go here in a real implementation */}
        </div>
      </div>
    )
  },
)

CodeEditor.displayName = "CodeEditor"
