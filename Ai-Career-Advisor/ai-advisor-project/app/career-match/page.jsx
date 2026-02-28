'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Sparkles, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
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
  const [lastRequest, setLastRequest] = useState(null);
  const [cooldown, setCooldown] = useState(false);

  // Lightweight caching - 3 minutes
  const CACHE_DURATION = 3 * 60 * 1000; // 3 minutes in milliseconds

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const generateRecommendations = async () => {
    if (!formData.experience || !formData.interests) {
      alert('Please fill in required fields (Experience & Interests)');
      return;
    }

    // Check for cooldown
    if (cooldown) {
      alert('Please wait a few moments before generating new recommendations.');
      return;
    }

    // Check cache (3-minute cache)
    const currentRequest = JSON.stringify(formData);
    const now = Date.now();
    if (lastRequest) {
      const { data: cachedData, timestamp } = lastRequest;
      if (cachedData === currentRequest && (now - timestamp) < CACHE_DURATION) {
        setRecommendations(cachedData);
        return;
      }
    }

    setLoading(true);
    setCooldown(true);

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

      if (!response.ok) {
        const text = await response.text();
        let errorMessage = 'Failed to generate recommendations. Please try again.';
        
        try {
          const errorData = JSON.parse(text);
          errorMessage = errorData.error || errorMessage;
        } catch {
          // If it's not JSON, use the raw text
        }
        
        alert(errorMessage);
        return;
      }

      const data = await response.json();
        
        // Handle structured JSON responses with multiple fallbacks
        let recommendationsArray = [];
        
        if (data.response) {
          // Parse the JSON string from the response field
          try {
            const parsedResponse = JSON.parse(data.response);
            
            if (parsedResponse.recommendations && Array.isArray(parsedResponse.recommendations)) {
              recommendationsArray = parsedResponse.recommendations;
            } else if (parsedResponse.data && parsedResponse.data.recommendations && Array.isArray(parsedResponse.data.recommendations)) {
              recommendationsArray = parsedResponse.data.recommendations;
            } else {
              if (Array.isArray(parsedResponse)) {
                recommendationsArray = parsedResponse;
              }
            }
          } catch (parseError) {
            // If parsing fails, create a fallback recommendation
            recommendationsArray = [{
              title: "Career Information",
              why_match: data.response || "Career advice based on your profile",
              required_skills: ["Analysis", "Communication"],
              learning_resources: ["Online courses", "Industry resources"],
              salary_range: "Varies by role",
              next_steps: ["Research specific roles", "Develop required skills"]
            }];
          }
        } else if (data.recommendations && Array.isArray(data.recommendations)) {
          recommendationsArray = data.recommendations;
        } else if (data.data && data.data.recommendations && Array.isArray(data.data.recommendations)) {
          recommendationsArray = data.data.recommendations;
        } else {
          // Try all possible locations
          recommendationsArray = data.recommendations || data.data?.recommendations || data.response?.recommendations || [];
        }
        
        if (recommendationsArray.length > 0) {
          setRecommendations(recommendationsArray);
        } else {
          // Create fallback recommendation
          recommendationsArray = [{
            title: "Career Path Exploration",
            why_match: "Based on your interests and experience",
            required_skills: ["Research", "Planning", "Communication"],
            learning_resources: ["Career counseling", "Industry research", "Skill development"],
            salary_range: "Industry dependent",
            next_steps: ["Explore specific roles", "Assess skill gaps", "Create development plan"]
          }];
          setRecommendations(recommendationsArray);
        }
        
        // Cache the successful response
        setLastRequest({
          data: data.recommendations || data.response,
          timestamp: now
        });
      
    } catch (error) {
      console.error('Error generating recommendations:', error);
      alert('Failed to generate recommendations. Please try again.');
    } finally {
      setLoading(false);
      // Remove cooldown after 2 seconds
      setTimeout(() => setCooldown(false), 2000);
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
                  disabled={loading || cooldown}
                  className="w-full gap-2 h-11"
                  size="lg"
                >
                  {loading || cooldown ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {loading ? 'Analyzing...' : 'Please wait...'}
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
                <div className="space-y-6">
                  {/* Loading Skeleton */}
                  {loading ? (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {[1, 2, 3].map((i) => (
                        <Card key={i} className="rounded-2xl shadow-md p-6">
                          <CardHeader className="pb-4">
                            <Skeleton className="h-6 w-3/4 rounded" />
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-3">
                              <Skeleton className="h-4 w-full rounded" />
                              <Skeleton className="h-4 w-3/4 rounded" />
                              <Skeleton className="h-4 w-2/3 rounded" />
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : recommendations?.length > 0 ? (
                    <div>
                      {/* Recommendations Grid */}
                      <div className="grid gap-6 grid-cols-1 md:grid-cols-2 xl:grid-cols-3 max-w-6xl mx-auto">
                        {Array.isArray(recommendations) ? (
                          <div className="opacity-0 animate-in fade-in duration-500">
                            {recommendations.map((rec, index) => (
                              <Card 
                                key={index} 
                                className="rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-card p-6"
                              >
                                <CardHeader className="pb-4">
                                  {/* Header Section */}
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="flex-1">
                                      <h3 className="text-xl font-semibold text-foreground">
                                        {rec.title}
                                      </h3>
                                      {/* Salary Badge */}
                                      <div className="inline-flex items-center mt-2">
                                        <span className="inline-flex items-center rounded-full bg-primary/10 text-primary px-3 py-1 text-sm font-medium">
                                          💰 {rec.salary_range}
                                        </span>
                                      </div>
                                    </div>
                                    <div className="flex-shrink-0">
                                      <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary/20 to-primary/10 flex items-center justify-center">
                                        <span className="text-lg font-bold text-primary">{index + 1}</span>
                                      </div>
                                    </div>
                                  </div>
                                </CardHeader>
                              
                                <CardContent className="space-y-6 pt-0">
                                  {/* Why This Matches You */}
                                  <div>
                                    <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-2">
                                      Why This Matches You
                                    </h4>
                                    <p className="text-sm text-foreground leading-relaxed mt-2">
                                      {rec.why_match}
                                    </p>
                                  </div>

                                  {/* Required Skills */}
                                  <div>
                                    <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
                                      Required Skills
                                    </h4>
                                    <div className="flex flex-wrap gap-2">
                                      {rec.required_skills.map((skill, skillIndex) => (
                                        <span 
                                          key={skillIndex}
                                          className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-sm hover:bg-muted/80 transition-colors"
                                        >
                                          {skill}
                                        </span>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Learning Resources */}
                                  <div>
                                    <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
                                      Learning Resources
                                    </h4>
                                    <ul className="space-y-1 text-sm text-muted-foreground">
                                      {rec.learning_resources.map((resource, resourceIndex) => (
                                        <li key={resourceIndex} className="flex items-start gap-2">
                                          <span className="w-1.5 h-1.5 rounded-full bg-primary/60 mt-1.5 flex-shrink-0"></span>
                                          <span>{resource}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>

                                  {/* Next Steps */}
                                  <div>
                                    <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
                                      Next Steps
                                    </h4>
                                    <ol className="space-y-2 text-sm text-foreground">
                                      {rec.next_steps.map((step, stepIndex) => (
                                        <li key={stepIndex} className="flex items-start gap-3">
                                          <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                                          <span className="leading-relaxed">{step}</span>
                                        </li>
                                      ))}
                                    </ol>
                                  </div>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        ) : (
                          <Card className="rounded-2xl border-red-200 bg-red-50 p-6">
                            <CardContent className="text-center">
                              <AlertCircle className="w-12 h-12 mx-auto text-red-500 mb-4" />
                              <h3 className="text-lg font-semibold text-red-800 mb-2">
                                Unable to Load Recommendations
                              </h3>
                              <p className="text-sm text-red-600">
                                Please try again or contact support if the issue persists.
                              </p>
                            </CardContent>
                          </Card>
                        )}
                      </div>
                    </div>
                  ) : (
                    <Card className="rounded-2xl border-red-200 bg-red-50 p-6">
                      <CardContent className="text-center">
                        <AlertCircle className="w-12 h-12 mx-auto text-red-500 mb-4" />
                        <h3 className="text-lg font-semibold text-red-800 mb-2">
                          No Recommendations Available
                        </h3>
                        <p className="text-sm text-red-600">
                          Please try again or contact support if the issue persists.
                        </p>
                      </CardContent>
                    </Card>
                  )}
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
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
