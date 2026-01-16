import { industries } from "@/data/industries"
import OnboardingForm from "@/app/(main)/onboarding/_components/onboarding-form";



const OnboardingPage = () => {
  return (
    <main>
      
      <OnboardingForm industries={industries}/>

    </main>
  )
}

export default OnboardingPage