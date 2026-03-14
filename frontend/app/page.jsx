'use client';



import React, { useState, useEffect } from "react";

import Link from "next/link";

import { useRouter } from "next/navigation";

import { motion } from "framer-motion";

import { Button } from "@/components/ui/button";

import { Card, CardContent } from "@/components/ui/card";

import HeroSection from "@/components/hero";

import { useAuth } from "@clerk/nextjs";

import Image from "next/image";



import { features } from "@/data/features";

import { testimonial } from "@/data/testimonial";

import { howItWorks } from "@/data/howItWorks";

import FAQSection from "@/components/faq-section";

import ToolCard from "@/components/tool-card";

import { 
  FileText, 
  PenBox, 
  GraduationCap, 
  Lightbulb,
  Search,
  Mail,
  Mic
} from "lucide-react";



export default function LandingPage() {

  const { isSignedIn } = useAuth();

  const router = useRouter();

  // Auto-clean manual hashes
  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(null, "", "/");
    }
  }, []);

  const handleExploreClick = () => {
    const section = document.getElementById("tools");
    
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
      
      setTimeout(() => {
        router.replace("/");
      }, 400);
    }
  };



  return (

    <>

      <div className="grid-background" />



      {/* Hero */}

      <HeroSection />



      {/* AI Career Tools Section */}

      <section id="tools" className="w-full py-20 md:py-32 relative border-t border-[rgba(255,255,255,0.06)]">

        <div className="container mx-auto px-4 md:px-6">

          {/* Section Title */}

          <div className="text-center max-w-4xl mx-auto mb-16">

            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">

              Powerful AI Career Tools

            </h2>

            <p className="text-xl text-[rgba(255,255,255,0.7)] leading-relaxed">

              Everything you need to prepare for your next opportunity

            </p>

          </div>



          {/* Tools Grid */}

          <div className="tools-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">

            <ToolCard

              title="Resume Builder"

              description="Create a professional resume using AI assistance"

              link="/resume"

              icon={<FileText className="w-8 h-8 text-primary" />}

              delay={0.1}

            />

            <ToolCard

              title="Cover Letter Generator"

              description="Generate tailored cover letters instantly"

              link="/cover-letter"

              icon={<PenBox className="w-8 h-8 text-primary" />}

              delay={0.2}

            />

            <ToolCard

              title="Interview Prep"

              description="Practice AI-generated interview questions"

              link="/interview"

              icon={<GraduationCap className="w-8 h-8 text-primary" />}

              delay={0.3}

            />

            <ToolCard

              title="Career Match"

              description="Discover careers that match your skills"

              link="/career-match"

              icon={<Lightbulb className="w-8 h-8 text-primary" />}

              delay={0.4}

            />

          </div>

        </div>

      </section>



      {/* How AIvise Helps You Section */}

      <section className="w-full py-20 md:py-32 bg-muted/50 border-t border-[rgba(255,255,255,0.06)]">

        <div className="container mx-auto px-4 md:px-6">

          <div className="text-center max-w-4xl mx-auto mb-16">

            <h2 className="text-3xl md:text-4xl font-bold mb-4">

              How AIvise Helps You

            </h2>

            <p className="text-muted-foreground text-lg">

              Your AI-powered career preparation journey

            </p>

          </div>



          {/* Journey Timeline */}

          <div className="journey-steps flex items-center justify-center gap-5 md:gap-8 mt-12 overflow-x-auto pb-4">

            <motion.div

              initial={{ opacity: 0, y: 20 }}

              animate={{ opacity: 1, y: 0 }}

              transition={{ duration: 0.5, delay: 0.1 }}

              whileHover={{ 

                translateY: -3,

                opacity: 1,

                transition: { duration: 0.2 }

              }}

              className="step flex flex-col items-center font-medium text-sm opacity-90 hover:opacity-100 transition-all duration-200 cursor-pointer min-w-[100px] p-4"

            >

              <div className="icon-wrapper w-[44px] h-[44px] flex items-center justify-center rounded-full bg-[rgba(255,255,255,0.05)] mb-3 transition-all duration-200 hover:scale-110">

                <Search size={26} strokeWidth={1.8} className="text-[rgba(255,255,255,0.85)] transition-all duration-200 group-hover:text-[#7c8cff]" />

              </div>

              <p className="text-white text-center">Discover Careers</p>

            </motion.div>



            <div className="line h-[2px] w-12 md:w-20 bg-[rgba(255,255,255,0.15)] flex-shrink-0"></div>



            <motion.div

              initial={{ opacity: 0, y: 20 }}

              animate={{ opacity: 1, y: 0 }}

              transition={{ duration: 0.5, delay: 0.2 }}

              whileHover={{ 

                translateY: -3,

                opacity: 1,

                transition: { duration: 0.2 }

              }}

              className="step flex flex-col items-center font-medium text-sm opacity-90 hover:opacity-100 transition-all duration-200 cursor-pointer min-w-[100px] p-4"

            >

              <div className="icon-wrapper w-[44px] h-[44px] flex items-center justify-center rounded-full bg-[rgba(255,255,255,0.05)] mb-3 transition-all duration-200 hover:scale-110">

                <FileText size={26} strokeWidth={1.8} className="text-[rgba(255,255,255,0.85)] transition-all duration-200 group-hover:text-[#7c8cff]" />

              </div>

              <p className="text-white text-center">Build Resume</p>

            </motion.div>



            <div className="line h-[2px] w-12 md:w-20 bg-[rgba(255,255,255,0.15)] flex-shrink-0"></div>



            <motion.div

              initial={{ opacity: 0, y: 20 }}

              animate={{ opacity: 1, y: 0 }}

              transition={{ duration: 0.5, delay: 0.3 }}

              whileHover={{ 

                translateY: -3,

                opacity: 1,

                transition: { duration: 0.2 }

              }}

              className="step flex flex-col items-center font-medium text-sm opacity-90 hover:opacity-100 transition-all duration-200 cursor-pointer min-w-[100px] p-4"

            >

              <div className="icon-wrapper w-[44px] h-[44px] flex items-center justify-center rounded-full bg-[rgba(255,255,255,0.05)] mb-3 transition-all duration-200 hover:scale-110">

                <Mail size={26} strokeWidth={1.8} className="text-[rgba(255,255,255,0.85)] transition-all duration-200 group-hover:text-[#7c8cff]" />

              </div>

              <p className="text-white text-center">Cover Letter</p>

            </motion.div>



            <div className="line h-[2px] w-12 md:w-20 bg-[rgba(255,255,255,0.15)] flex-shrink-0"></div>



            <motion.div

              initial={{ opacity: 0, y: 20 }}

              animate={{ opacity: 1, y: 0 }}

              transition={{ duration: 0.5, delay: 0.4 }}

              whileHover={{ 

                translateY: -3,

                opacity: 1,

                transition: { duration: 0.2 }

              }}

              className="step flex flex-col items-center font-medium text-sm opacity-90 hover:opacity-100 transition-all duration-200 cursor-pointer min-w-[100px] p-4"

            >

              <div className="icon-wrapper w-[44px] h-[44px] flex items-center justify-center rounded-full bg-[rgba(255,255,255,0.05)] mb-3 transition-all duration-200 hover:scale-110">

                <Mic size={26} strokeWidth={1.8} className="text-[rgba(255,255,255,0.85)] transition-all duration-200 group-hover:text-[#7c8cff]" />

              </div>

              <p className="text-white text-center">Interview Prep</p>

            </motion.div>

          </div>

        </div>

      </section>



      {/* Features */}

      <section className="w-full py-20 md:py-32 lg:py-40 border-t border-[rgba(255,255,255,0.06)]">

        <div className="container mx-auto px-4 md:px-6">

          <h2 className="text-3xl font-bold tracking-tight text-center mb-12">

            Powerful Features for Your Career Growth

          </h2>



          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">

            {features.map((feature, index) => (

              <Card

                key={index}

                className="border hover:border-primary transition-colors"

              >

                <CardContent className="pt-6 text-center flex flex-col items-center space-y-3">

                  {feature.icon}

                  <h3 className="text-xl font-semibold">{feature.title}</h3>

                  <p className="text-muted-foreground text-sm">

                    {feature.description}

                  </p>

                </CardContent>

              </Card>

            ))}

          </div>

        </div>

      </section>



      {/* Stats */}

      <section className="w-full py-20 md:py-32 bg-muted/50 border-t border-[rgba(255,255,255,0.06)]">

        <div className="container mx-auto px-4 md:px-6">

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto text-center">

            <div>

              <h3 className="text-4xl font-bold tracking-tight">50+</h3>

              <p className="mt-1 text-sm uppercase tracking-wide text-muted-foreground">

                Career Domains Covered

              </p>

            </div>



            <div>

              <h3 className="text-4xl font-bold tracking-tight">1,000+</h3>

              <p className="mt-1 text-sm uppercase tracking-wide text-muted-foreground">

                Practice Questions

              </p>

            </div>



            <div>

              <h3 className="text-4xl font-bold tracking-tight">95%</h3>

              <p className="mt-1 text-sm uppercase tracking-wide text-muted-foreground">

                Positive User Feedback

              </p>

            </div>



            <div>

              <h3 className="text-4xl font-bold tracking-tight">24/7</h3>

              <p className="mt-1 text-sm uppercase tracking-wide text-muted-foreground">

                AI Assistance

              </p>

            </div>

          </div>

        </div>

      </section>



      {/* How it works */}

      <section className="w-full py-20 md:py-32 border-t border-[rgba(255,255,255,0.06)]">

        <div className="container mx-auto px-4 md:px-6">

          <div className="text-center max-w-3xl mx-auto mb-12">

            <h2 className="text-3xl font-bold mb-4">How It Works</h2>

            <p className="text-muted-foreground">

              A simple, guided approach to career clarity

            </p>

          </div>



          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">

            {howItWorks.map((item, index) => {

              const links = [

                "/onboarding", // Build Your Career Profile

                "/dashboard", // AI Understands Your Strengths

                "/interview/select", // Explore Career Directions

                "/dashboard", // Move Forward with Confidence

              ];



              return (

                <Link key={index} href={links[index]}>

                  <div

                    className="flex flex-col items-center text-center space-y-4 p-6 rounded-lg border border-transparent hover:border-primary hover:bg-primary/5 transition-all duration-300 cursor-pointer h-full"

                  >

                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">

                      {item.icon}

                    </div>

                    <h3 className="font-semibold text-lg">{item.title}</h3>

                    <p className="text-muted-foreground text-sm">

                      {item.description}

                    </p>

                  </div>

                </Link>

              );

            })}

          </div>

        </div>

      </section>



      {/* Testimonials */}

      <section className="w-full py-20 md:py-32 bg-muted/50 border-t border-[rgba(255,255,255,0.06)]">

        <div className="container mx-auto px-4 md:px-6">

          <div className="text-center max-w-3xl mx-auto mb-12">

            <h2 className="text-3xl font-bold mb-4">

              Real Experiences. Real Direction.

            </h2>

            <p className="text-muted-foreground">

              Insights from students and professionals navigating their careers

              with AI guidance.

            </p>

          </div>



          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">

            {testimonial.map((item, index) => (

              <Card key={index}>

                <CardContent className="pt-6 space-y-4">

                  <div className="flex items-center gap-4">

                    <Image

                      src={item.image}

                      alt={item.author}

                      width={40}

                      height={40}

                      className="rounded-full border border-primary/20"

                    />

                    <div>

                      <p className="font-semibold">{item.author}</p>

                      <p className="text-sm text-muted-foreground">

                        {item.role}

                      </p>

                      <p className="text-sm text-primary">{item.company}</p>

                    </div>

                  </div>



                  <p className="text-muted-foreground italic">“{item.quote}”</p>

                </CardContent>

              </Card>

            ))}

          </div>

        </div>

      </section>



      {/* FAQ */}

      <section className="w-full py-20 md:py-32 border-t border-[rgba(255,255,255,0.06)]">

        <div className="container mx-auto px-4 md:px-6">

          <div className="text-center max-w-3xl mx-auto mb-12">

            <h2 className="text-3xl font-bold mb-4">Need More Clarity? </h2>

            <p className="text-muted-foreground">

              Answers to common questions about using Aivise for your career

              journey.

            </p>

          </div>



          <FAQSection />

        </div>

      </section>



      {/* Final CTA */}

      <section className="relative w-full py-32 overflow-hidden border-t border-[rgba(255,255,255,0.06)]">

        {/* Background */}

        <div className="absolute inset-0 bg-gradient-to-br from-primary/80 via-primary/50 to-background" />

        <div className="absolute inset-0 bg-black/60" />



        {/* Content */}

        <div className="relative z-10 max-w-3xl mx-auto text-center px-4 space-y-6">

          <h2 className="text-4xl md:text-5xl font-extrabold text-white">

            Build Clarity Into Your Career

          </h2>



          <p className="md:text-xl text-white/80">

            Aivise helps you move forward with confidence using AI-driven

            insights tailored to your skills and goals.

          </p>



          {isSignedIn ? (

            <Link href="/career-explorer">

              <Button

                size="lg"

                variant="outline"

                className="

        mt-4

        border-white

        text-white

        hover:bg-white hover:text-primary

        transition-colors

      "

              >

                Explore Your Path →

              </Button>

            </Link>

          ) : (

            <Button

              size="lg"

              variant="outline"

              className="

        mt-4

        border-white

        text-white

        hover:bg-white hover:text-primary

        transition-colors

      "

              onClick={handleExploreClick}

            >

              Explore Your Path →

            </Button>

          )}

        </div>

      </section>

    </>

  );

}

