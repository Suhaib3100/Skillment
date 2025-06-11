"use client"
import { motion, AnimatePresence } from "framer-motion"
import { X, History, RotateCcw, Clock } from "lucide-react"

interface VersionEntry {
  id: string
  timestamp: Date
  content: string
  description: string
}

interface VersionHistoryProps {
  isOpen: boolean
  onClose: () => void
  versions: VersionEntry[]
  onRestore: (version: VersionEntry) => void
}

export const VersionHistory = ({ isOpen, onClose, versions, onRestore }: VersionHistoryProps) => {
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
            className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <div className="flex items-center space-x-3">
                <History className="w-6 h-6 text-orange-400" />
                <h2 className="text-xl font-bold text-white">Version History</h2>
              </div>
              <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto max-h-96">
              {versions.length === 0 ? (
                <div className="text-center text-gray-400 py-8">
                  <History className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No version history available</p>
                  <p className="text-sm mt-2">Versions will appear here as you make changes</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {versions.map((version, index) => (
                    <motion.div
                      key={version.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="bg-black/30 border border-white/10 rounded-lg p-4 hover:bg-black/50 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <Clock className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-400">{version.timestamp.toLocaleString()}</span>
                          </div>
                          <h3 className="font-medium text-white">{version.description}</h3>
                        </div>
                        <button
                          onClick={() => onRestore(version)}
                          className="px-3 py-1 bg-orange-500/20 text-orange-400 border border-orange-500/30 rounded-lg hover:bg-orange-500/30 transition-colors text-sm flex items-center space-x-1"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Restore</span>
                        </button>
                      </div>

                      <div className="bg-black/50 rounded-lg p-3 font-mono text-sm text-gray-300 overflow-x-auto max-h-32">
                        <pre className="whitespace-pre-wrap">{version.content.slice(0, 200)}...</pre>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
