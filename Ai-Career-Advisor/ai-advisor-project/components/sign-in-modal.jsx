'use client';

import React, { useState } from 'react';
import { SignInButton, useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';

export default function SignInModal({ open, onOpenChange }) {
  const { isSignedIn } = useAuth();
  const router = useRouter();

  const handleExplore = () => {
    if (isSignedIn) {
      router.push('/career-explorer');
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center justify-center gap-2 text-primary mb-2">
            <Sparkles className="w-5 h-5" />
            <span className="text-sm font-semibold">UNLOCK YOUR POTENTIAL</span>
          </div>
          <DialogTitle className="text-2xl">Sign In to Explore</DialogTitle>
          <DialogDescription className="text-base pt-2">
            Join thousands of professionals discovering their perfect career path with AI-powered insights.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-6">
          <div className="bg-primary/10 rounded-lg p-4 space-y-3">
            <div className="flex items-start gap-3">
              <span className="text-lg">🎯</span>
              <div>
                <p className="font-semibold text-sm">Discover Your Best Fit</p>
                <p className="text-xs text-muted-foreground">Get personalized career recommendations based on your unique skills</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">🚀</span>
              <div>
                <p className="font-semibold text-sm">Accelerate Your Growth</p>
                <p className="text-xs text-muted-foreground">Access AI tools for resumes, interviews, and career guidance</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">✨</span>
              <div>
                <p className="font-semibold text-sm">Make Confident Decisions</p>
                <p className="text-xs text-muted-foreground">Build clarity with data-driven insights and expert advice</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <SignInButton mode="modal" signUpForceRedirectUrl="/">
              <Button className="w-full" size="lg">
                Sign In or Create Account
              </Button>
            </SignInButton>
            <Button
              variant="ghost"
              className="w-full"
              onClick={() => onOpenChange(false)}
            >
              Continue Browsing
            </Button>
          </div>

          <p className="text-xs text-center text-muted-foreground">
            Sign in takes less than a minute. Your data is secure and private.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
