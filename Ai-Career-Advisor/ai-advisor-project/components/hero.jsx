"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { motion } from "framer-motion";

const HeroSection = () => {
  const imageRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      const imageElement = imageRef.current;
      if (!imageElement) return;

      if (window.scrollY > 100) {
        imageElement.classList.add("scrolled");
      } else {
        imageElement.classList.remove("scrolled");
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <section className="relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl px-6 text-center">
        {/* TEXT */}
        <motion.div
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="pt-36 md:pt-48"
        >
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Smarter Career Decisions,
            <br />
            <span className="gradient-title">Powered by AI.</span>
          </h1>

          <p className="mx-auto mt-6 text-lg text-muted-foreground max-w-xl">
            Analyze skills, explore roles, and plan your future — all in one
            place.
          </p>
        </motion.div>

        {/* CTA BUTTONS */}
        <motion.div
          initial={false}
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
            <Link href="https://www.youtube.com/watch?v=UbXpRv5ApKA" target="_blank">
              <Button size="lg" variant="outline">
                YT Reference
              </Button>
            </Link>
          </motion.div>
        </motion.div>

        {/* BANNER IMAGE */}
        <motion.div
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="hero-image-wrapper mt-6 md:mt-3 relative mx-auto max-w-[92%] md:max-w-5xl"
        >
          {/* Gradient overlay (no ref here) */}
          <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-background via-background/40 to-transparent" />

          <Image
            ref={imageRef}
            src="/banner1.jpg"
            width={1280}
            height={720}
            alt="AI Career Banner"
            priority
            suppressHydrationWarning
            className="hero-image mx-auto rounded-lg border shadow-2xl shadow-primary/15 transition-transform duration-300 hover:-translate-y-1"
          />
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
