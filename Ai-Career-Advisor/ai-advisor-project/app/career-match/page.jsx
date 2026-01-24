'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { industries } from '@/data/industries';

const experienceLevels = [
  { value: 'beginner', label: 'Entry Level (0-2 years)' },
  { value: 'intermediate', label: 'Intermediate (2-5 years)' },
  { value: 'advanced', label: 'Advanced (5-10 years)' },
  { value: 'expert', label: 'Expert (10+ years)' },
];

export default function CareerMatchPage() {
  const [formData, setFormData] = useState({
    experience: '',
    interests: '',
    skills: '',
    goals: '',
  });

  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const generateRecommendations = async () => {
    if (!formData.experience || !formData.interests) {
      alert('Please fill in required fields (Experience & Interests)');
      return;
    }

    setLoading(true);

    try {
      // Call AI service to generate recommendations
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Based on the following profile, suggest 5 career paths with specific roles and steps to achieve them:
          
Experience Level: ${experienceLevels.find((e) => e.value === formData.experience)?.label}
Interests: ${formData.interests}
Skills: ${formData.skills || 'Not specified'}
Goals: ${formData.goals || 'Not specified'}

For each recommendation, provide:
1. Career Path Name
2. Why it matches
3. Required Skills
4. Learning Resources
5. Salary Range (approximate)
6. Next Steps`,
        }),
      });

      const data = await response.json();
      setRecommendations(data.response);
    } catch (error) {
      console.error('Error generating recommendations:', error);
      alert('Failed to generate recommendations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient background glow */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
      </div>

      {/* Header */}
      <section className="w-full py-12 md:py-16 border-b border-white/10">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <div className="flex items-center justify-center gap-2 text-primary text-sm font-semibold">
              <Sparkles className="w-4 h-4" />
              AI CAREER MATCH
            </div>
            <h1 className="text-5xl md:text-6xl font-bold gradient-title">
              Get AI-Powered Career Recommendations
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Answer a few questions and let our AI suggest personalized career paths based on your profile.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="w-full py-12 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-8">
            {/* Form */}
            <Card className="h-fit">
              <CardHeader>
                <CardTitle>Tell Us About Yourself</CardTitle>
                <CardDescription>
                  Share your experience and interests to get tailored recommendations
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Experience Level */}
                <div className="space-y-2">
                  <Label htmlFor="experience" className="font-semibold">
                    Experience Level <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.experience}
                    onValueChange={(value) => handleChange('experience', value)}
                  >
                    <SelectTrigger id="experience">
                      <SelectValue placeholder="Select your experience level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {experienceLevels.map((level) => (
                          <SelectItem key={level.value} value={level.value}>
                            {level.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                {/* Interests */}
                <div className="space-y-2">
                  <Label htmlFor="interests" className="font-semibold">
                    What are you interested in? <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    id="interests"
                    placeholder="e.g., Technology, Problem-solving, Creative work, Leadership, etc."
                    className="h-20"
                    value={formData.interests}
                    onChange={(e) => handleChange('interests', e.target.value)}
                  />
                </div>

                {/* Skills */}
                <div className="space-y-2">
                  <Label htmlFor="skills" className="font-semibold">
                    Current Skills
                  </Label>
                  <Textarea
                    id="skills"
                    placeholder="e.g., Python, Communication, Project Management, Data Analysis, etc."
                    className="h-20"
                    value={formData.skills}
                    onChange={(e) => handleChange('skills', e.target.value)}
                  />
                </div>

                {/* Goals */}
                <div className="space-y-2">
                  <Label htmlFor="goals" className="font-semibold">
                    Career Goals
                  </Label>
                  <Textarea
                    id="goals"
                    placeholder="e.g., Work with cutting-edge technology, Help people, Build my own startup, etc."
                    className="h-20"
                    value={formData.goals}
                    onChange={(e) => handleChange('goals', e.target.value)}
                  />
                </div>

                <Button
                  onClick={generateRecommendations}
                  disabled={loading}
                  className="w-full gap-2 h-11"
                  size="lg"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Generate Recommendations
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Recommendations Display */}
            <div className="space-y-4">
              {!recommendations ? (
                <Card className="h-full flex items-center justify-center min-h-96">
                  <CardContent className="text-center space-y-4">
                    <Sparkles className="w-12 h-12 mx-auto text-muted-foreground" />
                    <div>
                      <h3 className="font-semibold text-lg mb-2">
                        Your Recommendations Here
                      </h3>
                      <p className="text-muted-foreground text-sm">
                        Fill out the form and click "Generate Recommendations" to see AI-powered career suggestions tailored to you.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  <Card className="border-primary/50 bg-primary/5">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5" />
                        AI Recommendations
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="prose prose-sm dark:prose-invert max-w-none">
                        <div className="whitespace-pre-wrap text-sm leading-relaxed">
                          {recommendations}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <div className="flex gap-2">
                    <Button
                      onClick={() => setRecommendations(null)}
                      variant="outline"
                      className="flex-1"
                    >
                      Refine Search
                    </Button>
                    <Link href="/sign-up" className="flex-1">
                      <Button className="w-full gap-2">
                        Sign Up Now
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Next Steps */}
      <section className="w-full py-12 md:py-24 bg-muted/50">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h2 className="text-3xl font-bold">Ready to Get Started?</h2>
            <p className="text-muted-foreground text-lg">
              Create an account to get personalized learning paths, mock interviews, and career guidance.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link href="/sign-up">
                <Button size="lg" className="gap-2">
                  Create Your Profile
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/career-explorer">
                <Button size="lg" variant="outline">
                  Back to Industry Explorer
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
