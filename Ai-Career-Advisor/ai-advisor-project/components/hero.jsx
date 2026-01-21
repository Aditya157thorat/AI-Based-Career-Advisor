"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAuth } from "@clerk/nextjs";
import { motion } from "framer-motion";

const HeroSection = () => {
  const { isSignedIn } = useAuth();
  const [showInfo, setShowInfo] = useState(false);

  return (
    <section className="relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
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
          {isSignedIn && (
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link href="/onboarding">
                <Button size="lg" className="px-12 py-6 text-lg">Get Started</Button>
              </Link>
            </motion.div>
          )}

          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="w-full sm:w-auto">
            <Link href="https://www.youtube.com/watch?v=UbXpRv5ApKA" target="_blank" rel="noopener noreferrer" className="block">
              <Button size="lg" variant="outline" className="w-full sm:w-auto px-12 py-6 text-lg">
                Watch Demo
              </Button>
            </Link>
          </motion.div>

          {!isSignedIn && (
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Button 
                size="lg" 
                variant="secondary"
                onClick={() => setShowInfo(!showInfo)}
                className="px-8 py-6 text-lg"
              >
                {showInfo ? "Hide Info" : "Learn More"}
              </Button>
            </motion.div>
          )}
        </motion.div>

        {/* INFO PANEL - BELOW BUTTONS, CENTER ALIGNED */}
        {!isSignedIn && showInfo && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mt-12 max-w-4xl mx-auto text-center"
          >
            <div className="space-y-6">
              <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-lg p-8">
                <h3 className="text-2xl font-bold mb-6 text-white">🚀 What's Inside?</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-start gap-3 text-left">
                    <span className="text-primary text-xl flex-shrink-0">✨</span>
                    <div>
                      <strong className="text-white block">Smart Career Profiling</strong>
                      <span className="text-white/80">Tell us about yourself, and watch AI unlock your hidden potential!</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 text-left">
                    <span className="text-primary text-xl flex-shrink-0">🎯</span>
                    <div>
                      <strong className="text-white block">Role Explorer</strong>
                      <span className="text-white/80">Discover 50+ industries and find positions that match your vibe.</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 text-left">
                    <span className="text-primary text-xl flex-shrink-0">🤖</span>
                    <div>
                      <strong className="text-white block">AI Career Matching</strong>
                      <span className="text-white/80">Get personalized recommendations tailored to your skills and dreams.</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 text-left">
                    <span className="text-primary text-xl flex-shrink-0">📝</span>
                    <div>
                      <strong className="text-white block">Resume Builder</strong>
                      <span className="text-white/80">Craft the perfect resume with AI-powered suggestions.</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 text-left">
                    <span className="text-primary text-xl flex-shrink-0">🎤</span>
                    <div>
                      <strong className="text-white block">Mock Interviews</strong>
                      <span className="text-white/80">Practice with AI and get real-time feedback to ace your interviews.</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 text-left">
                    <span className="text-primary text-xl flex-shrink-0">✍️</span>
                    <div>
                      <strong className="text-white block">Cover Letter Magic</strong>
                      <span className="text-white/80">Generate stunning cover letters in seconds!</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gradient-to-r from-primary/10 to-transparent border border-primary/20 rounded-lg p-4">
                <p className="text-white/70 text-sm">💡 <strong>Pro Tip:</strong> Watch our quick demo to see all these features in action!</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Subtle spacer for bottom breathing room */}
        <div className="h-16 md:h-20" />
      </div>
    </section>
  );
};

export default HeroSection;
