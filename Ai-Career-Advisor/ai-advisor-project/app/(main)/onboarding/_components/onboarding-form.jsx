"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// BACKEND INTEGRATION WILL BE ADDED HERE LATER

const OnboardingForm = ({ industries = [] }) => {
  const [selectedIndustry, setSelectedIndustry] = useState(null);

  const [form, setForm] = useState({
    industry: "",
    subIndustry: "",
    experience: "",
    skills: "",
    bio: "",
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Mapping: industry name -> skills placeholder
  const skillsPlaceholders = {
    "Web Development": "e.g. HTML, CSS, JavaScript, React",
    "Data Science": "e.g. Python, Pandas, NumPy, Machine Learning",
    "Mobile Development": "e.g. Flutter, React Native, Kotlin",
    "Cyber Security": "e.g. Networking, Linux, Ethical Hacking",
    // add more mappings as needed
  };

  // derive placeholder from selected industry name
  const skillsPlaceholder =
    (selectedIndustry?.name && skillsPlaceholders[selectedIndustry.name]) ||
    "Enter your skills";

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleIndustryChange = (value) => {
    handleChange("industry", value);
    const ind = industries.find((i) => i.id === value) || null;
    setSelectedIndustry(ind);
    // clear specialization when industry changes
    handleChange("subIndustry", "");
  };

  const validate = () => {
    const e = {};
    if (!form.industry) e.industry = "Please select an industry.";
    if (!form.subIndustry) e.subIndustry = "Please select a specialization.";
    if (form.experience !== "" && Number.isNaN(Number(form.experience))) {
      e.experience = "Please enter a valid number.";
    }
    // example: you can add more UI-only validations here
    return e;
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    // Dummy submit logic: replace with real API call later
    setSubmitting(true);
    const payload = { ...form };
    console.log("Onboarding form submitted (dummy):", payload);
    // Simulate brief delay to show loading state
    setTimeout(() => {
      setSubmitting(false);
      alert("Profile submitted (dummy). Backend integration will be added later.");
    }, 800);
  };

  return (
    <div className="flex items-center justify-center bg-background">
      <Card className="w-full max-w-lg mt-10 mx-2">
        <CardHeader>
          <CardTitle className="gradient-title text-4xl">
            Complete Your Profile
          </CardTitle>
          <CardDescription>
            Select your industry to get personalized career insights and
            recommendations.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="industry">Industry</Label>
              <Select onValueChange={handleIndustryChange}>
                <SelectTrigger id="industry">
                  <SelectValue placeholder="Select an industry" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Industries</SelectLabel>
                    {industries.map((ind) => (
                      <SelectItem key={ind.id} value={ind.id}>
                        {ind.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {errors.industry && (
                <p className="text-sm text-red-500">{errors.industry}</p>
              )}
            </div>

            {form.industry && (
              <div className="space-y-2">
                <Label htmlFor="subIndustry">Specialization</Label>
                <Select
                  onValueChange={(value) => handleChange("subIndustry", value)}
                >
                  <SelectTrigger id="subIndustry">
                    <SelectValue placeholder="Select your specialization" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Specializations</SelectLabel>
                      {(selectedIndustry?.subIndustries || []).map((sub) => (
                        <SelectItem key={sub} value={sub}>
                          {sub}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {errors.subIndustry && (
                  <p className="text-sm text-red-500">{errors.subIndustry}</p>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="experience">Years of Experience</Label>
              <Input
                id="experience"
                type="number"
                min="0"
                max="50"
                placeholder="Enter years of experience"
                value={form.experience}
                onChange={(e) => handleChange("experience", e.target.value)}
              />
              {errors.experience && (
                <p className="text-sm text-red-500">{errors.experience}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="skills">Skills</Label>
              <Textarea
                id="skills"
                placeholder={skillsPlaceholder}
                className="h-24"
                value={form.skills}
                onChange={(e) => handleChange("skills", e.target.value)}
              />
              <p className="text-sm text-muted-foreground">
                Separate multiple skills with commas
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Professional Bio</Label>
              <Textarea
                id="bio"
                placeholder="Tell us about your professional background..."
                className="h-32"
                value={form.bio}
                onChange={(e) => handleChange("bio", e.target.value)}
              />
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Complete Profile"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default OnboardingForm;