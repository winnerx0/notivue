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
  Mic,
  FileText,
  CheckCircle,
  MessageSquare,
  Brain,
  Play,
  Square,
} from "lucide-react";
import Header from "@/components/header";

export default function HomePage() {
  const { data: session } = authClient.useSession();

  return (
    <>
      <Header />
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0" />
          <div className="relative container mx-auto px-4 py-20 lg:py-32">
            <div className="max-w-4xl mx-auto text-center">
              <div className="inline-flex items-center rounded-full border bg-white/50 backdrop-blur-sm px-4 py-2 text-sm text-muted-foreground dark:bg-card/50 mb-8">
                <Mic className="mr-2 h-4 w-4" />
                <span>Record meetings and chat with AI about them</span>
              </div>

              <h1 className="text-4xl lg:text-6xl font-bold bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 dark:from-white dark:via-slate-100 dark:to-slate-200 bg-clip-text text-transparent mb-6">
                Record meetings,
                <br />
                <span className="text-primary">chat with AI</span>
              </h1>

              <p className="text-xl lg:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed">
                Use Notivue to record your meetings directly in the app, then
                chat with an AI that understands everything that was discussed.
                Get instant answers about decisions, action items, and key
                topics.
              </p>

              {/* Simple Demo Preview */}
              {/* <div className="bg-card rounded-xl shadow-lg border p-6 mb-12 max-w-2xl mx-auto text-left">
                <div className="flex items-center mb-4">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                  <span className="text-sm font-medium text-muted-foreground">
                    "Weekly Team Sync" - 45 min recording completed
                  </span>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <div className="text-sm text-muted-foreground mb-2">
                      <MessageSquare className="w-4 h-4 inline mr-1" />
                      You: "What were the main decisions made in this meeting?"
                    </div>
                  </div>
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <div className="text-sm text-foreground">
                      <Brain className="w-4 h-4 inline mr-1 text-primary" />
                      <strong>AI:</strong> The main decisions were:
                      <br />• Launch the new feature next Friday
                      <br />• Increase marketing budget by $5,000
                      <br />• Schedule weekly client check-ins
                    </div>
                  </div>
                </div>
              </div> */}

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
                        Start Recording Free
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </Link>
                    </Button>
                    <Button
                      size="lg"
                      variant="outline"
                      className="text-lg px-8 py-3"
                      asChild
                    >
                      <Link href="/login">Sign In</Link>
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Problem Section */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold text-foreground mb-12 text-center">
                Never lose track of what was discussed
              </h2>
              <div className="grid md:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="text-4xl mb-4">📝</div>
                  <h3 className="font-semibold text-lg mb-3 text-foreground">
                    Taking notes distracts from the conversation
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    You can't be fully present in the meeting when you're busy
                    writing down what everyone is saying.
                  </p>
                </div>
                <div className="text-center">
                  <div className="text-4xl mb-4">❓</div>
                  <h3 className="font-semibold text-lg mb-3 text-foreground">
                    "What did we decide again?"
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    Important decisions and action items get forgotten or
                    misremembered after the meeting ends.
                  </p>
                </div>
                <div className="text-center">
                  <div className="text-4xl mb-4">🔍</div>
                  <h3 className="font-semibold text-lg mb-3 text-foreground">
                    Finding specific information is hard
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    You remember discussing something important but can't
                    remember the details or when it was mentioned.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-24 bg-background">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-6">
                How Notivue works
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Record your meetings in the app, then chat with AI to get the
                insights you need.
              </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8 mb-16">
              <Card className="border-0 shadow-sm hover:shadow-lg transition-shadow">
                <CardHeader className="pb-4">
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                    <Mic className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Record In-App</CardTitle>
                  <CardDescription>
                    Start recording your meetings directly in Notivue
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start">
                      <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 flex-shrink-0" />
                      One-click recording start/stop
                    </li>
                    <li className="flex items-start">
                      <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 flex-shrink-0" />
                      High-quality audio capture
                    </li>
                    <li className="flex items-start">
                      <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 flex-shrink-0" />
                      Automatic transcription
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm hover:shadow-lg transition-shadow">
                <CardHeader className="pb-4">
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                    <MessageSquare className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <CardTitle className="text-xl">
                    Chat with Your Meeting
                  </CardTitle>
                  <CardDescription>
                    Ask the AI questions about what was discussed
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start">
                      <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 flex-shrink-0" />
                      "Summarize the key points"
                    </li>
                    <li className="flex items-start">
                      <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 flex-shrink-0" />
                      "What action items were mentioned?"
                    </li>
                    <li className="flex items-start">
                      <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 flex-shrink-0" />
                      "Tell me about the budget discussion"
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm hover:shadow-lg transition-shadow">
                <CardHeader className="pb-4">
                  <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center mb-4">
                    <Brain className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <CardTitle className="text-xl">Get Smart Answers</CardTitle>
                  <CardDescription>
                    AI understands context and provides relevant insights
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start">
                      <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 flex-shrink-0" />
                      Understands meeting context
                    </li>
                    <li className="flex items-start">
                      <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 flex-shrink-0" />
                      Extracts key decisions
                    </li>
                    <li className="flex items-start">
                      <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 flex-shrink-0" />
                      Identifies action items
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Use Cases */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold text-foreground mb-12 text-center">
                Perfect for any meeting
              </h2>
              <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-card p-6 rounded-lg shadow-sm">
                  <h3 className="font-semibold text-lg mb-3 text-foreground">
                    Team Standups
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    Focus on the discussion, then ask the AI for a summary of
                    updates and blockers.
                  </p>
                  <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded">
                    <strong>Example:</strong> "What blockers were mentioned?" or
                    "Who's working on what this week?"
                  </div>
                </div>
                <div className="bg-card p-6 rounded-lg shadow-sm">
                  <h3 className="font-semibold text-lg mb-3 text-foreground">
                    Client Meetings
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    Stay engaged with clients, then get AI summaries of
                    requirements and feedback.
                  </p>
                  <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded">
                    <strong>Example:</strong> "What features did the client
                    request?" or "List their main concerns"
                  </div>
                </div>
                <div className="bg-card p-6 rounded-lg shadow-sm">
                  <h3 className="font-semibold text-lg mb-3 text-foreground">
                    Project Planning
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    Record planning sessions and ask the AI about timelines,
                    responsibilities, and decisions.
                  </p>
                  <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded">
                    <strong>Example:</strong> "What are the project milestones?"
                    or "Who's responsible for each task?"
                  </div>
                </div>
                <div className="bg-card p-6 rounded-lg shadow-sm">
                  <h3 className="font-semibold text-lg mb-3 text-foreground">
                    Brainstorming Sessions
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    Capture all the creative ideas, then have the AI organize
                    and summarize them for you.
                  </p>
                  <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded">
                    <strong>Example:</strong> "List all the ideas we discussed"
                    or "Which solutions were most popular?"
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Simple CTA Section */}
        <section className="py-24 bg-primary">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6">
              Start recording your meetings today
            </h2>
            <p className="text-xl text-white mb-8 max-w-2xl mx-auto">
              Notivue is completely free. Create an account and start recording
              your first meeting in seconds.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              {!session ? (
                <>
                  <Button
                    size="lg"
                    variant="secondary"
                    className="text-lg px-8 py-3"
                    asChild
                  >
                    <Link href="/register">
                      Get Started Free
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="text-lg px-8 py-3 text-foreground border-white hover:bg-white hover:text-primary"
                    asChild
                  >
                    <Link href="/login">Sign In</Link>
                  </Button>
                </>
              ) : (
                <Button
                  size="lg"
                  variant="secondary"
                  className="text-lg px-8 py-3 bg-white text-black"
                  asChild
                >
                  <Link href="/dashboard">
                    Go to Dashboard
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              )}
            </div>

            <div className="mt-8 text-primary-foreground/80 text-sm">
              Always free • No limits • Start recording immediately
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
