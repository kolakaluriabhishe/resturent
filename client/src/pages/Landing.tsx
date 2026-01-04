import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, ChefHat, Utensils } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="px-6 py-4 flex items-center justify-between max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground">
            <Utensils className="w-6 h-6" />
          </div>
          <span className="font-display font-bold text-2xl tracking-tight">Savor</span>
        </div>
        <Link href="/auth">
          <Button variant="outline" className="rounded-full">Sign In</Button>
        </Link>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-24 px-6 py-12 lg:py-0 max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="flex-1 max-w-xl space-y-8"
        >
          <h1 className="font-display font-bold text-5xl lg:text-7xl leading-[1.1]">
            Taste the <span className="text-primary">extraordinary</span> in every bite.
          </h1>
          <p className="text-lg lg:text-xl text-muted-foreground leading-relaxed">
            Experience culinary excellence delivered to your table. Fresh ingredients, masterful preparation, and unforgettable flavors.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/menu">
              <Button size="lg" className="rounded-full text-lg h-14 px-8 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-1 transition-all">
                View Menu <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link href="/auth">
              <Button variant="outline" size="lg" className="rounded-full text-lg h-14 px-8">
                Admin Access
              </Button>
            </Link>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="flex-1 w-full max-w-xl relative"
        >
          <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" />
          {/* Landing page hero dish image */}
          <img 
            src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80"
            alt="Delicious Salad"
            className="relative w-full aspect-square object-cover rounded-[3rem] shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-700"
          />
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="absolute -bottom-6 -left-6 bg-card p-4 rounded-2xl shadow-xl border border-border/50 flex items-center gap-4"
          >
            <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center text-primary">
              <ChefHat className="w-6 h-6" />
            </div>
            <div>
              <p className="font-bold text-foreground">Top Rated</p>
              <p className="text-sm text-muted-foreground">by 500+ customers</p>
            </div>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}
