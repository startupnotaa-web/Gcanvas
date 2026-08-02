import { useEffect } from 'react';
import { Nav } from './sections/Nav';
import { Hero } from './sections/Hero';
import { TheProblem } from './sections/TheProblem';
import { HowItWorks } from './sections/HowItWorks';
import { TheMentor } from './sections/TheMentor';
import { Modules } from './sections/Modules';
import { ForWhom } from './sections/ForWhom';
import { Pricing } from './sections/Pricing';
import { FinalCTA } from './sections/FinalCTA';
import { Footer } from './sections/Footer';
import './landing.css';

export function LandingPage() {
  // Intersection Observer for scroll reveal animations
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          // No unobserve, we want it to animate once but if they refresh we want it.
          // Wait, the prompt says: "Elementos só animam na primeira vez que entram na viewport — nada de re-animar ao rolar de volta"
          // So we unobserve after revealing.
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.reveal').forEach((el) => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="landing-layout">
      <Nav />
      <Hero />
      <TheProblem />
      <HowItWorks />
      <TheMentor />
      <Modules />
      <ForWhom />
      <Pricing />
      <FinalCTA />
      <Footer />
    </div>
  );
}
