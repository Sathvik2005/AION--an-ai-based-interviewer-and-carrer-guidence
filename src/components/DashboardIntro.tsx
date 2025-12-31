import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BookOpen } from "lucide-react";

export const DashboardIntro = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <BookOpen className="w-4 h-4" />
          Project Introduction
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Building Interviewer: A Developer's Journey</DialogTitle>
          <DialogDescription>
            The story behind the architecture and design decisions of this project.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="flex-1 pr-4">
          <div className="space-y-6 text-sm text-muted-foreground leading-relaxed">
            <div className="p-4 bg-muted/50 rounded-lg border border-border">
              <p className="font-medium text-foreground">
                Introduction
              </p>
              <p className="mt-2">
                This document chronicles my journey building a mock technical interview application called Interviewer — a project that evolved alongside my skills as I deepened my understanding of backend engineering, Go, database modeling, and clean architecture. What began as a simple idea to simulate interview questions became a hands-on exercise in designing a real-world backend system with structured services, secure authentication, and persistent conversation state.
              </p>
            </div>

            <section className="space-y-3">
              <h3 className="text-lg font-semibold text-foreground">1. Initial Motivation & Concept</h3>
              <p>
                The idea for this project came out of the AI boom and my own need to prepare for interviews. I wanted to create something that simulated real interviews — not just static questions, but something that allowed dynamic, evolving interactions. I aimed to:
              </p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>Provide junior developers with realistic interview practice.</li>
                <li>Build a backend-driven system that could store interviews and responses.</li>
                <li>Structure interactions as conversations, where follow-up questions could build on previous answers.</li>
                <li>Learn how to build a Go-based backend using best practices, like service layering and repository abstraction.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h3 className="text-lg font-semibold text-foreground">2. Architecture & Technology Choices</h3>
              <h4 className="font-medium text-foreground">Why Go?</h4>
              <p>
                I started building this app in Python but quickly moved to Go. I was drawn to Go’s clarity, compile-time safety, and the ease of refactoring. It’s well-suited to backend development and forced me to think more clearly about architecture, concurrency, and scalability.
              </p>
              
              <h4 className="font-medium text-foreground mt-4">Core Components</h4>
              <p>The backend is built around a service-repository-model structure. I broke the app into clear components:</p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li><strong>User Service:</strong> Handles registration, login, and JWT token generation.</li>
                <li><strong>Interview Service:</strong> Manages the creation and metadata of an interview session.</li>
                <li><strong>Conversation Service:</strong> Tracks messages within each interview, organized into topics, questions, and messages.</li>
                <li><strong>Token Service:</strong> Handles access and refresh tokens.</li>
                <li><strong>PostgreSQL:</strong> Used to persist users, tokens, and interviews.</li>
              </ul>
              <p className="mt-2 italic">I passed off the weight of building the front-end to Cursor AI.</p>
            </section>

            <section className="space-y-3">
              <h3 className="text-lg font-semibold text-foreground">3. Technical Challenges & Solutions</h3>
              
              <h4 className="font-medium text-foreground">Authentication & JWT Handling</h4>
              <p>
                I implemented JWT-based authentication with separate access and refresh tokens. Users authenticate via /api/auth/login, and protected routes extract and validate the JWT via middleware.
              </p>

              <h4 className="font-medium text-foreground mt-4">Database Design for Conversations</h4>
              <p>
                I spent significant time designing a normalized schema to store evolving interview conversations in a structured and maintainable way. The schema includes: users, interviews, conversations, topics, questions, and messages.
              </p>
              <p>
                Rather than relying on complex joins to pull entire conversation trees in a single query, I opted for a more modular approach. This separation of concerns improves traceability, simplifies debugging, and allows for more flexible query patterns as the data evolves.
              </p>

              <h4 className="font-medium text-foreground mt-4">Handling State in Conversations</h4>
              <p>
                One of the hardest parts was figuring out how to handle topic and subtopic detection in a conversation. I initially tried offloading this logic to ChatGPT... But that approach turned out to be too unreliable.
              </p>
              <p>
                So I rewrote the backend logic to detect topic and question changes myself based on the diff between current-topic/subtopic and the one being returned by ChatGPT.
              </p>
            </section>

            <section className="space-y-3">
              <h3 className="text-lg font-semibold text-foreground">4. Key Milestones and Refactors</h3>
              <ul className="list-disc list-inside space-y-2 ml-2">
                <li><strong>Choosing Go:</strong> I prefer Go’s simplicity, built-in concurrency, and its strong support for clean architecture.</li>
                <li><strong>Middleware for Context:</strong> I wrote custom middleware that extracts the JWT from the request and sets the user ID into the Go context.</li>
                <li><strong>Interface Extraction:</strong> I extracted an AIClient interface to decouple services logic from the actual API implementation. This allowed me to inject mock implementations during testing.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h3 className="text-lg font-semibold text-foreground">5. What I Learned</h3>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>How to structure a Go backend cleanly using service, model, and repository layers.</li>
                <li>How to issue and validate JWTs securely.</li>
                <li>How to model nested relational data in PostgreSQL.</li>
                <li>How to write and run integration tests against core repository logic.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h3 className="text-lg font-semibold text-foreground">6. Why This Project Matters</h3>
              <p>
                This isn’t just a tutorial app. It’s a custom backend system I designed and built from scratch, driven by a real use case I cared about. It helped me learn Go deeply, get hands-on with real-world architecture patterns, and improve at writing secure, testable, production-quality code.
              </p>
            </section>

            <div className="pt-4 border-t border-border">
              <p className="text-xs text-muted-foreground">
                Original Project by Michael Boegner. <a href="https://github.com/MichaelBoegner/interviewer-ui" target="_blank" rel="noreferrer" className="underline hover:text-primary">View on GitHub</a>
              </p>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};
