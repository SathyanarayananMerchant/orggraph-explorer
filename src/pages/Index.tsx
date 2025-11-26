import { useState } from "react";
import { EntityForm } from "@/components/EntityForm";
import { RelationshipForm } from "@/components/RelationshipForm";
import { GraphVisualization } from "@/components/GraphVisualization";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Network, Sparkles } from "lucide-react";

const Index = () => {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleEntityAdded = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/50 backdrop-blur-xl bg-background/80">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-gradient-hero flex items-center justify-center shadow-glow">
              <Network className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              OrgGraph
            </h1>
          </div>
          <ThemeToggle />
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero opacity-10" />
        <div className="container mx-auto px-4 py-20 relative">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-sm font-medium text-primary mb-4">
              <Sparkles className="h-4 w-4" />
              Enterprise Knowledge Graph Platform
            </div>
            <h2 className="text-5xl md:text-6xl font-bold leading-tight">
              Visualize Your Organization as a
              <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                {" "}Living Graph
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Map departments, teams, projects, and processes into an interactive knowledge graph. 
              Track relationships, monitor OKRs, and understand your organization like never before.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="container mx-auto px-4 py-12 space-y-12">
        {/* Forms Section */}
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-6">
          <EntityForm onEntityAdded={handleEntityAdded} />
          <RelationshipForm onRelationshipAdded={handleEntityAdded} />
        </div>

        {/* Graph Visualization */}
        <div className="max-w-7xl mx-auto">
          <GraphVisualization refreshTrigger={refreshTrigger} />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 mt-20">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Built with Lovable Cloud • Real-time graph database • Enterprise-ready</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
