"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2, Wand2, Download, Save, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";

export default function ResumeBuilder() {
  const { getToken } = useAuth();
  const [activeTab, setActiveTab] = useState("contact");
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [profile, setProfile] = useState(null);

  const [resumeData, setResumeData] = useState({
    contact: {
      fullName: "",
      email: "",
      phone: "",
      linkedin: "",
      portfolio: "",
      photo: "", // Base64 encoded photo
    },
    summary: "",
    experience: [],
    education: [],
    skills: "",
    projects: [],
  });

  // Load from local storage on mount (optional, nice for DX)
  useEffect(() => {
    const saved = localStorage.getItem("resume-builder-data");
    if (saved) {
      setResumeData(JSON.parse(saved));
    }
  }, []);

  // Fetch user profile for enhancement
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = await getToken();
        if (!token) return;

        const response = await fetch("/api/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setProfile(data);
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      }
    };

    fetchProfile();
  }, [getToken]);

  // Save to local storage on change
  useEffect(() => {
    localStorage.setItem("resume-builder-data", JSON.stringify(resumeData));
  }, [resumeData]);

  const handleContactChange = (e) => {
    setResumeData({
      ...resumeData,
      contact: { ...resumeData.contact, [e.target.name]: e.target.value },
    });
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast.error("Photo size should be less than 5MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setResumeData({
          ...resumeData,
          contact: { ...resumeData.contact, photo: reader.result },
        });
        toast.success("Photo uploaded successfully!");
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    setResumeData({
      ...resumeData,
      contact: { ...resumeData.contact, photo: "" },
    });
    toast.success("Photo removed");
  };

  const handleSummaryChange = (e) => {
    setResumeData({ ...resumeData, summary: e.target.value });
  };

  // Generic handler for array fields (experience, education, projects)
  const addArrayItem = (field, initialItem) => {
    setResumeData({
      ...resumeData,
      [field]: [...resumeData[field], initialItem],
    });
  };

  const updateArrayItem = (field, index, subField, value) => {
    const newData = [...resumeData[field]];
    newData[index][subField] = value;
    setResumeData({ ...resumeData, [field]: newData });
  };

  const removeArrayItem = (field, index) => {
    const newData = [...resumeData[field]];
    newData.splice(index, 1);
    setResumeData({ ...resumeData, [field]: newData });
  };

  const enhanceSummary = async () => {
    console.log("🚀 Enhance summary button clicked!");
    
    if (!resumeData.summary || resumeData.summary.trim().length < 10) {
      console.log("❌ Summary validation failed");
      toast.error("Please write a draft summary first (at least 10 characters)!");
      return;
    }

    // TEMPORARY: Skip profile check for testing
    console.log("⚠️ Skipping profile check for testing");

    setIsEnhancing(true);
    console.log("📤 Starting AI enhancement...");
    
    try {
      // TEMPORARY: Skip authentication for testing
      console.log("⚠️ Skipping authentication for testing");

      const requestBody = {
        summary: resumeData.summary.trim(),
        domain: "technology", // TEMPORARY: hardcoded for testing
        role: "developer",     // TEMPORARY: hardcoded for testing
        experience: "2"        // TEMPORARY: hardcoded for testing
      };
      
      console.log("📤 Request body:", JSON.stringify(requestBody, null, 2));
      console.log("📤 Fetching from: /api/resume/enhance-summary");

      const response = await fetch("/api/resume/enhance-summary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // TEMPORARY: Skip auth header for testing
        },
        body: JSON.stringify(requestBody),
      });

      console.log("📥 Response status:", response.status);
      console.log("📥 Response headers:", Object.fromEntries(response.headers.entries()));

      const responseText = await response.text();
      console.log("📥 Raw response:", responseText);

      if (!response.ok) {
        console.error("❌ API request failed");
        toast.error(`Failed to enhance summary. Status: ${response.status}`);
        return;
      }

      let data;
      try {
        data = JSON.parse(responseText);
        console.log("✅ Parsed response:", data);
      } catch (parseError) {
        console.error("❌ Failed to parse response:", parseError);
        toast.error("Invalid response from server");
        return;
      }
      
      if (data.enhanced_summary) {
        setResumeData({ ...resumeData, summary: data.enhanced_summary });
        console.log("✅ Summary updated successfully");
        toast.success("Summary enhanced successfully!");
      } else if (data.success && data.enhanced_summary) {
        setResumeData({ ...resumeData, summary: data.enhanced_summary });
        console.log("✅ Summary updated successfully (alternative format)");
        toast.success("Summary enhanced successfully!");
      } else {
        console.error("❌ No enhanced_summary in response:", data);
        toast.error("No enhanced summary returned from server");
      }
    } catch (error) {
      console.error("🔍 Enhancement error:", error);
      toast.error(error.message || "Failed to enhance summary. Please try again.");
    } finally {
      setIsEnhancing(false);
      console.log("🏁 Enhancement process completed");
    }
  };

  const handlePrint = async () => {
    console.log("Download Resume button clicked");
    
    if (!resumeData) {
      console.error("Resume data not found");
      toast.error("Resume data not found");
      return;
    }

    console.log("Resume data found:", resumeData);

    try {
      // Show loading toast
      toast.loading("Generating PDF...");
      console.log("Starting PDF generation...");
      
      // Dynamically import html2pdf to avoid SSR issues
      const html2pdf = (await import("html2pdf.js")).default;
      console.log("html2pdf library loaded");
      
      // Get the resume export container
      const element = document.getElementById("resume-export");
      console.log("Export element found:", element);
      
      if (!element) {
        console.error("Resume export container not found");
        toast.error("Resume export container not found");
        return;
      }

      // Verify DOM colors before export
      const computedStyle = window.getComputedStyle(element);
      console.log("Container computed color:", computedStyle.color);
      console.log("Container computed background:", computedStyle.backgroundColor);
      
      // Check first few child elements
      const firstChild = element.querySelector('h1');
      if (firstChild) {
        const childStyle = window.getComputedStyle(firstChild);
        console.log("H1 computed color:", childStyle.color);
        console.log("H1 computed background:", childStyle.backgroundColor);
      }
      
      // Configure PDF options
      const options = {
        margin: 0,
        filename: "resume.pdf",
        html2canvas: {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: "#ffffff",
          // Force safe color parsing
          ignoreElements: (element) => {
            // Skip elements that might contain problematic CSS
            return false;
          },
          // Ensure clean color extraction
          onclone: function(clonedDoc) {
            // Force all computed colors to be safe
            const allElements = clonedDoc.querySelectorAll('*');
            allElements.forEach(el => {
              const computedStyle = window.getComputedStyle(el);
              const color = computedStyle.color;
              const bgColor = computedStyle.backgroundColor;
              
              // Force black text and white backgrounds
              el.style.color = '#000000';
              el.style.backgroundColor = '#ffffff';
            });
          }
        },
        jsPDF: {
          unit: "pt",
          format: "a4",
          orientation: "portrait"
        }
      };
      
      console.log("PDF options configured:", options);
      
      // Generate and download PDF
      await html2pdf().set(options).from(element).save();
      
      console.log("PDF generated successfully");
      toast.success("Resume downloaded successfully!");
      
    } catch (error) {
      console.error("Resume export failed:", error);
      toast.error("Failed to generate PDF. Please try again.");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 min-h-screen items-start pt-[100px] pb-[80px]">
      {/* Editor Section */}
      <div className="space-y-6 overflow-visible h-auto print:hidden">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold gradient-title">Resume Builder</h2>
          <Button variant="outline" onClick={handlePrint}>
            <Download className="mr-2 h-4 w-4" /> Download PDF
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6 mb-4">
            <TabsTrigger value="contact">Contact</TabsTrigger>
            <TabsTrigger value="summary">Summary</TabsTrigger>
            <TabsTrigger value="exp">Experience</TabsTrigger>
            <TabsTrigger value="edu">Education</TabsTrigger>
            <TabsTrigger value="skills">Skills</TabsTrigger>
            <TabsTrigger value="projects">Projects</TabsTrigger>
          </TabsList>

          {/* Contact Tab */}
          <TabsContent value="contact">
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
                <CardDescription>Your personal details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Photo Upload Section */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Profile Photo</label>
                  <div className="flex items-center gap-4">
                    {resumeData.contact.photo ? (
                      <div className="relative">
                        <img
                          src={resumeData.contact.photo}
                          alt="Profile"
                          className="w-24 h-24 rounded-full object-cover border-2 border-gray-200"
                        />
                        <Button
                          size="icon"
                          variant="destructive"
                          className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                          onClick={removePhoto}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center border-2 border-dashed border-gray-300">
                        <Upload className="h-8 w-8 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="cursor-pointer"
                      />
                      <p className="text-xs text-muted-foreground mt-1">Upload a professional photo (max 5MB)</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Full Name</label>
                    <Input name="fullName" value={resumeData.contact.fullName} onChange={handleContactChange} placeholder="John Doe" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Email</label>
                    <Input name="email" value={resumeData.contact.email} onChange={handleContactChange} placeholder="john@example.com" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Phone</label>
                    <Input name="phone" value={resumeData.contact.phone} onChange={handleContactChange} placeholder="+1 234 567 890" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">LinkedIn URL</label>
                    <Input name="linkedin" value={resumeData.contact.linkedin} onChange={handleContactChange} placeholder="linkedin.com/in/johndoe" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Portfolio / Website</label>
                  <Input name="portfolio" value={resumeData.contact.portfolio} onChange={handleContactChange} placeholder="johndoe.com" />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Summary Tab */}
          <TabsContent value="summary">
            <Card>
              <CardHeader>
                <CardTitle>Professional Summary</CardTitle>
                <CardDescription>A brief overview of your career and goals</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="relative">
                  <Textarea
                    value={resumeData.summary}
                    onChange={handleSummaryChange}
                    placeholder="Experienced software engineer with a passion for..."
                    className="min-h-[150px]"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="absolute right-2 bottom-2 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
                    onClick={enhanceSummary}
                    disabled={isEnhancing}
                  >
                    {isEnhancing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4 mr-1" />}
                    Enhance with AI
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Experience Tab */}
          <TabsContent value="exp">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Work Experience</CardTitle>
                  <CardDescription>Add your previous jobs</CardDescription>
                </div>
                <Button size="sm" onClick={() => addArrayItem("experience", { title: "", company: "", date: "", desc: "" })}>
                  <Plus className="h-4 w-4 mr-1" /> Add
                </Button>
              </CardHeader>
              <CardContent className="space-y-6">
                {resumeData.experience.map((exp, index) => (
                  <div key={index} className="space-y-4 border-b pb-4 last:border-0 last:pb-0 relative">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 text-red-500 hover:text-red-600 hover:bg-red-50"
                      onClick={() => removeArrayItem("experience", index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <div className="grid grid-cols-2 gap-4 mr-8">
                      <Input
                        placeholder="Job Title"
                        value={exp.title}
                        onChange={(e) => updateArrayItem("experience", index, "title", e.target.value)}
                      />
                      <Input
                        placeholder="Company"
                        value={exp.company}
                        onChange={(e) => updateArrayItem("experience", index, "company", e.target.value)}
                      />
                    </div>
                    <Input
                      placeholder="Date Range (e.g. Jan 2020 - Present)"
                      value={exp.date}
                      onChange={(e) => updateArrayItem("experience", index, "date", e.target.value)}
                    />
                    <Textarea
                      placeholder="Description of responsibilities"
                      value={exp.desc}
                      onChange={(e) => updateArrayItem("experience", index, "desc", e.target.value)}
                    />
                  </div>
                ))}
                {resumeData.experience.length === 0 && <p className="text-muted-foreground text-center">No experience added yet.</p>}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Education Tab */}
          <TabsContent value="edu">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Education</CardTitle>
                  <CardDescription>Your academic background</CardDescription>
                </div>
                <Button size="sm" onClick={() => addArrayItem("education", { degree: "", school: "", year: "" })}>
                  <Plus className="h-4 w-4 mr-1" /> Add
                </Button>
              </CardHeader>
              <CardContent className="space-y-6">
                {resumeData.education.map((edu, index) => (
                  <div key={index} className="space-y-4 border-b pb-4 last:border-0 last:pb-0 relative">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 text-red-500 hover:text-red-600 hover:bg-red-50"
                      onClick={() => removeArrayItem("education", index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <div className="grid grid-cols-2 gap-4 mr-8">
                      <Input
                        placeholder="Degree / Major"
                        value={edu.degree}
                        onChange={(e) => updateArrayItem("education", index, "degree", e.target.value)}
                      />
                      <Input
                        placeholder="School / University"
                        value={edu.school}
                        onChange={(e) => updateArrayItem("education", index, "school", e.target.value)}
                      />
                    </div>
                    <Input
                      placeholder="Year (e.g. 2024)"
                      value={edu.year}
                      onChange={(e) => updateArrayItem("education", index, "year", e.target.value)}
                    />
                  </div>
                ))}
                {resumeData.education.length === 0 && <p className="text-muted-foreground text-center">No education added yet.</p>}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Skills Tab */}
          <TabsContent value="skills">
            <Card>
              <CardHeader>
                <CardTitle>Skills</CardTitle>
                <CardDescription>List your technical and soft skills</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="JavaScript, React, Python, Leadership, etc."
                  className="min-h-[100px]"
                  value={resumeData.skills}
                  onChange={(e) => setResumeData({ ...resumeData, skills: e.target.value })}
                />
                <p className="text-xs text-muted-foreground mt-2">Separate skills with commas.</p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Projects Tab */}
          <TabsContent value="projects">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Projects</CardTitle>
                  <CardDescription>Showcase your work</CardDescription>
                </div>
                <Button size="sm" onClick={() => addArrayItem("projects", { name: "", tech: "", desc: "", link: "" })}>
                  <Plus className="h-4 w-4 mr-1" /> Add
                </Button>
              </CardHeader>
              <CardContent className="space-y-6">
                {resumeData.projects.map((proj, index) => (
                  <div key={index} className="space-y-4 border-b pb-4 last:border-0 last:pb-0 relative">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 text-red-500 hover:text-red-600 hover:bg-red-50"
                      onClick={() => removeArrayItem("projects", index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <div className="grid grid-cols-2 gap-4 mr-8">
                      <Input
                        placeholder="Project Name"
                        value={proj.name}
                        onChange={(e) => updateArrayItem("projects", index, "name", e.target.value)}
                      />
                      <Input
                        placeholder="Tech Stack (e.g. React, Node.js)"
                        value={proj.tech}
                        onChange={(e) => updateArrayItem("projects", index, "tech", e.target.value)}
                      />
                    </div>
                    <Input
                      placeholder="Link (Optional)"
                      value={proj.link}
                      onChange={(e) => updateArrayItem("projects", index, "link", e.target.value)}
                    />
                    <Textarea
                      placeholder="Description"
                      value={proj.desc}
                      onChange={(e) => updateArrayItem("projects", index, "desc", e.target.value)}
                    />
                  </div>
                ))}
                {resumeData.projects.length === 0 && <p className="text-muted-foreground text-center">No projects added yet.</p>}
              </CardContent>
            </Card>
          </TabsContent>

        </Tabs>
      </div>

      {/* Preview Section - A4 Ratio - Print Friendly */}
      <div className="bg-muted/30 p-8 rounded-lg border overflow-visible h-auto">
        <div id="resume-export" className="bg-white text-black p-12 shadow-lg min-h-[29.7cm] w-full max-w-[21cm] mx-auto space-y-6" style={{ 
          background: '#ffffff', 
          color: '#000000',
          pageBreakInside: 'avoid',
          width: '794px',
          padding: '40px'
        }}>
          {/* Header */}
          <div className="resume-section border-b pb-4" style={{ pageBreakInside: 'avoid' }}>
            <div className="flex items-center gap-6">
              {resumeData.contact.photo && (
                <img
                  src={resumeData.contact.photo}
                  alt="Profile Photo"
                  className="resume-photo w-20 h-20 rounded-full object-cover border-2 border-gray-300"
                  style={{
                    width: '80px',
                    height: '80px',
                    objectFit: 'cover',
                    borderRadius: '50%'
                  }}
                />
              )}
              <div className={resumeData.contact.photo ? "flex-1" : "flex-1 text-center"}>
                <h1 className="text-3xl font-bold uppercase tracking-wider">{resumeData.contact.fullName || "Your Name"}</h1>
                <div className={`flex flex-wrap ${resumeData.contact.photo ? '' : 'justify-center'} gap-4 text-sm mt-2`}>
                  {resumeData.contact.email && <span>{resumeData.contact.email}</span>}
                  {resumeData.contact.phone && <span>• {resumeData.contact.phone}</span>}
                  {resumeData.contact.linkedin && <span>• {resumeData.contact.linkedin}</span>}
                  {resumeData.contact.portfolio && <span>• {resumeData.contact.portfolio}</span>}
                </div>
              </div>
            </div>
          </div>

          {/* Summary */}
          {resumeData.summary && (
            <div className="resume-section space-y-2" style={{ pageBreakInside: 'avoid' }}>
              <h2 className="text-lg font-bold uppercase border-b-2 border-gray-800 pb-1">Professional Summary</h2>
              <p className="text-sm leading-relaxed">{resumeData.summary}</p>
            </div>
          )}

          {/* Experience */}
          {resumeData.experience.length > 0 && (
            <div className="resume-section space-y-4" style={{ pageBreakInside: 'avoid' }}>
              <h2 className="text-lg font-bold uppercase border-b-2 border-gray-800 pb-1">Work Experience</h2>
              {resumeData.experience.map((exp, i) => (
                <div key={i}>
                  <div className="flex justify-between items-baseline">
                    <h3 className="font-bold">{exp.title}</h3>
                    <span className="text-sm">{exp.date}</span>
                  </div>
                  <div className="text-sm font-semibold mb-1">{exp.company}</div>
                  <p className="text-sm whitespace-pre-wrap">{exp.desc}</p>
                </div>
              ))}
            </div>
          )}

          {/* Projects */}
          {resumeData.projects.length > 0 && (
            <div className="resume-section space-y-4" style={{ pageBreakInside: 'avoid' }}>
              <h2 className="text-lg font-bold uppercase border-b-2 border-gray-800 pb-1">Projects</h2>
              {resumeData.projects.map((proj, i) => (
                <div key={i}>
                  <div className="flex justify-between items-baseline">
                    <h3 className="font-bold">{proj.name}</h3>
                    {proj.link && <a href={proj.link} target="_blank" className="text-xs text-blue-600 hover:underline">{proj.link}</a>}
                  </div>
                  <div className="text-sm font-semibold mb-1 italic">{proj.tech}</div>
                  <p className="text-sm">{proj.desc}</p>
                </div>
              ))}
            </div>
          )}

          {/* Education */}
          {resumeData.education.length > 0 && (
            <div className="resume-section space-y-4" style={{ pageBreakInside: 'avoid' }}>
              <h2 className="text-lg font-bold uppercase border-b-2 border-gray-800 pb-1">Education</h2>
              {resumeData.education.map((edu, i) => (
                <div key={i} className="flex justify-between">
                  <div>
                    <h3 className="font-bold">{edu.school}</h3>
                    <div className="text-sm">{edu.degree}</div>
                  </div>
                  <span className="text-sm">{edu.year}</span>
                </div>
              ))}
            </div>
          )}

          {/* Skills */}
          {resumeData.skills && (
            <div className="resume-section space-y-2" style={{ pageBreakInside: 'avoid' }}>
              <h2 className="text-lg font-bold uppercase border-b-2 border-gray-800 pb-1">Skills</h2>
              <p className="text-sm leading-relaxed">{resumeData.skills}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
