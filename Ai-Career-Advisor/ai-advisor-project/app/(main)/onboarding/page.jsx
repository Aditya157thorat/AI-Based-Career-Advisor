import { industries } from "@/data/industries"
import OnboardingForm from "@/app/(main)/onboarding/_components/onboarding-form";

const OnboardingPage = () => {
  return (
    <main>
      <div className="mb-12 space-y-3 text-center">
        <h1 className="text-5xl md:text-6xl font-bold gradient-title text-center">Build Your Profile</h1>
        <p className="text-lg text-muted-foreground text-center mx-auto">
          Help us understand your skills, interests, and career goals so we can provide personalized recommendations
        </p>
      </div>
      <OnboardingForm industries={industries}/>
    </main>
  )
}

export default OnboardingPage