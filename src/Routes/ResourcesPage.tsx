import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ExternalLink, AlertTriangle } from 'lucide-react';
import { ResourceRecommendationService, RecommendationResult } from '@/services/features/resourceRecommendationService';
import { ResourceLink } from '@/data/resources';

const ResourcesPage = () => {
  const [recommendations, setRecommendations] = useState<RecommendationResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate fetching user profile context
    // In a real app, this would come from your auth/user context
    const fetchRecs = async () => {
      try {
        const res = await ResourceRecommendationService.getRecommendations(
          "Backend Developer", // Example Role
          "Intermediate",      // Example Level
          ["System Design", "API Security"] // Example Weaknesses
        );
        setRecommendations(res);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    fetchRecs();
  }, []);

  const ResourceCard = ({ resource }: { resource: ResourceLink }) => (
    <Card className="h-full flex flex-col hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg">{resource.title}</CardTitle>
          <Badge variant={resource.difficulty === 'Beginner' ? 'secondary' : 'outline'}>
            {resource.difficulty}
          </Badge>
        </div>
        <CardDescription>{resource.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          {resource.tags.map(tag => (
            <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
          ))}
        </div>
        
        <div className="mt-auto space-y-4">
          <div className="bg-muted/50 p-3 rounded-md text-sm italic border-l-2 border-primary">
            <span className="font-semibold not-italic block mb-1 text-xs uppercase text-muted-foreground">Why this matters:</span>
            "{resource.relevance}"
          </div>
          
          <Button asChild className="w-full" variant="outline">
            <a href={resource.url} target="_blank" rel="noopener noreferrer">
              Visit Resource <ExternalLink className="ml-2 h-4 w-4" />
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) return <div className="p-8 text-center">Loading curated resources...</div>;

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">Free Learning Resources Hub</h1>
        <p className="text-muted-foreground">Curated paths to high-paying roles. No hype, just data.</p>
      </div>

      {/* REALITY CHECK SECTION */}
      <Alert variant="destructive" className="bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-900/50">
        <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
        <AlertTitle className="text-red-700 dark:text-red-400 font-bold text-lg mb-2">
          The Hard Truth About 12 LPA+ Jobs
        </AlertTitle>
        <AlertDescription className="text-red-800 dark:text-red-300 space-y-3">
          <p>
            <strong>1. Service vs. Product:</strong> Service companies (TCS, Infy) have a salary ceiling. 
            12 LPA+ roles exist primarily in Product companies and funded startups that pay for 
            <strong> scarcity</strong>, not effort.
          </p>
          <p>
            <strong>2. DSA is a Filter:</strong> It doesn't make you a good engineer, but it decides if you get an interview. 
            Without it, you are invisible to top-tier recruiters.
          </p>
          <p>
            <strong>3. Projects Must Hurt:</strong> A "To-Do List" app is not a project. 
            High-paying roles require projects that solve real constraints, handle failure, and show engineering depth.
          </p>
          
          {recommendations?.realityMessage && (
            <div className="mt-4 p-4 bg-white dark:bg-black/20 rounded border border-red-100 dark:border-red-900/30">
              <span className="font-bold text-red-700 dark:text-red-400 block mb-1">AI Reality Check for You:</span>
              "{recommendations.realityMessage}"
            </div>
          )}
        </AlertDescription>
      </Alert>

      {/* TABS */}
      <Tabs defaultValue="roadmaps" className="w-full">
        <TabsList className="grid w-full grid-cols-3 lg:w-[400px]">
          <TabsTrigger value="roadmaps">Roadmaps</TabsTrigger>
          <TabsTrigger value="practice">Practice</TabsTrigger>
          <TabsTrigger value="competitions">Competitions</TabsTrigger>
        </TabsList>

        <TabsContent value="roadmaps" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendations?.recommendedRoadmaps.map(r => (
              <ResourceCard key={r.id} resource={r} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="practice" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendations?.recommendedPractice.map(r => (
              <ResourceCard key={r.id} resource={r} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="competitions" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendations?.recommendedCompetitions.map(r => (
              <ResourceCard key={r.id} resource={r} />
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Disclaimer Footer */}
      <div className="text-center text-xs text-muted-foreground mt-12 pt-8 border-t">
        <p>
          This platform curates publicly available resources for guidance only. 
          Outcomes depend on individual effort, market conditions, and role availability.
          We are not affiliated with roadmap.sh or other linked platforms.
        </p>
      </div>

    </div>
  );
};

export default ResourcesPage;
