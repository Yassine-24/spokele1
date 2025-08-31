// src/pages/Landing.jsx
import { Link } from 'react-router-dom'
import { useCallback } from 'react'
import {
  BookOpen,
  Users,
  Cpu,
  Calendar,
  MessageCircle,
  CheckCircle2,
  Twitter,
  Github,
  Linkedin,
} from 'lucide-react'

export default function Landing() {
  // Smooth-scroll to the features section
  const handleLearnMore = useCallback(() => {
    const el = document.getElementById('features')
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }, [])

  return (
    <div className="w-full text-[#2b3a55]">
      {/* Navbar */}
      <nav className="fixed top-0 w-full bg-white/90 backdrop-blur-md shadow-sm z-30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-[#1e2a38]">
            Spokele
          </Link>
          <div className="hidden md:flex space-x-8">
            <button onClick={handleLearnMore} className="hover:text-[#88a175] transition">
              Features
            </button>
            <button
              onClick={() =>
                document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="hover:text-[#88a175] transition"
            >
              How It Works
            </button>
            <button
              onClick={() =>
                document.getElementById('testimonials')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="hover:text-[#88a175] transition"
            >
              Testimonials
            </button>
          </div>
          <div className="space-x-4">
            <Link
              to="/login"
              className="px-4 py-2 text-[#2b3a55] hover:text-white hover:bg-[#2b3a55] border border-[#2b3a55] rounded-full transition"
            >
              Log In
            </Link>
            <Link
              to="/signup"
              className="px-4 py-2 bg-[#2b3a55] text-white rounded-full hover:bg-[#1e2a38] transition"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-28 pb-16 bg-gradient-to-br from-[#fdf6ee] to-[#f4ebe3] text-center px-6">
        <h1 className="text-5xl md:text-6xl font-extrabold text-[#1e2a38] mb-4 leading-tight">
          Transform Classroom Discussion With Spokele
        </h1>
        <p className="text-lg md:text-xl max-w-3xl mx-auto mb-8">
          Inspire students with daily prompts, secure forums, and AI summaries that capture every key idea.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link
            to="/signup"
            className="px-8 py-4 bg-[#88a175] text-white rounded-full text-lg font-semibold hover:bg-[#6e8b5c] transition shadow-lg"
          >
            Get Started Free
          </Link>
          <button
            onClick={handleLearnMore}
            className="px-8 py-4 border-2 border-[#2b3a55] text-[#2b3a55] rounded-full text-lg font-semibold hover:bg-[#ececec] transition shadow-lg"
          >
            Learn More
          </button>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-16 bg-white px-6 text-center">
        <h2 className="text-4xl font-bold text-[#1e2a38] mb-12">Core Features</h2>
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10">
          {[
            {
              icon: <BookOpen size={48} className="text-[#88a175] mb-4 mx-auto" />,
              title: 'Daily Prompts',
              desc: 'Fresh, curriculum-aligned questions delivered each morning to spark lively discussion.',
            },
            {
              icon: <Users size={48} className="text-[#88a175] mb-4 mx-auto" />,
              title: 'Private Classrooms',
              desc: 'Secure, invite-only spaces where students can share ideas freely and safely.',
            },
            {
              icon: <Cpu size={48} className="text-[#88a175] mb-4 mx-auto" />,
              title: 'AI Summaries',
              desc: 'Instant, concise overviews of each discussion—perfect for quick review and reflection.',
            },
          ].map(({ icon, title, desc }, i) => (
            <div
              key={i}
              className="p-8 bg-[#f5f1e9] rounded-2xl shadow-md hover:shadow-xl transition"
            >
              {icon}
              <h3 className="text-2xl font-semibold text-[#2b3a55] mb-2">{title}</h3>
              <p className="text-[#555]">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 bg-[#f5f1e9] px-6 text-center">
        <h2 className="text-4xl font-bold text-[#1e2a38] mb-12">How It Works</h2>
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: <Calendar size={40} className="text-[#88a175] mb-4 mx-auto" />,
              step: 'Schedule Prompts',
              desc: 'Choose topics and timing—Spokele delivers them automatically each day.',
            },
            {
              icon: (
                <MessageCircle size={40} className="text-[#88a175] mb-4 mx-auto" />
              ),
              step: 'Foster Discussion',
              desc: 'Students respond, reply, and debate in a safe, collaborative space.',
            },
            {
              icon: (
                <CheckCircle2 size={40} className="text-[#88a175] mb-4 mx-auto" />
              ),
              step: 'Review Summaries',
              desc: 'AI-generated highlights help you capture the best ideas in seconds.',
            },
          ].map(({ icon, step, desc }, i) => (
            <div key={i} className="p-6">
              {icon}
              <h4 className="text-xl font-semibold text-[#2b3a55] mb-2">{step}</h4>
              <p className="text-[#555]">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-16 bg-white px-6 text-center">
        <h2 className="text-4xl font-bold text-[#1e2a38] mb-12">What Teachers Say</h2>
        <div className="max-w-3xl mx-auto space-y-12">
          <figure>
            <blockquote className="italic text-[#555] mx-4">
              “Spokele’s daily prompts transformed my classroom—students who never spoke up now share every day!”
            </blockquote>
            <figcaption className="mt-4 font-semibold text-[#2b3a55]">
              — Mrs. Rivera, 8th Grade Social Studies
            </figcaption>
          </figure>
          <figure>
            <blockquote className="italic text-[#555] mx-4">
              “The AI summaries save me hours of note-taking. I can focus on guiding discussion instead of writing it down.”
            </blockquote>
            <figcaption className="mt-4 font-semibold text-[#2b3a55]">
              — Mr. Patel, High School Science
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-gradient-to-tl from-[#f4ebe3] to-[#fdf6ee] text-center px-6">
        <h2 className="text-4xl md:text-5xl font-extrabold text-[#1e2a38] mb-6">
          Ready to Engage Your Students?
        </h2>
        <Link
          to="/signup"
          className="px-10 py-4 bg-[#88a175] text-white rounded-full text-xl font-semibold hover:bg-[#6e8b5c] transition shadow-lg"
        >
          Start Your Free Trial
        </Link>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-[#f9fafb] text-center px-6">
        <div className="flex justify-center space-x-6 mb-4 text-[#777]">
          <Twitter size={20} className="hover:text-[#1da1f2] transition" />
          <Linkedin size={20} className="hover:text-[#0a66c2] transition" />
          <Github size={20} className="hover:text-[#333] transition" />
        </div>
        <p className="text-sm text-[#777]">
          &copy; {new Date().getFullYear()} Spokele. All rights reserved.
        </p>
      </footer>
    </div>
  )
}
