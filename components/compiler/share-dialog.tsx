"use client"
import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Share2, Copy, Check, Link } from "lucide-react"
import { AnimatedButton } from "@/components/ui/aceternity/animated-button"

interface ShareDialogProps {
  isOpen: boolean
  onClose: () => void
  code: string
  input: string
  language: string
}

export const ShareDialog = ({ isOpen, onClose, code, input, language }: ShareDialogProps) => {
  const [shareUrl, setShareUrl] = useState("")
  const [copied, setCopied] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)

  const generateShareUrl = async () => {
    setIsGenerating(true)

    // Simulate API call to generate share URL
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const shareData = {
      code,
      input,
      language,
      timestamp: Date.now(),
    }

    // In a real implementation, this would be sent to your backend
    const encodedData = btoa(JSON.stringify(shareData))
    const url = `${window.location.origin}/compiler/shared/${encodedData}`

    setShareUrl(url)
    setIsGenerating(false)
  }

  const copyUrl = async () => {
    if (shareUrl) {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <div className="flex items-center space-x-3">
                <Share2 className="w-6 h-6 text-orange-400" />
                <h2 className="text-xl font-bold text-white">Share Code</h2>
              </div>
              <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              <div className="text-center">
                <p className="text-gray-300 mb-4">Generate a shareable link for your code and input</p>

                {!shareUrl ? (
                  <AnimatedButton
                    onClick={generateShareUrl}
                    disabled={isGenerating}
                    colors={["#ea580c", "#dc2626", "#be185d"]}
                    className="w-full py-3"
                  >
                    {isGenerating ? "Generating..." : "Generate Share Link"}
                  </AnimatedButton>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-black/50 border border-white/10 rounded-lg p-3">
                      <div className="flex items-center space-x-2 mb-2">
                        <Link className="w-4 h-4 text-orange-400" />
                        <span className="text-sm text-gray-400">Share URL</span>
                      </div>
                      <div className="font-mono text-sm text-white break-all">{shareUrl}</div>
                    </div>

                    <button
                      onClick={copyUrl}
                      className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-zinc-800 border border-white/10 rounded-lg hover:bg-zinc-700 transition-colors"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4 text-green-400" />
                          <span className="text-green-400">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copy Link</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              <div className="border-t border-white/10 pt-4">
                <h3 className="font-medium text-white mb-3">What's included:</h3>
                <div className="space-y-2 text-sm text-gray-400">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-orange-400 rounded-full" />
                    <span>Your {language} code</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-orange-400 rounded-full" />
                    <span>Input data</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-orange-400 rounded-full" />
                    <span>Language settings</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
