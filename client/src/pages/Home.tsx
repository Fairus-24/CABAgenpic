import { Hero } from "@/components/Hero";
import { ImageGrid } from "@/components/ImageGrid";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/10">
      {/* Navigation / Header */}
      <header className="fixed top-0 left-0 right-0 z-50 px-4 md:px-6 py-3 md:py-4 flex items-center justify-between bg-background/80 backdrop-blur-md border-b border-border/40">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 md:w-8 md:h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-heading font-bold text-base md:text-lg">
            C
          </div>
          <span className="font-heading font-semibold text-base md:text-lg tracking-tight">CABAgenpic.ai</span>
        </div>
        <a 
          href="https://github.com" 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          About
        </a>
      </header>

      <main className="pt-20">
        <Hero />
        
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <ImageGrid />
        </motion.div>
      </main>

      <footer className="py-12 border-t border-border/40 bg-secondary/20">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} CABAgenpic AI. All portraits are uniquely generated.
          </p>
          <div className="flex gap-6">
            <span className="text-xs text-muted-foreground/60 uppercase tracking-widest font-semibold">
              Powered by Replit AI
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
