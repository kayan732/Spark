import Hero from "@/components/Hero";
import Services from "@/components/Services";
import Reviews from "@/components/Reviews";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <main className="relative min-h-screen w-full overflow-x-clip bg-ink-900 text-bone">
      <Hero />
      <Services />
      <Reviews />
      <Contact />
      <Footer />
    </main>
  );
}
