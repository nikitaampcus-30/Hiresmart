import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Zap, Brain, Target, Users, ArrowRight, Upload, Sparkles, Rocket, Star, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5 } }),
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
              <Zap className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-foreground">HireSmart</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">Login</Button>
            </Link>
            <Link to="/register">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="gradient-hero py-20 lg:py-32">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-medium mb-6">
              <Sparkles className="w-3 h-3" /> AI-Powered Hiring Platform
            </span>
          </motion.div>
          <motion.h1
            className="text-4xl lg:text-6xl font-extrabold text-foreground leading-tight mb-5"
            initial="hidden" animate="visible" variants={fadeUp} custom={1}
          >
            Smarter Hiring{" "}
            {/* <span className="gradient-primary bg-clip-text text-transparent">Starts Here</span> */}
          </motion.h1>
          <motion.p
            className="text-lg text-muted-foreground max-w-xl mx-auto mb-8"
            initial="hidden" animate="visible" variants={fadeUp} custom={2}
          >
            AI-powered resume screening and intelligent job matching that helps candidates find their dream roles and recruiters discover top talent — faster.
          </motion.p>
          <motion.div className="flex flex-wrap items-center justify-center gap-3" initial="hidden" animate="visible" variants={fadeUp} custom={3}>
            <Link to="/register">
              <Button size="lg" className="gap-2">Get Started <ArrowRight className="w-4 h-4" /></Button>
            </Link>
            <Link to="/login">
              <Button variant="outline" size="lg">Explore Demo</Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-foreground mb-3">Everything you need to hire smarter</h2>
            <p className="text-muted-foreground max-w-lg mx-auto">Powerful AI tools that streamline the entire hiring pipeline for both candidates and recruiters.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              { icon: Brain, title: "AI Resume Screening", desc: "Automatically parse and analyze resumes to extract key skills, experience, and qualifications." },
              { icon: Target, title: "Smart Job Matching", desc: "Intelligent matching algorithm that connects candidates with the most relevant opportunities." },
              { icon: Users, title: "Applicant Tracking", desc: "Recruiters can easily track, review, and manage applicants through every stage of the pipeline." },
            ].map((f, i) => (
              <motion.div
                key={f.title}
                className="bg-card rounded-xl border border-border p-6 shadow-soft hover:shadow-card transition-shadow"
                initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i}
              >
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-secondary-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-card border-y border-border">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-foreground mb-3">How it works</h2>
            <p className="text-muted-foreground">Three simple steps to smarter hiring</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-3xl mx-auto">
            {[
              { icon: Upload, step: "01", title: "Upload or Create", desc: "Candidates upload resumes. Recruiters create job postings." },
              { icon: Sparkles, step: "02", title: "Get Smart Matches", desc: "Our AI analyzes skills and experience to find the best fits." },
              { icon: Rocket, step: "03", title: "Hire or Apply Faster", desc: "Act on insights. Apply to top matches or shortlist top talent." },
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center mx-auto mb-4">
                  <s.icon className="w-5 h-5 text-primary-foreground" />
                </div>
                <span className="text-xs font-bold text-primary tracking-wider">STEP {s.step}</span>
                <h3 className="text-lg font-semibold text-foreground mt-1 mb-2">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-foreground mb-3">Trusted by teams everywhere</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              { name: "Priya Sharma", role: "Engineering Manager", quote: "HireSmart cut our screening time by 70%. The AI matching is incredibly accurate." },
              { name: "Marcus Lee", role: "Software Engineer", quote: "Found my dream job in 2 weeks. The match scores helped me focus on the right opportunities." },
              { name: "Rachel Adams", role: "HR Director", quote: "The cleanest hiring tool we've ever used. Our recruiters love the intuitive interface." },
            ].map((t) => (
              <div key={t.name} className="bg-card rounded-xl border border-border p-6 shadow-soft">
                <div className="flex items-center gap-1 mb-3">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-warning text-warning" />)}
                </div>
                <p className="text-sm text-muted-foreground mb-4">"{t.quote}"</p>
                <div>
                  <p className="text-sm font-semibold text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 gradient-hero">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-foreground mb-3">Ready to hire smarter?</h2>
          <p className="text-muted-foreground max-w-md mx-auto mb-6">Join thousands of companies and candidates using AI-powered hiring.</p>
          <Link to="/register">
            <Button size="lg" className="gap-2">Get Started Free <ArrowRight className="w-4 h-4" /></Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-12">
        <div className="container mx-auto px-4">
          <div className="grid sm:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center">
                  <Zap className="w-3.5 h-3.5 text-primary-foreground" />
                </div>
                <span className="font-bold text-foreground">HireSmart</span>
              </div>
              <p className="text-xs text-muted-foreground">AI-powered hiring for the modern workforce.</p>
            </div>
            {[
              { title: "Product", links: ["Features", "Pricing", "Integrations"] },
              { title: "Company", links: ["About", "Careers", "Blog"] },
              { title: "Legal", links: ["Privacy", "Terms", "Contact"] },
            ].map((g) => (
              <div key={g.title}>
                <h4 className="text-sm font-semibold text-foreground mb-3">{g.title}</h4>
                <ul className="space-y-2">
                  {g.links.map((l) => (
                    <li key={l}><a href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">{l}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-border mt-8 pt-6 text-center">
            <p className="text-xs text-muted-foreground">© 2024 HireSmart. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
