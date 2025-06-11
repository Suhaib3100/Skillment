"use client"
import { ArrowRight, Star, Code, Zap, Shield } from "lucide-react"
import { AnimatedGradient } from "@/components/ui/aceternity/animated-gradient"
import { TextReveal } from "@/components/ui/aceternity/text-reveal"
import { Spotlight } from "@/components/ui/aceternity/spotlight"
import { CardHover } from "@/components/ui/aceternity/card-hover"
import { AnimatedTooltip } from "@/components/ui/aceternity/animated-tooltip"
import { AnimatedButton } from "@/components/ui/aceternity/animated-button"
import PlatformShowcase from "@/components/ui/aceternity/platform-showcase"
import { ModernNavbar } from "@/components/ui/aceternity/modern-navbar"
import { EnhancedPricing } from "@/components/ui/aceternity/enhanced-pricing"
import { MinimalistFooter } from "@/components/ui/aceternity/minimalist-footer"
import { ScrollStack } from "@/components/ui/aceternity/scroll-stack"
import { EnhancedHero } from "@/components/ui/aceternity/enhanced-hero"
import { EnhancedSecurity } from "@/components/ui/aceternity/enhanced-security"
import { PartnersSection } from "@/components/ui/aceternity/partners-section"
import { motion } from "framer-motion"

export default function LandingPage() {
  const testimonials = [
    {
      id: 1,
      name: "Dr. Sarah Chen",
      designation: "Stanford University",
      image: "/placeholder.svg?height=40&width=40",
    },
    {
      id: 2,
      name: "Mike Rodriguez",
      designation: "Lambda School",
      image: "/placeholder.svg?height=40&width=40",
    },
    {
      id: 3,
      name: "Emily Johnson",
      designation: "TechCorp Recruiting",
      image: "/placeholder.svg?height=40&width=40",
    },
  ]

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden">
      {/* Modern Navigation */}
      <ModernNavbar />

      {/* Enhanced Hero Section */}
      <EnhancedHero />

      {/* Platform Showcase Section */}
      <section id="platform" className="max-w-8xl mx-auto px-6 lg:px-12 xl:px-16 py-20 relative z-10">
        <div className="text-center mb-16 max-w-4xl mx-auto">
          <TextReveal className="text-4xl md:text-5xl font-bold mb-4">
            <h2>Experience the Future of Coding Assessments</h2>
          </TextReveal>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Discover how our AI-powered platform transforms the way you conduct and manage coding examinations
          </p>
        </div>

        <PlatformShowcase />
      </section>

      {/* Partners & Integrations Section */}
      <PartnersSection />

      {/* How it Works - Scroll Stack */}
      <section id="how-it-works" className="relative z-10">
        <ScrollStack />
      </section>

      {/* Enhanced Security Section */}
      <section id="security" className="relative z-10">
        <EnhancedSecurity />
      </section>

      {/* Try Online Compiler Section */}
      <section id="compiler" className="max-w-8xl mx-auto px-6 lg:px-12 xl:px-16 py-20 relative z-10">
        <div className="text-center mb-16 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-orange-500/20 to-red-500/20 rounded-full text-orange-400 text-sm font-medium border border-orange-500/30 mb-6"
          >
            <Code className="w-4 h-4 mr-2" />
            Try It Live
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold text-white mb-6"
          >
            Experience Our Online Compiler
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-xl text-gray-300 max-w-3xl mx-auto mb-8"
          >
            Test your coding skills with our advanced online compiler. Supports multiple languages with real-time
            execution and intelligent feedback.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <AnimatedButton colors={["#ea580c", "#dc2626", "#be185d"]} className="px-8 py-4 text-lg group">
              <a href="/compiler" className="flex items-center">
                Try Online Compiler
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </a>
            </AnimatedButton>
          </motion.div>
        </div>

        {/* Compiler Preview */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="relative max-w-6xl mx-auto"
        >
          <div className="bg-zinc-900/80 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <div className="flex space-x-2">
                <div className="w-3 h-3 bg-red-500 rounded-full" />
                <div className="w-3 h-3 bg-yellow-500 rounded-full" />
                <div className="w-3 h-3 bg-green-500 rounded-full" />
              </div>
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-400">Python</span>
                <div className="w-8 h-4 bg-orange-500 rounded-full relative">
                  <div className="w-3 h-3 bg-white rounded-full absolute right-0.5 top-0.5" />
                </div>
                <span className="text-sm text-gray-400">Java</span>
              </div>
              <div className="flex items-center space-x-2 text-green-400">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-sm">Ready</span>
              </div>
            </div>

            {/* Code Editor Preview */}
            <div className="grid lg:grid-cols-2 gap-0">
              <div className="p-6 bg-black/40">
                <div className="font-mono text-sm space-y-1">
                  <div className="flex">
                    <span className="text-gray-500 w-8">1</span>
                    <span className="text-purple-400">def</span>
                    <span className="text-white ml-2">fibonacci</span>
                    <span className="text-yellow-400">(n):</span>
                  </div>
                  <div className="flex">
                    <span className="text-gray-500 w-8">2</span>
                    <span className="text-white ml-4">if n &lt;= 1:</span>
                  </div>
                  <div className="flex">
                    <span className="text-gray-500 w-8">3</span>
                    <span className="text-purple-400 ml-8">return</span>
                    <span className="text-white ml-2">n</span>
                  </div>
                  <div className="flex">
                    <span className="text-gray-500 w-8">4</span>
                    <span className="text-purple-400 ml-4">return</span>
                    <span className="text-white ml-2">fibonacci(n-1) + fibonacci(n-2)</span>
                  </div>
                  <div className="flex">
                    <span className="text-gray-500 w-8">5</span>
                  </div>
                  <div className="flex">
                    <span className="text-gray-500 w-8">6</span>
                    <span className="text-blue-400">print</span>
                    <span className="text-white">(fibonacci(10))</span>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-black/60 border-l border-white/10">
                <div className="mb-4">
                  <h4 className="text-white font-medium mb-2">Output</h4>
                  <div className="bg-black/50 rounded-lg p-3 font-mono text-sm">
                    <div className="text-green-400">$ python main.py</div>
                    <div className="text-white">55</div>
                    <div className="text-gray-400 mt-2">
                      <span className="text-orange-400">⚡</span> Executed in 0.12s
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="text-center"
            >
              <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Real-time Execution</h3>
              <p className="text-gray-400 text-sm">
                Instant code compilation and execution with detailed performance metrics
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.7 }}
              className="text-center"
            >
              <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Code className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Multi-Language Support</h3>
              <p className="text-gray-400 text-sm">
                Python, Java, JavaScript, C++, and more with intelligent syntax highlighting
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.8 }}
              className="text-center"
            >
              <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Secure Environment</h3>
              <p className="text-gray-400 text-sm">
                Sandboxed execution environment with built-in security and resource limits
              </p>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Testimonials */}
      <section className="max-w-8xl mx-auto px-6 lg:px-12 xl:px-16 py-20 relative z-10">
        <div className="text-center mb-16">
          <TextReveal className="text-4xl md:text-5xl font-bold mb-4">
            <h2>Trusted by Leading Institutions</h2>
          </TextReveal>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            See what educators and recruiters say about CodeProctor
          </p>
        </div>

        <div className="flex justify-center mb-8">
          <AnimatedTooltip items={testimonials} />
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          <CardHover>
            <div className="bg-white/10 backdrop-blur-sm border-white/20 p-6 rounded-lg h-full">
              <div className="flex mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                ))}
              </div>
              <p className="text-gray-300 mb-4">
                "CodeProctor has revolutionized how we conduct coding assessments. The AI proctoring gives us confidence
                in exam integrity while the instant feedback helps our students learn faster."
              </p>
              <div className="flex items-center">
                <img
                  src="/placeholder.svg?height=40&width=40"
                  alt="Dr. Sarah Chen"
                  className="w-10 h-10 rounded-full mr-3"
                />
                <div>
                  <p className="font-semibold">Dr. Sarah Chen</p>
                  <p className="text-sm text-gray-400">Stanford University</p>
                </div>
              </div>
            </div>
          </CardHover>

          <CardHover>
            <div className="bg-white/10 backdrop-blur-sm border-white/20 p-6 rounded-lg h-full">
              <div className="flex mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                ))}
              </div>
              <p className="text-gray-300 mb-4">
                "The multi-language support and AI-generated test cases have saved us countless hours. Our bootcamp
                students love the immediate feedback and detailed analytics."
              </p>
              <div className="flex items-center">
                <img
                  src="/placeholder.svg?height=40&width=40"
                  alt="Mike Rodriguez"
                  className="w-10 h-10 rounded-full mr-3"
                />
                <div>
                  <p className="font-semibold">Mike Rodriguez</p>
                  <p className="text-sm text-gray-400">Lambda School</p>
                </div>
              </div>
            </div>
          </CardHover>

          <CardHover>
            <div className="bg-white/10 backdrop-blur-sm border-white/20 p-6 rounded-lg h-full">
              <div className="flex mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                ))}
              </div>
              <p className="text-gray-300 mb-4">
                "As a tech recruiter, CodeProctor has streamlined our technical screening process. The proctoring
                ensures candidate authenticity while the detailed reports help us make better hiring decisions."
              </p>
              <div className="flex items-center">
                <img
                  src="/placeholder.svg?height=40&width=40"
                  alt="Emily Johnson"
                  className="w-10 h-10 rounded-full mr-3"
                />
                <div>
                  <p className="font-semibold">Emily Johnson</p>
                  <p className="text-sm text-gray-400">TechCorp Recruiting</p>
                </div>
              </div>
            </div>
          </CardHover>
        </div>
      </section>

      {/* Enhanced Pricing */}
      <AnimatedGradient
        containerClassName="py-20"
        colors={["rgba(15, 32, 39, 0.8)", "rgba(32, 58, 67, 0.8)", "rgba(44, 83, 100, 0.8)"]}
        className="w-full h-full"
      >
        <section id="pricing" className="max-w-8xl mx-auto px-6 lg:px-12 xl:px-16 relative z-10">
          <div className="text-center mb-16">
            <TextReveal className="text-4xl md:text-5xl font-bold mb-4">
              <h2>Simple, Transparent Pricing</h2>
            </TextReveal>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Choose the plan that fits your institution's needs
            </p>
          </div>

          <EnhancedPricing />
        </section>
      </AnimatedGradient>

      {/* Final CTA */}
      <Spotlight className="max-w-8xl mx-auto px-6 lg:px-12 xl:px-16 py-20 text-center">
        <div className="max-w-5xl mx-auto">
          <TextReveal className="text-4xl md:text-5xl font-bold mb-6">
            <h2>Ready to Launch Your Coding Exams with AI?</h2>
          </TextReveal>
          <p className="text-xl text-gray-300 mb-8">
            Join thousands of educators and recruiters who trust Skillment for secure, efficient coding assessments.
          </p>
          <AnimatedButton colors={["#ea580c", "#dc2626", "#be185d"]} className="px-12 py-4 text-xl group">
            Start Your Free Trial
            <ArrowRight className="ml-2 w-6 h-6 group-hover:translate-x-1 transition-transform" />
          </AnimatedButton>
        </div>
      </Spotlight>

      {/* Minimalist Footer */}
      <MinimalistFooter />
    </div>
  )
}
