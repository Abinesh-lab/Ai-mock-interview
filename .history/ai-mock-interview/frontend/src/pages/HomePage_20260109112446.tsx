import React from 'react'
import { Link } from 'react-router-dom'
import { useAppSelector } from '../hooks/useRedux'
import { Zap, Users, BarChart3, Smile } from 'lucide-react'

function HomePage() {
  const { isAuthenticated } = useAppSelector((state) => state.auth)

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="text-center py-12">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          Master Your Interview Skills with AI
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Experience realistic mock interviews with AI-powered evaluation, real-time
          feedback, and comprehensive performance analytics.
        </p>
        {!isAuthenticated ? (
          <Link
            to="/register"
            className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-4 rounded-lg font-bold text-lg transition-all"
          >
            Get Started Free
          </Link>
        ) : (
          <Link
            to="/dashboard"
            className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-4 rounded-lg font-bold text-lg transition-all"
          >
            Start Interview
          </Link>
        )}
      </section>

      {/* Features Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <FeatureCard
          icon={<Zap className="w-8 h-8" />}
          title="Real-Time Video & Audio"
          description="High-quality streaming with automatic speech recognition and facial analysis"
        />
        <FeatureCard
          icon={<Smile className="w-8 h-8" />}
          title="AI Interviewer"
          description="Intelligent questions adapted to your skill level with natural conversations"
        />
        <FeatureCard
          icon={<BarChart3 className="w-8 h-8" />}
          title="Detailed Analytics"
          description="Comprehensive scoring on technical skills, communication, and confidence"
        />
        <FeatureCard
          icon={<Users className="w-8 h-8" />}
          title="Multiple Roles"
          description="Java, Full Stack, MERN, Data Analytics, and more interview simulations"
        />
      </section>

      {/* How It Works */}
      <section className="glass rounded-lg p-8 space-y-8">
        <h2 className="text-3xl font-bold text-center">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <StepCard step={1} title="Choose Your Role" description="Select the job role and difficulty level for your interview" />
          <StepCard step={2} title="Take the Interview" description="Interact with the AI interviewer through video and voice" />
          <StepCard step={3} title="Get Feedback" description="Receive detailed performance report and personalized tips" />
        </div>
      </section>

      {/* Testimonials */}
      <section className="space-y-8">
        <h2 className="text-3xl font-bold text-center">What Users Say</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <TestimonialCard
            name="Sarah Johnson"
            role="Software Engineer"
            quote="AI Mock Interview helped me prepare for my dream job. The real-time feedback was invaluable!"
            rating={5}
          />
          <TestimonialCard
            name="Mike Chen"
            role="Data Analyst"
            quote="The detailed analytics showed exactly what I needed to improve. Got the job!"
            rating={5}
          />
          <TestimonialCard
            name="Emma Davis"
            role="Full Stack Developer"
            quote="Realistic interviews and amazing feedback. Worth every penny!"
            rating={5}
          />
        </div>
      </section>

      {/* CTA Section */}
      {!isAuthenticated && (
        <section className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-12 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Ready to Ace Your Interview?</h2>
          <p className="text-lg mb-8 opacity-90">Join thousands of successful candidates</p>
          <Link
            to="/register"
            className="inline-block bg-white hover:bg-gray-100 text-blue-600 px-8 py-3 rounded-lg font-bold transition-all"
          >
            Create Free Account
          </Link>
        </section>
      )}
    </div>
  )
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="glass rounded-lg p-6 space-y-4 hover:shadow-lg transition-shadow">
      <div className="text-blue-600">{icon}</div>
      <h3 className="font-bold text-lg">{title}</h3>
      <p className="text-gray-600 text-sm">{description}</p>
    </div>
  )
}

function StepCard({
  step,
  title,
  description,
}: {
  step: number
  title: string
  description: string
}) {
  return (
    <div className="text-center space-y-4">
      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 text-white rounded-full flex items-center justify-center mx-auto font-bold text-lg">
        {step}
      </div>
      <h3 className="font-bold text-lg">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  )
}

function TestimonialCard({
  name,
  role,
  quote,
  rating,
}: {
  name: string
  role: string
  quote: string
  rating: number
}) {
  return (
    <div className="glass rounded-lg p-6 space-y-4">
      <div className="flex gap-1">
        {[...Array(rating)].map((_, i) => (
          <span key={i} className="text-yellow-400">
            ★
          </span>
        ))}
      </div>
      <p className="text-gray-700 italic">"{quote}"</p>
      <div>
        <p className="font-bold">{name}</p>
        <p className="text-sm text-gray-600">{role}</p>
      </div>
    </div>
  )
}

export default HomePage
