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

const domainSpecificRoles = {
  tech: [
    'Software Developer', 'DevOps Engineer', 'Data Scientist', 'System Architect',
    'Cloud Engineer', 'AI/ML Engineer', 'Frontend Developer', 'Backend Developer',
    'Full Stack Developer', 'Site Reliability Engineer', 'Security Engineer', 'Network Engineer'
  ],
  finance: [
    'Financial Analyst', 'Investment Banker', 'Risk Manager', 'Portfolio Manager',
    'Quantitative Analyst', 'Credit Analyst', 'Treasury Analyst', 'Compliance Officer'
  ],
  healthcare: [
    'Healthcare Administrator', 'Medical Director', 'Clinical Research Coordinator',
    'Healthcare Consultant', 'Hospital Administrator', 'Healthcare IT Specialist'
  ],
  consulting: [
    'Management Consultant', 'Strategy Consultant', 'Business Analyst',
    'Process Consultant', 'Organizational Consultant', 'Technology Consultant'
  ]
};

export default function CareerMatchPage() {
  const [formData, setFormData] = useState({
    domain: '',
    role: '',
    experience: '',
    interests: '',
    skills: '',
    goals: '',
  });

  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastRequest, setLastRequest] = useState(null);
  const [cooldown, setCooldown] = useState(false);

  // Lightweight caching - 3 minutes
  const CACHE_DURATION = 3 * 60 * 1000; // 3 minutes in milliseconds

  // Domain-specific fallback recommendations
  const getDomainFallback = (domain, userRole) => {
    const fallbacks = {
      'Technology': [
        {
          title: 'Software Developer',
          why_match: 'Aligns with technology domain and development interests',
          required_skills: ['Programming', 'Problem-solving', 'Version Control', 'Testing'],
          learning_resources: ['Coding bootcamps', 'Online courses', 'Open source projects', 'Tech meetups'],
          salary_range: '$70,000 - $120,000',
          next_steps: ['Learn programming languages', 'Build portfolio projects', 'Contribute to open source', 'Apply to tech companies']
        },
        {
          title: 'DevOps Engineer',
          why_match: 'Combines development and operations in tech domain',
          required_skills: ['Cloud platforms', 'CI/CD', 'Containerization', 'Scripting'],
          learning_resources: ['AWS/Azure certifications', 'Docker/Kubernetes courses', 'DevOps tutorials', 'Infrastructure as code'],
          salary_range: '$85,000 - $140,000',
          next_steps: ['Learn cloud platforms', 'Master containerization', 'Study CI/CD pipelines', 'Get certifications']
        }
      ],
      'Cybersecurity': [
        {
          title: 'SOC Analyst',
          why_match: 'Entry-level cybersecurity role focused on monitoring and defense',
          required_skills: ['Security monitoring', 'SIEM tools', 'Incident response', 'Threat analysis'],
          learning_resources: ['CompTIA Security+', 'SIEM tool training', 'Security operations courses', 'Threat hunting workshops'],
          salary_range: '$60,000 - $95,000',
          next_steps: ['Get Security+ certification', 'Learn SIEM tools', 'Practice threat detection', 'Join security communities']
        },
        {
          title: 'Penetration Tester',
          why_match: 'Directly aligns with ethical hacking and security testing interests',
          required_skills: ['Ethical hacking', 'Vulnerability assessment', 'Network security', 'Report writing'],
          learning_resources: ['CEH certification', 'Bug bounty platforms', 'Security conferences', 'Penetration testing tools'],
          salary_range: '$75,000 - $130,000',
          next_steps: ['Study ethical hacking', 'Get CEH certified', 'Practice on bug bounty platforms', 'Build security tools']
        },
        {
          title: 'Security Engineer',
          why_match: 'Builds and maintains security infrastructure',
          required_skills: ['Network security', 'Firewall management', 'Security architecture', 'Risk assessment'],
          learning_resources: ['Security architecture courses', 'Firewall certifications', 'Cloud security training', 'Security frameworks'],
          salary_range: '$80,000 - $140,000',
          next_steps: ['Learn security frameworks', 'Master network security', 'Study cloud security', 'Get security certifications']
        }
      ],
      'Finance': [
        {
          title: 'Financial Analyst',
          why_match: 'Core finance role focused on analysis and reporting',
          required_skills: ['Financial modeling', 'Data analysis', 'Excel', 'Financial reporting'],
          learning_resources: ['CFA program', 'Financial modeling courses', 'Excel advanced training', 'Market analysis workshops'],
          salary_range: '$65,000 - $110,000',
          next_steps: ['Study financial modeling', 'Learn data analysis', 'Get CFA certification', 'Practice market research']
        }
      ]
    };
    
    return fallbacks[domain] || fallbacks['Technology'];
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const generateRecommendations = async () => {
    if (!formData.domain || !formData.role || !formData.experience) {
      alert('Please fill in required fields (Domain, Role & Experience)');
      return;
    }

    // Log the payload for debugging
    const payload = {
      domain: formData.domain,
      role: formData.role,
      experience: experienceLevels.find((e) => e.value === formData.experience)?.label,
      interests: formData.interests,
      skills: formData.skills,
      goals: formData.goals
    };
    console.log('Career Match Request Payload:', payload);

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
        // Return cached recommendations
        return;
      }
    }

    setLoading(true);
    setError(null);
    setCooldown(true);

    try {
      // Call AI service to generate recommendations
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Generate 5 realistic career paths ONLY within the ${payload.domain} domain.

User Details:
Domain: ${payload.domain}
Role Interest: ${payload.role}
Experience Level: ${payload.experience}
Interests: ${payload.interests || 'Not specified'}
Skills: ${payload.skills || 'Not specified'}
Goals: ${payload.goals || 'Not specified'}

STRICT RULES:
- Do NOT suggest careers outside the ${payload.domain} domain
- If domain is Cybersecurity, ONLY return cybersecurity roles
- Must align with user's role interest: ${payload.role}
- No generic business or marketing jobs
- No cross-domain suggestions

Return STRICT JSON:
{
  "recommendations": [
    {
      "title": "...",
      "why_match": "...",
      "required_skills": [...],
      "learning_resources": [...],
      "salary_range": "...",
      "next_steps": [...]
    }
  ]
}

No markdown. No explanation. No extra text.`,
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
      
      // Handle response with proper error handling
      let recommendationsArray = [];
      
      try {
        if (data.response) {
          // Try to parse JSON string from response field
          const parsedResponse = JSON.parse(data.response);

          if (Array.isArray(parsedResponse.recommendations)) {
            recommendationsArray = parsedResponse.recommendations;
          } else if (Array.isArray(parsedResponse.careers)) {
            recommendationsArray = parsedResponse.careers.map((career) => ({
              title: career.title || 'Unknown',
              why_match: career.description || career.why_match || 'Career fits your profile',
              required_skills: career.required_skills || [],
              learning_resources: career.learning_resources || [],
              salary_range: career.growth_outlook || career.salary_range || 'TBD',
              next_steps: career.next_steps || []
            }));
          } else {
            recommendationsArray = parsedResponse.data?.recommendations || parsedResponse || [];
          }
        } else if (data.recommendations) {
          recommendationsArray = data.recommendations;
        } else if (data.data?.recommendations) {
          recommendationsArray = data.data.recommendations;
        } else {
          // Fallback: treat entire response as recommendations if it's an array
          recommendationsArray = Array.isArray(data) ? data : [];
        }
        
        // Ensure we have an array
        if (!Array.isArray(recommendationsArray)) {
          recommendationsArray = [];
        }
        
      } catch (parseError) {
        console.error('Error parsing response:', parseError);
        // Create fallback recommendation on parse error
        recommendationsArray = [{
          title: "Career Path Exploration",
          why_match: "Based on your interests and experience profile",
          required_skills: ["Research", "Planning", "Communication"],
          learning_resources: ["Career counseling", "Industry research", "Skill development platforms"],
          salary_range: "Industry dependent",
          next_steps: ["Research specific roles in your field", "Assess current skill gaps", "Create a development plan"]
        }];
      }
      
      // Set recommendations and cache the successful response
      setRecommendations(recommendationsArray);
      setLastRequest({
        data: currentRequest,
        timestamp: now
      });
      
      // Domain validation - check if recommendations are relevant
      const domainKeywords = {
        'Cybersecurity': ['security', 'cyber', 'penetration', 'analyst', 'red team', 'soc', 'ethical hacker', 'threat', 'vulnerability'],
        'Technology': ['software', 'developer', 'engineer', 'data', 'cloud', 'devops', 'system', 'network', 'frontend', 'backend'],
        'Finance': ['financial', 'analyst', 'investment', 'banking', 'risk', 'portfolio', 'credit', 'treasury'],
        'Healthcare': ['healthcare', 'medical', 'clinical', 'hospital', 'health', 'patient'],
        'Business': ['business', 'management', 'strategy', 'consultant', 'analyst', 'project', 'product']
      };
      
      const selectedDomain = industries.find(ind => 
        ind.name.toLowerCase().includes(payload.domain.toLowerCase()) || 
        ind.id === payload.domain
      );
      
      const domainName = selectedDomain?.name || payload.domain;
      const keywords = domainKeywords[domainName] || domainKeywords[payload.domain] || [];
      
      const validRecommendations = recommendationsArray.filter(rec => {
        const title = (rec.title || '').toLowerCase();
        return keywords.length === 0 || keywords.some(keyword => title.includes(keyword.toLowerCase()));
      });
      
      if (validRecommendations.length === 0 && recommendationsArray.length > 0) {
        // Invalid recommendations - use domain-specific fallback
        console.warn('Invalid recommendations detected, using fallback');
        const fallbackRecommendations = getDomainFallback(domainName, payload.role);
        setRecommendations(fallbackRecommendations);
        setError('AI returned irrelevant suggestions. Showing domain-specific recommendations instead.');
      } else if (validRecommendations.length < recommendationsArray.length) {
        // Some invalid recommendations filtered out
        setRecommendations(validRecommendations);
        console.log('Filtered out irrelevant recommendations');
      }
      
      if (recommendationsArray.length === 0) {
        setError('No recommendations could be generated. Please try with different information.');
      }
      
    } catch (error) {
      console.error('Error generating recommendations:', error);
      setError('Failed to generate recommendations. Please try again.');
      setRecommendations([]);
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
                {/* Domain Selection */}
                <div className="space-y-2">
                  <Label htmlFor="domain" className="font-semibold">
                    Career Domain <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.domain}
                    onValueChange={(value) => handleChange('domain', value)}
                  >
                    <SelectTrigger id="domain">
                      <SelectValue placeholder="Select your career domain" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {industries.map((industry) => (
                          <SelectItem key={industry.id} value={industry.name}>
                            {industry.name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                {/* Role Selection */}
                <div className="space-y-2">
                  <Label htmlFor="role" className="font-semibold">
                    Target Role <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.role}
                    onValueChange={(value) => handleChange('role', value)}
                    disabled={!formData.domain}
                  >
                    <SelectTrigger id="role">
                      <SelectValue placeholder="Select your target role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {formData.domain && (
                          <>
                            {domainSpecificRoles[formData.domain.toLowerCase()]?.map((role) => (
                              <SelectItem key={role} value={role}>
                                {role}
                              </SelectItem>
                            )) || (
                              <>
                                <SelectItem value="Specialist">Specialist</SelectItem>
                                <SelectItem value="Manager">Manager</SelectItem>
                                <SelectItem value="Director">Director</SelectItem>
                                <SelectItem value="Consultant">Consultant</SelectItem>
                                <SelectItem value="Analyst">Analyst</SelectItem>
                              </>
                            )}
                          </>
                        )}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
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
              {loading && recommendations.length === 0 ? (
                <div className="flex flex-col gap-6 max-w-3xl mx-auto">
                  {[1, 2, 3].map((i) => (
                    <Card key={i} className="rounded-2xl shadow-md p-6 w-full"> 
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
              ) : error ? (
                <Card className="rounded-2xl border-red-200 bg-red-50 p-6">
                  <CardContent className="text-center">
                    <AlertCircle className="w-12 h-12 mx-auto text-red-500 mb-4" />
                    <h3 className="text-lg font-semibold text-red-800 mb-2">
                      Unable to Generate Recommendations
                    </h3>
                    <p className="text-sm text-red-600 mb-4">
                      {error}
                    </p>
                    <Button 
                      onClick={() => {
                        setError(null);
                        setRecommendations([]);
                      }}
                      variant="outline"
                      size="sm"
                    >
                      Try Again
                    </Button>
                  </CardContent>
                </Card>
              ) : recommendations.length > 0 ? (
                <div className="space-y-6">
                  {/* Recommendations List */}
                  <div className="flex flex-col gap-6 max-w-4xl mx-auto">
                    {recommendations.map((rec, index) => (
                      <Card
                        key={index}
                        className="w-full rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-card p-6"
                      >
                        <CardHeader className="pb-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1">
                              <h3 className="text-xl font-semibold text-foreground">
                                {rec.title}
                              </h3>
                              <div className="inline-flex items-center mt-2">
                                <span className="inline-flex items-center rounded-full bg-primary/10 text-primary px-3 py-1 text-sm font-medium">
                                  💰 {rec.salary_range}
                                </span>
                              </div>
                            </div>
                          </div>
                        </CardHeader>
                      
                        <CardContent className="space-y-6 pt-0">
                          <div>
                            <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-2">
                              Why This Matches You
                            </h4>
                            <p className="text-sm text-foreground leading-relaxed">
                              {rec.why_match}
                            </p>
                          </div>

                          <div>
                            <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
                              Required Skills
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {(rec.required_skills || []).map((skill, skillIndex) => (
                                <span 
                                  key={skillIndex}
                                  className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-sm hover:bg-muted/80 transition-colors"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div>
                            <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
                              Learning Resources
                            </h4>
                            <ul className="space-y-1 text-sm text-muted-foreground">
                              {(rec.learning_resources || []).map((resource, resourceIndex) => (
                                <li key={resourceIndex} className="flex items-start gap-2">
                                  <span className="w-1.5 h-1.5 rounded-full bg-primary/60 mt-1.5 flex-shrink-0"></span>
                                  <span>{resource}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
                              Next Steps
                            </h4>
                            <ol className="space-y-2 text-sm text-foreground">
                              {(rec.next_steps || []).map((step, stepIndex) => (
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
                </div>
              ) : (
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
