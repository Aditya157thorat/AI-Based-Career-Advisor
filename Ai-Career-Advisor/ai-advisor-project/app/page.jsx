'use client';

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import HeroSection from "@/components/hero";
import { useAuth } from "@clerk/nextjs";
import Image from "next/image";

import { features } from "@/data/features";
import { testimonial } from "@/data/testimonial";
import { howItWorks } from "@/data/howItWorks";
import FAQSection from "@/components/faq-section";
import SignInModal from "@/components/sign-in-modal";

export default function LandingPage() {
  const { isSignedIn } = useAuth();
  const [signInModalOpen, setSignInModalOpen] = useState(false);

  const handleExploreClick = () => {
    if (!isSignedIn) {
      setSignInModalOpen(true);
    }
  };

  return (
    <>
      <SignInModal open={signInModalOpen} onOpenChange={setSignInModalOpen} />
      <div className="grid-background" />

      {/* Hero */}
      <HeroSection />

      {/* Features */}
      <section className="w-full py-12 md:py-24 lg:py-32">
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
      <section className="w-full py-12 md:py-24 bg-muted/50">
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
      <section className="w-full py-12 md:py-24">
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
      <section className="w-full py-12 md:py-24 bg-muted/50">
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
      <section className="w-full py-12 md:py-24">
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
      <section className="relative w-full py-24 overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/70 via-primary/40 to-background" />
        <div className="absolute inset-0 bg-black/50" />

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
