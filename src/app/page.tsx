"use client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Users,
  FileText,
  CheckCircle,
  Mic,
  Search,
  Share,
  Zap,
  Star,
  Play,
  Calendar,
  MessageSquare,
  Target,
  TrendingUp,
} from "lucide-react";
import Header from "@/components/header";

export default function HomePage() {
  const { data: session } = authClient.useSession();

  return (
    <>
    <Header />
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950">
        <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] dark:bg-grid-slate-700/25 dark:[mask-image:linear-gradient(0deg,rgba(255,255,255,0.1),rgba(255,255,255,0.5))]" />
        <div className="relative container mx-auto px-4 py-20 lg:py-32">
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center rounded-full border bg-white/50 backdrop-blur-sm px-4 py-2 text-sm text-muted-foreground dark:bg-card/50 mb-8">
              <Mic className="mr-2 h-4 w-4" />
              <span>Turn every meeting into actionable insights</span>
            </div>

            <h1 className="text-5xl lg:text-7xl font-bold bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 dark:from-white dark:via-slate-100 dark:to-slate-200 bg-clip-text text-transparent mb-6">
              Your Meeting AI
              <br />
              <span className="text-4xl lg:text-5xl">Assistant</span>
            </h1>

            <p className="text-xl lg:text-2xl text-muted-foreground mb-8 max-w-4xl mx-auto leading-relaxed">
              Notivue automatically joins your Zoom, Teams, and Google Meet
              calls to provide real-time transcripts, intelligent summaries, and
              extract action items — so you can focus on the conversation, not
              note-taking.
            </p>

            {/* Real Example Preview */}
            <div className="bg-card rounded-xl shadow-lg border p-6 mb-12 max-w-3xl mx-auto text-left">
              <div className="flex items-center mb-4">
                <div className="w-3 h-3 bg-destructive rounded-full animate-pulse mr-2"></div>
                <span className="text-sm font-medium text-muted-foreground">
                  Live transcribing: "Q4 Planning - Marketing Team"
                </span>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex">
                  <span className="font-medium text-primary min-w-[80px]">
                    Sarah:
                  </span>
                  <span className="text-foreground">
                    "We need to finalize the campaign budget by Friday..."
                  </span>
                </div>
                <div className="flex">
                  <span className="font-medium text-emerald-600 min-w-[80px]">
                    Mike:
                  </span>
                  <span className="text-foreground">
                    "I'll review the analytics and send the report by Thursday."
                  </span>
                </div>
                <div className="bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-400 pl-3 py-2">
                  <div className="flex items-center text-amber-800 dark:text-amber-200 text-xs font-medium mb-1">
                    <Target className="w-3 h-3 mr-1" />
                    Action Item Detected
                  </div>
                  <span className="text-amber-700 dark:text-amber-300 text-sm">
                    Mike to send analytics report by Thursday
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              {session ? (
                <Button size="lg" className="text-lg px-8 py-3" asChild>
                  <Link href="/dashboard">
                    Go to Dashboard
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              ) : (
                <>
                  <Button size="lg" className="text-lg px-8 py-3" asChild>
                    <Link href="/register">
                      Start Free 14-Day Trial
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="text-lg px-8 py-3"
                    asChild
                  >
                    <Link href="/login">
                      <Play className="mr-2 h-5 w-5" />
                      Watch 2-Min Demo
                    </Link>
                  </Button>
                </>
              )}
            </div>

            <div className="flex items-center justify-center space-x-8 text-sm text-muted-foreground">
              <div className="flex items-center">
                <Clock className="w-4 h-4 mr-2 text-emerald-500" />
                Saves 3.2 hours/week per user
              </div>
              <div className="flex items-center">
                <CheckCircle className="w-4 h-4 mr-2 text-emerald-500" />
                94% action item capture rate
              </div>
              <div className="flex items-center">
                <Users className="w-4 h-4 mr-2 text-emerald-500" />
                12,000+ meetings summarized daily
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Specific Problem Section */}
      <section className="py-20 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-foreground mb-12 text-center">
              The meeting problem every team knows too well
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="text-5xl mb-4">🤯</div>
                <h3 className="font-semibold text-lg mb-3 text-foreground">
                  "Wait, what did we decide on the budget?"
                </h3>
                <p className="text-muted-foreground text-sm">
                  Key decisions get lost in back-to-back meetings. Teams spend
                  20+ minutes in follow-up calls just to clarify what was
                  actually agreed upon.
                </p>
              </div>
              <div className="text-center">
                <div className="text-5xl mb-4">😴</div>
                <h3 className="font-semibold text-lg mb-3 text-foreground">
                  "Who's supposed to do what by when?"
                </h3>
                <p className="text-muted-foreground text-sm">
                  Action items mentioned in passing get forgotten. 67% of
                  meeting tasks never get tracked, leading to missed deadlines
                  and frustrated teams.
                </p>
              </div>
              <div className="text-center">
                <div className="text-5xl mb-4">📝</div>
                <h3 className="font-semibold text-lg mb-3 text-foreground">
                  "Let me just review the recording..."
                </h3>
                <p className="text-muted-foreground text-sm">
                  Managers waste 2-3 hours weekly re-watching meetings to write
                  summaries for leadership and absent team members.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Specific Features with Real Examples */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-5xl font-bold text-foreground mb-6">
              How Notivue works in your actual meetings
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Real examples from actual customer meetings — see exactly what
              you'll get.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 mb-16">
            <Card className="group hover:shadow-lg transition-all duration-300 border-0 shadow-sm">
              <CardHeader className="pb-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Mic className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-2xl">
                  Smart Meeting Summaries
                </CardTitle>
                <CardDescription className="text-base">
                  Context-aware summaries that capture decisions, not just
                  discussion
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-muted/50 rounded-lg p-4 mb-4">
                  <h4 className="font-medium text-sm text-foreground mb-2">
                    Example from "Product Roadmap Review":
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <strong>Key Decision:</strong> Moved mobile app release
                      from Q2 to Q3 due to API dependencies
                    </div>
                    <div>
                      <strong>Budget Impact:</strong> Additional $15K allocated
                      for third-party integration
                    </div>
                    <div>
                      <strong>Risk Identified:</strong> Customer churn risk if
                      delay exceeds 6 weeks
                    </div>
                  </div>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 flex-shrink-0" />
                    Identifies decisions vs. general discussion
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 flex-shrink-0" />
                    Flags budget/resource implications automatically
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-lg transition-all duration-300 border-0 shadow-sm">
              <CardHeader className="pb-4">
                <div className="w-12 h-12 bg-violet-100 dark:bg-violet-900/30 rounded-lg flex items-center justify-center mb-4">
                  <Target className="h-6 w-6 text-violet-600 dark:text-violet-400" />
                </div>
                <CardTitle className="text-2xl">
                  Action Item Extraction
                </CardTitle>
                <CardDescription className="text-base">
                  Automatically detects and assigns tasks with smart due date
                  suggestions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-muted/50 rounded-lg p-4 mb-4">
                  <h4 className="font-medium text-sm text-foreground mb-3">
                    Detected from: "Sprint Planning Meeting"
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-2 bg-card rounded border-l-4 border-primary">
                      <div>
                        <div className="font-medium text-sm">
                          Complete user story wireframes
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Assigned to: Alex Chen
                        </div>
                      </div>
                      <div className="text-xs bg-amber-100 dark:bg-amber-900/30 px-2 py-1 rounded">
                        Due: Fri 15th
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-card rounded border-l-4 border-emerald-500">
                      <div>
                        <div className="font-medium text-sm">
                          Set up staging environment
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Assigned to: DevOps Team
                        </div>
                      </div>
                      <div className="text-xs bg-destructive/10 px-2 py-1 rounded">
                        Due: Wed 13th
                      </div>
                    </div>
                  </div>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 flex-shrink-0" />
                    Syncs directly to Asana, Jira, Monday.com
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 flex-shrink-0" />
                    Smart due date suggestions based on context
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-lg transition-all duration-300 border-0 shadow-sm">
              <CardHeader className="pb-4">
                <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center mb-4">
                  <Search className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                </div>
                <CardTitle className="text-2xl">
                  Instant Meeting Search
                </CardTitle>
                <CardDescription className="text-base">
                  Find any discussion, decision, or mention across all meetings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-muted/50 rounded-lg p-4 mb-4">
                  <div className="flex items-center mb-3 p-2 bg-card rounded border">
                    <Search className="w-4 h-4 text-muted-foreground mr-2" />
                    <span className="text-sm text-muted-foreground">
                      Search: "marketing budget Q4"
                    </span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="p-2 bg-primary/10 rounded">
                      <div className="font-medium">
                        Marketing Planning - Oct 5th
                      </div>
                      <div className="text-muted-foreground">
                        "...approved $125K for Q4 campaigns, with $40K allocated
                        to paid social..."
                      </div>
                      <div className="text-xs text-primary mt-1">
                        Jump to 14:32 ↗
                      </div>
                    </div>
                    <div className="p-2 bg-primary/10 rounded">
                      <div className="font-medium">
                        Leadership Sync - Oct 12th
                      </div>
                      <div className="text-muted-foreground">
                        "...marketing budget tracking 15% under Q4
                        projections..."
                      </div>
                      <div className="text-xs text-primary mt-1">
                        Jump to 8:15 ↗
                      </div>
                    </div>
                  </div>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 flex-shrink-0" />
                    Search across 1000s of hours of meetings instantly
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 flex-shrink-0" />
                    Jump directly to the exact moment in recordings
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-lg transition-all duration-300 border-0 shadow-sm">
              <CardHeader className="pb-4">
                <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                </div>
                <CardTitle className="text-2xl">Meeting Analytics</CardTitle>
                <CardDescription className="text-base">
                  Understand your meeting patterns and team productivity
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-muted/50 rounded-lg p-4 mb-4">
                  <h4 className="font-medium text-sm text-foreground mb-3">
                    Your team's meeting insights (last 30 days):
                  </h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-2xl font-bold text-primary">73%</div>
                      <div className="text-muted-foreground">
                        Action items completed on time
                      </div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-emerald-600">
                        18 min
                      </div>
                      <div className="text-muted-foreground">
                        Average meeting length
                      </div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-violet-600">
                        4.2x
                      </div>
                      <div className="text-muted-foreground">
                        More decisions per meeting
                      </div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-orange-600">
                        89%
                      </div>
                      <div className="text-muted-foreground">
                        Team satisfaction score
                      </div>
                    </div>
                  </div>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 flex-shrink-0" />
                    Track meeting ROI and team productivity trends
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 flex-shrink-0" />
                    Identify meeting fatigue and optimization opportunities
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Real Customer Stories */}
      <section className="py-24 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-5xl font-bold text-foreground mb-6">
              Real results from real teams
            </h2>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <div className="flex mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 text-amber-400 fill-current"
                    />
                  ))}
                </div>
                <p className="text-muted-foreground mb-4">
                  "Notivue caught a $50K budget discrepancy that we missed in
                  our quarterly review meeting. The AI noticed the numbers
                  didn't add up when two directors gave conflicting figures."
                </p>
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-primary/80 to-primary flex items-center justify-center text-white font-semibold text-sm mr-3">
                    SC
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">Sarah Chen</p>
                    <p className="text-sm text-muted-foreground">
                      VP Finance, TechFlow (Series B, 200 employees)
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <div className="flex mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 text-amber-400 fill-current"
                    />
                  ))}
                </div>
                <p className="text-muted-foreground mb-4">
                  "Our sprint retrospectives are 40% shorter now. Instead of
                  'what did we decide last time?', we jump straight into
                  Notivue's summary and focus on moving forward."
                </p>
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600 flex items-center justify-center text-white font-semibold text-sm mr-3">
                    MR
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">
                      Marcus Rodriguez
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Engineering Manager, DevCorp (100-person dev team)
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <div className="flex mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 text-amber-400 fill-current"
                    />
                  ))}
                </div>
                <p className="text-muted-foreground mb-4">
                  "I used to spend 6 hours every Monday writing meeting
                  summaries for leadership. Now Notivue generates them in 2
                  minutes, and they're actually better than mine were."
                </p>
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-violet-400 to-violet-600 flex items-center justify-center text-white font-semibold text-sm mr-3">
                    JP
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">
                      Jessica Park
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Chief of Staff, GrowthCo (Remote-first, 500 employees)
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Specific Metrics */}
          <div className="mt-16 bg-background rounded-xl p-8 shadow-sm">
            <h3 className="text-2xl font-bold text-foreground mb-8 text-center">
              Measured impact across 500+ companies using Notivue
            </h3>
            <div className="grid md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">
                  3.2 hours
                </div>
                <div className="text-sm text-muted-foreground">
                  saved per person per week on meeting admin
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-emerald-600 mb-2">
                  89%
                </div>
                <div className="text-sm text-muted-foreground">
                  of action items now get completed on time
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-violet-600 mb-2">
                  73%
                </div>
                <div className="text-sm text-muted-foreground">
                  reduction in follow-up "what did we decide?" meetings
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-600 mb-2">
                  $12K
                </div>
                <div className="text-sm text-muted-foreground">
                  average annual savings per team of 10
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-r from-primary to-primary/80 dark:from-primary dark:to-primary/90">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl lg:text-5xl font-bold text-white mb-6">
            Try Notivue free for 14 days
          </h2>
          <p className="text-xl text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
            Install in under 2 minutes. No credit card required. Cancel anytime
            (though 94% of teams stay after their trial).
          </p>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 max-w-md mx-auto mb-8">
            <h3 className="text-white font-semibold mb-4">
              What happens next:
            </h3>
            <div className="space-y-3 text-primary-foreground/80 text-sm text-left">
              <div className="flex items-center">
                <div className="w-6 h-6 bg-primary-foreground/20 rounded-full flex items-center justify-center text-xs font-bold text-white mr-3">
                  1
                </div>
                <span>Connect your Zoom/Teams/Google Meet (30 seconds)</span>
              </div>
              <div className="flex items-center">
                <div className="w-6 h-6 bg-primary-foreground/20 rounded-full flex items-center justify-center text-xs font-bold text-white mr-3">
                  2
                </div>
                <span>Notivue joins your next meeting automatically</span>
              </div>
              <div className="flex items-center">
                <div className="w-6 h-6 bg-primary-foreground/20 rounded-full flex items-center justify-center text-xs font-bold text-white mr-3">
                  3
                </div>
                <span>
                  Get your first AI summary within 2 minutes of ending
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {!session && (
              <>
                <Button
                  size="lg"
                  variant="secondary"
                  className="text-lg px-8 py-3"
                  asChild
                >
                  <Link href="/register">
                    Start Free 14-Day Trial
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="text-lg px-8 py-3 text-white border-white hover:bg-white hover:text-primary"
                  asChild
                >
                  <Link href="/demo">
                    <Calendar className="mr-2 h-5 w-5" />
                    Book a Live Demo
                  </Link>
                </Button>
              </>
            )}
          </div>

          <div className="mt-8 text-primary-foreground/80 text-sm">
            Free 14-day trial • No setup fees • No long-term contracts • GDPR
            compliant
          </div>
        </div>
      </section>
    </div>
    </>
  );
}
