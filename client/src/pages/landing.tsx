import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { 
  MessageSquare, 
  BarChart3, 
  Shield, 
  Users, 
  Zap, 
  CheckCircle2,
  Lock,
  Eye,
  TrendingUp
} from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Zap className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-xl font-semibold tracking-tight">Itus AI</span>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <a href="/api/login">
              <Button data-testid="button-login">Sign In</Button>
            </a>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden py-24 lg:py-32">
          <div className="container mx-auto px-6">
            <div className="mx-auto max-w-4xl text-center">
              <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl" style={{ letterSpacing: "-0.02em" }}>
                Workplace Intelligence,{" "}
                <span className="text-muted-foreground">Without the Surveillance</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
                Itus AI helps organizations capture work insights from conversations, 
                turn them into actionable themes, and give leadership a clear pulse — 
                all while respecting employee privacy.
              </p>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                <a href="/api/login">
                  <Button size="lg" data-testid="button-get-started">
                    Get Started
                  </Button>
                </a>
                <Button variant="outline" size="lg" data-testid="button-learn-more">
                  Learn More
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t py-24">
          <div className="container mx-auto px-6">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-3xl font-semibold tracking-tight" style={{ letterSpacing: "-0.02em" }}>
                Built for Modern Organizations
              </h2>
              <p className="mt-4 text-muted-foreground">
                Three powerful experiences designed to help everyone work better.
              </p>
            </div>

            <div className="mt-16 grid gap-8 md:grid-cols-3">
              <Card className="relative overflow-visible">
                <CardContent className="p-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <MessageSquare className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold">Employee Chat</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    A workplace assistant that helps clarify tasks, summarize discussions, 
                    and identify next steps — fast and familiar.
                  </p>
                  <ul className="mt-4 space-y-2">
                    <li className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-chart-2" />
                      Personal insights
                    </li>
                    <li className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-chart-2" />
                      Auto-extracted tasks
                    </li>
                    <li className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-chart-2" />
                      Context-aware answers
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="relative overflow-visible">
                <CardContent className="p-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-chart-3/20">
                    <BarChart3 className="h-6 w-6 text-chart-3" />
                  </div>
                  <h3 className="text-lg font-semibold">Insights Layer</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Transform conversations into themes, weekly summaries, 
                    and action items for both personal and org-level views.
                  </p>
                  <ul className="mt-4 space-y-2">
                    <li className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-chart-2" />
                      Weekly summaries
                    </li>
                    <li className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-chart-2" />
                      Theme extraction
                    </li>
                    <li className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-chart-2" />
                      Trend tracking
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="relative overflow-visible">
                <CardContent className="p-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-chart-5/20">
                    <Users className="h-6 w-6 text-chart-5" />
                  </div>
                  <h3 className="text-lg font-semibold">Admin Portal</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Manage users, view org-level insights, set goals, 
                    and maintain privacy controls — all in one place.
                  </p>
                  <ul className="mt-4 space-y-2">
                    <li className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-chart-2" />
                      Role management
                    </li>
                    <li className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-chart-2" />
                      Goal tracking
                    </li>
                    <li className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-chart-2" />
                      Audit visibility
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="border-t bg-muted/30 py-24">
          <div className="container mx-auto px-6">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-chart-2/20">
                <Shield className="h-8 w-8 text-chart-2" />
              </div>
              <h2 className="text-3xl font-semibold tracking-tight" style={{ letterSpacing: "-0.02em" }}>
                Privacy-First by Design
              </h2>
              <p className="mt-4 text-muted-foreground">
                We believe in insight without invasion. Every feature is built 
                with privacy at its core.
              </p>
            </div>

            <div className="mx-auto mt-16 max-w-4xl">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="flex gap-4 rounded-lg border bg-card p-6">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <Lock className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Privacy Mode</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      When enabled, no admin or team lead can see raw message text — 
                      only aggregated insights and redacted snippets.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 rounded-lg border bg-card p-6">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <Eye className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Audit Logging</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Every admin action and analytics access is logged, 
                      ensuring complete transparency and accountability.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 rounded-lg border bg-card p-6">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <TrendingUp className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Aggregated Data Only</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Leadership sees trends, not individual messages. 
                      Clear UI indicators show when viewing aggregated data.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 rounded-lg border bg-card p-6">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <Shield className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Retention Controls</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Set message retention policies (30, 60, or 90 days) 
                      to ensure data isn't kept longer than needed.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t py-24">
          <div className="container mx-auto px-6">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-3xl font-semibold tracking-tight" style={{ letterSpacing: "-0.02em" }}>
                Ready to Transform Your Workplace?
              </h2>
              <p className="mt-4 text-muted-foreground">
                Join organizations that trust Itus AI for workplace intelligence.
              </p>
              <div className="mt-10">
                <a href="/api/login">
                  <Button size="lg" data-testid="button-start-free">
                    Start Free Trial
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-12">
        <div className="container mx-auto px-6">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded bg-primary">
                <Zap className="h-3 w-3 text-primary-foreground" />
              </div>
              <span className="text-sm font-medium">Itus AI</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Workplace intelligence, built on trust.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
