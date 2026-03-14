"use client";

import { useState } from "react";
import Link from "next/link";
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
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useProfile } from "@/contexts/ProfileContext";

// BACKEND INTEGRATION WILL BE ADDED HERE LATER

const OnboardingForm = ({ industries = [] }) => {
  const { getToken, userId } = useAuth();
  const router = useRouter();
  const { refreshProfile } = useProfile();
  const [selectedIndustry, setSelectedIndustry] = useState(null);

  // Phase 5: Prevent multiple submissions - check if already completed
  useEffect(() => {
    const completed = localStorage.getItem("onboarding_complete");
    
    if (completed === "true") {
      console.log("🎯 User already completed onboarding, redirecting to dashboard");
      router.push("/dashboard");
      return;
    }
  }, [router]);

  // Sync user on mount
  useEffect(() => {
    const syncUser = async () => {
      try {
        const token = await getToken();
        if (!token) return;

        await fetch("/api/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log("User synced on onboarding");
      } catch (error) {
        console.error("Sync error:", error);
      }
    };
    if (userId) syncUser();
  }, [userId, getToken]);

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
    // Phase 3: Add validation for required fields
    if (!form.skills || form.skills.trim().length === 0) {
      e.skills = "Please enter at least one skill.";
    } else {
      // Validate skills format (comma-separated)
      const skillList = form.skills.split(",").map(s => s.trim()).filter(Boolean);
      if (skillList.length === 0) {
        e.skills = "Please enter valid skills separated by commas.";
      }
    }
    if (!form.bio || form.bio.trim().length === 0) {
      e.bio = "Please provide a professional bio.";
    } else if (form.bio.trim().length < 10) {
      e.bio = "Bio must be at least 10 characters long.";
    }
    return e;
  };

  const onSubmit = async (e) => {
    console.log("🚀 Starting onboarding form submission...");
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      console.log("❌ Validation errors:", validationErrors);
      return;
    }

    // Real API call
    setSubmitting(true);
    console.log("📤 Submitting onboarding form to backend...");

    try {
      const token = await getToken();
      if (!token) throw new Error("No auth token");

      // Format data for backend
      // Backend expects: education (JSON), skills (JSON), goals (Text)
      // We map: Bio -> goals, Skills -> skills, Industry/Exp -> separate fields
      const formattedSkills = form.skills.split(",").map(s => s.trim()).filter(Boolean);
      const combinedGoals = `Industry: ${form.industry}, Sub: ${form.subIndustry}, Exp: ${form.experience} years. \n\n${form.bio}`;

      const requestBody = {
        skills: formattedSkills,
        goals: combinedGoals,
        education: {}, // Placeholder
        industry: form.industry,        // Send industry separately for domain field
        subIndustry: form.subIndustry,  // Send subIndustry separately for role field
        experience: form.experience,     // Send experience separately
        onboarded: true // Mark onboarding as complete
      };

      console.log("🔍 FULL FETCH REQUEST CONFIGURATION:");
      console.log("URL:", "/api/profile");
      console.log("Method:", "POST");
      console.log("Headers:", {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token.substring(0, 20)}...`
      });
      console.log("Body:", requestBody);

      const res = await fetch("/api/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(requestBody),
      });

      console.log("🔍 FULL BACKEND RESPONSE:");
      console.log("Status:", res.status);
      console.log("Status Text:", res.statusText);
      console.log("Headers:", Object.fromEntries(res.headers.entries()));

      // Get response body as text first
      const responseText = await res.text();
      console.log("Raw Response Body:", responseText);

      if (!res.ok) {
        // ONLY throw AFTER logging real backend output
        console.error("Backend request failed with status:", res.status);
        console.error("Backend response:", responseText);
        
        // Try to parse error from backend
        let errorMessage = `Backend error: ${res.status} ${res.statusText}`;
        try {
          const errorData = JSON.parse(responseText);
          // PHASE 4: Handle structured error responses
          if (errorData.success === false && errorData.error) {
            errorMessage = errorData.error;
          } else {
            errorMessage = errorData.error || errorData.message || errorMessage;
          }
        } catch {
          // If not JSON, use raw text
          if (responseText) {
            errorMessage = `Server error: ${responseText}`;
          }
        }
        throw new Error(errorMessage);
      }

      // Parse successful response
      let result;
      try {
        result = JSON.parse(responseText);
        console.log("✅ Parsed JSON response:", result);
        
        // PHASE 4: Validate structured success response
        if (result.success === false) {
          console.error("Backend returned error in success response:", result);
          throw new Error(result.error || "Backend operation failed");
        }
        
        if (!result.success) {
          console.error("Missing success field in response:", result);
          throw new Error("Invalid response format from server");
        }
        
      } catch (parseError) {
        console.error("Failed to parse JSON response:", parseError);
        throw new Error("Invalid response format from server");
      }

      console.log("✅ Profile saved successfully");
      console.log("🎯 Server response onboarded value:", result.data?.onboarded);
      console.log("🎯 Full result data:", result.data);
      
      // PHASE 5: Store onboarding completion state
      if (result.data?.onboarded) {
        localStorage.setItem("onboarding_complete", "true");
        localStorage.setItem("user_profile", JSON.stringify(result.data));
        console.log("🎯 Onboarding completion stored in localStorage");
      } else {
        // Fallback: If API was successful but onboarded flag not set, still complete onboarding
        console.log("⚠️ API successful but no onboarded flag, setting completion manually");
        localStorage.setItem("onboarding_complete", "true");
        localStorage.setItem("user_profile", JSON.stringify(result.data || {}));
      }
      
      // Refresh profile context to update global state
      await refreshProfile();
      console.log("🎯 Profile context refreshed");
      
      // Redirect to dashboard
      console.log("🎯 Redirecting to dashboard...");
      router.push("/dashboard");

    } catch (error) {
      console.error("🔍 SUBMIT ERROR:", error);
      console.error("🔍 ERROR MESSAGE:", error.message);
      alert(error.message || "Failed to save profile. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex items-center justify-center bg-background min-h-screen">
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
              <Label>Industry</Label>
              <Select onValueChange={handleIndustryChange}>
                <SelectTrigger>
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

  console.log("✅ Profile saved successfully");
  console.log("🎯 Server response onboarded value:", result.data?.onboarded);
  console.log("🎯 Full result data:", result.data);
  
  // PHASE 5: Store onboarding completion state
  if (result.data?.onboarded) {
    localStorage.setItem("onboarding_complete", "true");
    localStorage.setItem("user_profile", JSON.stringify(result.data));
    console.log("🎯 Onboarding completion stored in localStorage");
  } else {
    // Fallback: If API was successful but onboarded flag not set, still complete onboarding
    console.log("⚠️ API successful but no onboarded flag, setting completion manually");
    localStorage.setItem("onboarding_complete", "true");
    localStorage.setItem("user_profile", JSON.stringify(result.data || {}));
  }
  
  // Refresh profile context to update global state
  await refreshProfile();
  console.log("🎯 Profile context refreshed");
  
  // Redirect to dashboard
  console.log("🎯 Redirecting to dashboard...");
  router.push("/dashboard");

} catch (error) {
  console.error("🔍 SUBMIT ERROR:", error);
  console.error("🔍 ERROR MESSAGE:", error.message);
  alert(error.message || "Failed to save profile. Please try again.");
} finally {
  setSubmitting(false);
}
};

return (
<div className="flex items-center justify-center bg-background min-h-screen">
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
          <Label>Industry</Label>
          <Select onValueChange={handleIndustryChange}>
            <SelectTrigger>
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
            <Label>Specialization</Label>
            <Select
              onValueChange={(value) => handleChange("subIndustry", value)}
            >
              <SelectTrigger>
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
          {errors.skills && (
            <p className="text-sm text-red-500">{errors.skills}</p>
          )}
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
          {errors.bio && (
            <p className="text-sm text-red-500">{errors.bio}</p>
          )}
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

export default OnboardingForm;