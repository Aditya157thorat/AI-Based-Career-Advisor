"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl px-6 text-center">
        {/* TEXT */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="pt-36 md:pt-48"
        >
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Smarter Career Decisions,
            <br />
            <span className="gradient-title">Powered by AI.</span>
          </h1>

          <p className="text-xl text-white/70 max-w-2xl mx-auto leading-relaxed">
  Analyze your skills, explore the right roles, and confidently plan your career — all in one place.
</p>

        </motion.div>

        {/* CTA BUTTONS */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mt-10 flex flex-col sm:flex-row justify-center items-center gap-4"
        >
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Link href="/dashboard">
              <Button size="lg">Get Started</Button>
            </Link>
          </motion.div>

          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Link href="https://www.youtube.com/watch?v=UbXpRv5ApKA" target="_blank" rel="noopener noreferrer">
              <Button size="lg" variant="outline">
                Watch Demo
              </Button>
            </Link>
          </motion.div>
        </motion.div>

        {/* Subtle spacer for bottom breathing room */}
        <div className="h-16 md:h-20" />
      </div>
    </section>
  );
};

export default HeroSection;
