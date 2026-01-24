"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAuth } from "@clerk/nextjs";
import { motion } from "framer-motion";
import { useOnboarding } from "@/hooks/useOnboarding";
import {
  Briefcase,
  Target,
  Brain,
  FileText,
  Headphones,
  PenTool,
} from "lucide-react";

const HeroSection = () => {
  const { isSignedIn } = useAuth();
  const { isOnboarded, loading } = useOnboarding();
  const [showInfo, setShowInfo] = useState(false);

  // Don't show any CTA while loading onboarding status
  if (loading) {
    return (
      <section className="relative">
        {/* Ambient background glow */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-0 h-[800px] w-[600px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute left-1/2 top-0 h-[1000px] w-[800px] -translate-x-1/2 rounded-full bg-gradient-to-b from-primary/8 via-primary/5 to-transparent blur-3xl" />
          <div className="absolute left-1/2 top-0 h-[120vh] w-[1000px] -translate-x-1/2 rounded-full bg-gradient-to-b from-transparent via-primary/3 to-transparent blur-3xl" />
        </div>

        <div className="mx-auto max-w-7xl px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="pt-36 md:pt-48 text-center"
          >
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              Smarter Career Decisions,
              <br />
              <span className="gradient-title">Powered by AI.</span>
            </h1>

            <p className="text-xl text-white/70 max-w-3xl mx-auto leading-relaxed mt-6">
              Analyze your skills, explore the right roles, and confidently plan your career — all in one place.
            </p>
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative">
      {/* Ambient background glow */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[800px] w-[600px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute left-1/2 top-0 h-[1000px] w-[800px] -translate-x-1/2 rounded-full bg-gradient-to-b from-primary/8 via-primary/5 to-transparent blur-3xl" />
        <div className="absolute left-1/2 top-0 h-[120vh] w-[1000px] -translate-x-1/2 rounded-full bg-gradient-to-b from-transparent via-primary/3 to-transparent blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl px-6">
        {/* CENTER HEADING - FULL WIDTH */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="pt-36 md:pt-48 text-center"
        >
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Smarter Career Decisions,
            <br />
            <span className="gradient-title">Powered by AI.</span>
          </h1>

          <p className="text-xl text-white/70 max-w-3xl mx-auto leading-relaxed mt-6">
            Analyze your skills, explore the right roles, and confidently plan your career — all in one place.
          </p>
        </motion.div>

        {/* CENTER BUTTONS */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mt-10 flex flex-col sm:flex-row justify-center items-center gap-4"
        >
          {/* Logged-out users: Show Login/Sign Up */}
          {!isSignedIn && (
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link href="/sign-up">
                <Button 
                  size="lg" 
                  className="px-12 py-6 text-lg"
                >
                  Get Started
                </Button>
              </Link>
            </motion.div>
          )}

          {/* Logged-in but NOT onboarded: Show Get Started -> Onboarding */}
          {isSignedIn && !isOnboarded && (
            <>
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Link href="/onboarding">
                  <Button size="lg" className="px-12 py-6 text-lg">Get Started</Button>
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Button 
                  size="lg" 
                  variant="secondary"
                  onClick={() => setShowInfo(!showInfo)}
                  className="px-8 py-6 text-lg"
                >
                  {showInfo ? "Hide Information" : "Learn More"}
                </Button>
              </motion.div>
            </>
          )}

          {/* Logged-in AND onboarded: NO Get Started button */}
          {isSignedIn && isOnboarded && (
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link href="/dashboard">
                <Button 
                  size="lg" 
                  variant="outline"
                  className="px-8 py-6 text-lg"
                >
                  Go to Dashboard
                </Button>
              </Link>
            </motion.div>
          )}
        </motion.div>

        {/* INFO PANEL - BELOW BUTTONS, CENTER ALIGNED */}
        {isSignedIn && !isOnboarded && showInfo && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mt-8 max-w-4xl mx-auto text-center"
          >
            <div className="space-y-6">
              <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-lg p-8">
                <h3 className="text-2xl font-bold mb-6 text-white">What's Inside?</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-start gap-3 text-left">
                    <Briefcase className="text-primary w-6 h-6 flex-shrink-0 mt-1" />
                    <div>
                      <strong className="text-white block">Smart Career Profiling</strong>
                      <span className="text-white/80">Tell us about yourself, and watch AI unlock your hidden potential!</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 text-left">
                    <Target className="text-primary w-6 h-6 flex-shrink-0 mt-1" />
                    <div>
                      <strong className="text-white block">Role Explorer</strong>
                      <span className="text-white/80">Discover 50+ industries and find positions that match your vibe.</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 text-left">
                    <Brain className="text-primary w-6 h-6 flex-shrink-0 mt-1" />
                    <div>
                      <strong className="text-white block">AI Career Matching</strong>
                      <span className="text-white/80">Get personalized recommendations tailored to your skills and dreams.</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 text-left">
                    <FileText className="text-primary w-6 h-6 flex-shrink-0 mt-1" />
                    <div>
                      <strong className="text-white block">Resume Builder</strong>
                      <span className="text-white/80">Craft the perfect resume with AI-powered suggestions.</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 text-left">
                    <Headphones className="text-primary w-6 h-6 flex-shrink-0 mt-1" />
                    <div>
                      <strong className="text-white block">Mock Interviews</strong>
                      <span className="text-white/80">Practice with AI and get real-time feedback to ace your interviews.</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 text-left">
                    <PenTool className="text-primary w-6 h-6 flex-shrink-0 mt-1" />
                    <div>
                      <strong className="text-white block">Cover Letter Magic</strong>
                      <span className="text-white/80">Generate stunning cover letters in seconds!</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Subtle spacer for bottom breathing room */}
        <div className="h-6 md:h-8" />
      </div>
    </section>
  );
};

export default HeroSection;
