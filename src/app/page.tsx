'use client';

import React from 'react';
import Link from 'next/link';
import {
  Mic,
  Hand,
  Smile,
  BookOpen,
  Brain,
  Zap,
  ArrowRight,
  CheckCircle,
  Users,
  Award,
  Globe,
  Play
} from 'lucide-react';
import { Button, FeatureCard } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';

// ============================================
// Landing Page
// ============================================

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-900 overflow-x-hidden">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800">
        <div className="container-app flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">LearnAI</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-slate-400 hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="text-slate-400 hover:text-white transition-colors">How It Works</a>
            <a href="#testimonials" className="text-slate-400 hover:text-white transition-colors">Testimonials</a>
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <Link href="/dashboard">
                <Button variant="primary">Go to Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link href="/auth/login">
                  <Button variant="ghost">Sign In</Button>
                </Link>
                <Link href="/auth/register">
                  <Button variant="primary">Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4">
        {/* Background effects */}
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />

        <div className="container-app relative">
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 mb-8">
              <span className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
              <span className="text-sm text-violet-400">Powered by Gemini AI</span>
            </div>

            {/* Heading */}
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Learn Without
              <span className="gradient-text block">Boundaries</span>
            </h1>

            {/* Subtitle */}
            <p className="text-xl text-slate-400 mb-8 max-w-2xl mx-auto leading-relaxed">
              An AI-powered multimodal learning assistant designed specifically for
              deaf and mute students. Transform how you learn with voice, sign language,
              and emotion-aware teaching.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
              <Link href={user ? "/dashboard" : "/auth/register"}>
                <Button
                  variant="primary"
                  size="lg"
                  rightIcon={<ArrowRight className="w-5 h-5" />}
                  className="w-full sm:w-auto"
                >
                  Start Learning Free
                </Button>
              </Link>
              <Button
                variant="outline"
                size="lg"
                leftIcon={<Play className="w-5 h-5" />}
                className="w-full sm:w-auto"
              >
                Watch Demo
              </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 max-w-lg mx-auto">
              <div className="text-center">
                <p className="text-3xl font-bold text-white">10K+</p>
                <p className="text-sm text-slate-400">Students</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-white">50+</p>
                <p className="text-sm text-slate-400">Lessons</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-white">98%</p>
                <p className="text-sm text-slate-400">Satisfaction</p>
              </div>
            </div>
          </div>

          {/* Hero Image/Preview */}
          <div className="mt-16 relative">
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent z-10" />
            <div className="bg-slate-800/50 rounded-2xl border border-slate-700 p-4 backdrop-blur-sm max-w-5xl mx-auto">
              <div className="bg-slate-900 rounded-xl p-8 aspect-video flex items-center justify-center">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 mb-4">
                    <Brain className="w-10 h-10 text-white" />
                  </div>
                  <p className="text-xl font-semibold text-white mb-2">Interactive Dashboard Preview</p>
                  <p className="text-slate-400">Sign in to experience the full platform</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4">
        <div className="container-app">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">
              Powerful Features for
              <span className="gradient-text"> Accessible Learning</span>
            </h2>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">
              Our AI-powered platform adapts to your unique learning style with
              multimodal interaction and real-time feedback.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard
              icon={<Mic className="w-6 h-6 text-white" />}
              title="Voice to Text"
              description="Convert spoken audio to text in real-time using Gemini Speech API. Supports multiple regional languages with keyword explanations."
              gradient="from-blue-500 to-cyan-600"
            />
            <FeatureCard
              icon={<Hand className="w-6 h-6 text-white" />}
              title="Sign Language Analysis"
              description="Upload images or videos of sign language gestures. Our AI analyzes and translates them to text and speech."
              gradient="from-emerald-500 to-green-600"
            />
            <FeatureCard
              icon={<Smile className="w-6 h-6 text-white" />}
              title="Emotion Monitoring"
              description="Real-time facial expression analysis detects confusion or disengagement, triggering adaptive explanations."
              gradient="from-amber-500 to-orange-600"
            />
            <FeatureCard
              icon={<BookOpen className="w-6 h-6 text-white" />}
              title="Interactive Tutorials"
              description="Learn sign language alphabets, common gestures, and sentences with gamified quizzes and rewards."
              gradient="from-pink-500 to-rose-600"
            />
            <FeatureCard
              icon={<Brain className="w-6 h-6 text-white" />}
              title="AI Explanation Engine"
              description="When you don't understand, Gemini re-explains using simpler language, images, and animations."
              gradient="from-violet-500 to-purple-600"
            />
            <FeatureCard
              icon={<Globe className="w-6 h-6 text-white" />}
              title="Multi-language Support"
              description="Learn in your preferred regional language with translations and localized content support."
              gradient="from-indigo-500 to-blue-600"
            />
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 px-4 bg-slate-800/30">
        <div className="container-app">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">
              How It Works
            </h2>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">
              Get started in minutes with our simple onboarding process.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              {
                step: '01',
                title: 'Create Account',
                description: 'Sign up and set your learning preferences, accessibility options, and language.'
              },
              {
                step: '02',
                title: 'Choose Module',
                description: 'Select from voice learning, sign language, tutorials, or enable emotion monitoring.'
              },
              {
                step: '03',
                title: 'Start Learning',
                description: 'Interact with AI-powered lessons that adapt to your understanding level.'
              }
            ].map((item, index) => (
              <div key={index} className="relative">
                {index < 2 && (
                  <div className="hidden md:block absolute top-12 left-full w-full h-0.5 bg-gradient-to-r from-violet-500 to-transparent" />
                )}
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-24 h-24 rounded-2xl bg-slate-800 border border-slate-700 mb-6">
                    <span className="text-3xl font-bold gradient-text">{item.step}</span>
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">{item.title}</h3>
                  <p className="text-slate-400">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 px-4">
        <div className="container-app">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">
              Loved by Students
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                quote: "This platform changed how I learn. The emotion detection feature helps me get simpler explanations when I'm confused.",
                name: "Sarah M.",
                role: "Student"
              },
              {
                quote: "The sign language analysis is incredibly accurate. I can practice and get instant feedback on my gestures.",
                name: "Rahul K.",
                role: "Learner"
              },
              {
                quote: "Finally, an educational tool that understands accessibility. The voice-to-text feature is a game changer.",
                name: "Emily L.",
                role: "Educator"
              }
            ].map((testimonial, index) => (
              <div
                key={index}
                className="p-6 rounded-2xl bg-slate-800/50 border border-slate-700 backdrop-blur-sm"
              >
                <p className="text-slate-300 mb-6 leading-relaxed">"{testimonial.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                    <Users className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-white">{testimonial.name}</p>
                    <p className="text-sm text-slate-400">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="container-app">
          <div className="relative rounded-3xl bg-gradient-to-r from-violet-600 to-indigo-600 p-12 overflow-hidden">
            <div className="absolute inset-0 bg-grid opacity-20" />
            <div className="relative text-center">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Ready to Transform Your Learning?
              </h2>
              <p className="text-lg text-violet-100 mb-8 max-w-xl mx-auto">
                Join thousands of students already using our AI-powered platform.
                Start your journey today.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href={user ? "/dashboard" : "/auth/register"}>
                  <Button
                    variant="secondary"
                    size="lg"
                    rightIcon={<ArrowRight className="w-5 h-5" />}
                  >
                    Get Started Free
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-slate-800">
        <div className="container-app">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-white">LearnAI</span>
            </div>

            <div className="flex items-center gap-6 text-slate-400">
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <a href="#" className="hover:text-white transition-colors">Terms</a>
              <a href="#" className="hover:text-white transition-colors">Contact</a>
              <a href="#" className="hover:text-white transition-colors">Help</a>
            </div>

            <p className="text-slate-500 text-sm">
              © 2024 LearnAI. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
