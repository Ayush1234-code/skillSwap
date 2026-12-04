import Navbar from '../components/home/Navbar.jsx';
import Hero from '../components/home/Hero.jsx';
import HowItWorks from '../components/home/HowItWorks.jsx';
import AIMatching from '../components/home/AIMatching.jsx';
import PopularSkills from '../components/home/PopularSkills.jsx';
import Features from '../components/home/Features.jsx';
import Statistics from '../components/home/Statistics.jsx';
import Testimonials from '../components/home/Testimonials.jsx';
import FinalCTA from '../components/home/FinalCTA.jsx';
import Footer from '../components/home/Footer.jsx';

export default function Landing() {
  return (
    <div className="relative min-h-screen font-body">
      <Navbar />
      <main>
        <Hero />
        <HowItWorks />
        <AIMatching />
        <PopularSkills />
        <Features />
        <Statistics />
        <Testimonials />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}