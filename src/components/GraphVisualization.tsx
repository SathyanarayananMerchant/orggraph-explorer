import { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Network, Loader2 } from "lucide-react";

interface Node {
  id: string;
  name: string;
  type: string;
  description?: string;
}

interface Link {
  source: string | { id: string };
  target: string | { id: string };
  relationship_type: string;
}

interface RelationshipData {
  id: string;
  source_id: string;
  target_id: string;
  relationship_type: string;
  status: string;
  created_at: string;
}

interface GraphData {
  nodes: Node[];
  links: Link[];
}

export function GraphVisualization({ refreshTrigger }: { refreshTrigger: number }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [loading, setLoading] = useState(true);
  const [graphData, setGraphData] = useState<GraphData>({ nodes: [], links: [] });

  useEffect(() => {
    loadGraphData();
  }, [refreshTrigger]);

  const loadGraphData = async () => {
    try {
      setLoading(true);
      
      const { data: nodes, error: nodesError } = await supabase
        .from("nodes")
        .select("*")
        .eq("status", "approved");

      if (nodesError) throw nodesError;

      const { data: relationships, error: relsError } = await supabase
        .from("relationships")
        .select("*")
        .eq("status", "approved");

      if (relsError) throw relsError;

      // Transform relationships to links format
      const links: Link[] = (relationships || []).map((rel: RelationshipData) => ({
        source: rel.source_id,
        target: rel.target_id,
        relationship_type: rel.relationship_type,
      }));

      setGraphData({
        nodes: nodes || [],
        links: links,
      });
    } catch (error) {
      console.error("Error loading graph data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!svgRef.current || graphData.nodes.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;

    const g = svg.append("g");

    // Add zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 3])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });

    svg.call(zoom);

    // Define color mapping
    const colorMap: Record<string, string> = {
      organization: "hsl(var(--node-organization))",
      department: "hsl(var(--node-department))",
      team: "hsl(var(--node-team))",
      person: "hsl(var(--node-person))",
      project: "hsl(var(--node-project))",
      process: "hsl(var(--node-process))",
      objective: "hsl(var(--node-objective))",
    };

    // Create simulation
    const simulation = d3.forceSimulation(graphData.nodes as any)
      .force("link", d3.forceLink<any, any>(graphData.links)
        .id((d: any) => d.id)
        .distance(120))
      .force("charge", d3.forceManyBody().strength(-500))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(40));

    // Create links
    const link = g.append("g")
      .selectAll("line")
      .data(graphData.links)
      .join("line")
      .attr("stroke", "hsl(var(--border))")
      .attr("stroke-opacity", 0.6)
      .attr("stroke-width", 2)
      .attr("marker-end", "url(#arrowhead)");

    // Add arrowhead marker
    svg.append("defs").append("marker")
      .attr("id", "arrowhead")
      .attr("viewBox", "-0 -5 10 10")
      .attr("refX", 35)
      .attr("refY", 0)
      .attr("orient", "auto")
      .attr("markerWidth", 8)
      .attr("markerHeight", 8)
      .append("svg:path")
      .attr("d", "M 0,-5 L 10 ,0 L 0,5")
      .attr("fill", "hsl(var(--border))")
      .style("stroke", "none");

    // Add relationship labels
    const linkLabels = g.append("g")
      .selectAll("text")
      .data(graphData.links)
      .join("text")
      .attr("text-anchor", "middle")
      .attr("dy", -5)
      .attr("font-size", "10px")
      .attr("fill", "hsl(var(--muted-foreground))")
      .attr("font-weight", "500")
      .text((d: any) => d.relationship_type);

    // Create nodes
    const node = g.append("g")
      .selectAll("g")
      .data(graphData.nodes)
      .join("g")
      .call(d3.drag<any, any>()
        .on("start", (event: any, d: any) => {
          if (!event.active) simulation.alphaTarget(0.3).restart();
          d.fx = d.x;
          d.fy = d.y;
        })
        .on("drag", (event: any, d: any) => {
          d.fx = event.x;
          d.fy = event.y;
        })
        .on("end", (event: any, d: any) => {
          if (!event.active) simulation.alphaTarget(0);
          d.fx = null;
          d.fy = null;
        }));

    // Add circles to nodes
    node.append("circle")
      .attr("r", 30)
      .attr("fill", (d: any) => colorMap[d.type] || "hsl(var(--node-default))")
      .attr("stroke", "hsl(var(--background))")
      .attr("stroke-width", 3)
      .style("filter", "drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2))");

    // Add labels to nodes
    node.append("text")
      .text((d: any) => d.name.length > 12 ? d.name.substring(0, 12) + "..." : d.name)
      .attr("text-anchor", "middle")
      .attr("dy", 45)
      .attr("fill", "hsl(var(--foreground))")
      .attr("font-size", "12px")
      .attr("font-weight", "500");

    // Add tooltips
    node.append("title")
      .text((d: any) => `${d.name}\nType: ${d.type}${d.description ? '\n' + d.description : ''}`);

    // Update positions on each tick
    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      linkLabels
        .attr("x", (d: any) => (d.source.x + d.target.x) / 2)
        .attr("y", (d: any) => (d.source.y + d.target.y) / 2);

      node.attr("transform", (d: any) => `translate(${d.x},${d.y})`);
    });

    return () => {
      simulation.stop();
    };
  }, [graphData]);

  return (
    <Card className="shadow-card border-border/50 backdrop-blur-sm bg-card/95">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Network className="h-5 w-5 text-primary" />
          Knowledge Graph
        </CardTitle>
        <CardDescription>
          Interactive visualization of your organizational structure
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center h-[600px]">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : graphData.nodes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[600px] text-muted-foreground">
            <Network className="h-16 w-16 mb-4 opacity-50" />
            <p>No entities yet. Add your first entity to see the graph!</p>
          </div>
        ) : (
          <svg
            ref={svgRef}
            className="w-full h-[600px] rounded-lg bg-muted/20"
          />
        )}
      </CardContent>
    </Card>
  );
}
