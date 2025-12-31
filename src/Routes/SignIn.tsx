import { SignIn } from "@clerk/clerk-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Info } from "lucide-react";

const SignInPage = () => {
  return (
    <div className="flex flex-col md:flex-row gap-8 items-start justify-center w-full max-w-5xl mx-auto p-4">
      <div className="w-full md:w-1/2">
        <SignIn path="/signin" />
      </div>
      
      <div className="w-full md:w-1/2 space-y-6">
        <Card className="bg-blue-50/50 border-blue-100 dark:bg-blue-950/10 dark:border-blue-900">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
              <Info className="w-5 h-5" />
              Testing Credentials
            </CardTitle>
            <CardDescription>
              For testing purposes, please create accounts with these credentials or use your own.
              Once logged in, visit the <strong>Profile</strong> page to seed mock data.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h4 className="font-semibold text-sm">Full Stack Developer</h4>
              <div className="p-2 bg-background rounded border text-xs font-mono">
                Email: fullstack@demo.com<br/>
                Pass: Demo123!
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-sm">ML Engineer</h4>
              <div className="p-2 bg-background rounded border text-xs font-mono">
                Email: ml@demo.com<br/>
                Pass: Demo123!
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-sm">AI Engineer</h4>
              <div className="p-2 bg-background rounded border text-xs font-mono">
                Email: ai@demo.com<br/>
                Pass: Demo123!
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-sm">Data Analyst</h4>
              <div className="p-2 bg-background rounded border text-xs font-mono">
                Email: data@demo.com<br/>
                Pass: Demo123!
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SignInPage;