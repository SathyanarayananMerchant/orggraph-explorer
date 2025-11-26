import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { GitBranch } from "lucide-react";

interface RelationshipFormProps {
  onRelationshipAdded: () => void;
}

interface Node {
  id: string;
  name: string;
  type: string;
}

export function RelationshipForm({ onRelationshipAdded }: RelationshipFormProps) {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [sourceId, setSourceId] = useState("");
  const [targetId, setTargetId] = useState("");
  const [relationshipType, setRelationshipType] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadNodes();
  }, []);

  const loadNodes = async () => {
    try {
      const { data, error } = await supabase
        .from("nodes")
        .select("id, name, type")
        .eq("status", "approved")
        .order("name");

      if (error) throw error;
      setNodes(data || []);
    } catch (error) {
      console.error("Error loading nodes:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!sourceId || !targetId || !relationshipType.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (sourceId === targetId) {
      toast.error("Source and target must be different nodes");
      return;
    }

    setLoading(true);
    
    try {
      const { error } = await supabase.from("relationships").insert([{
        source_id: sourceId,
        target_id: targetId,
        relationship_type: relationshipType.trim(),
        status: "approved",
      }]);

      if (error) throw error;

      toast.success("Relationship added successfully!");
      setSourceId("");
      setTargetId("");
      setRelationshipType("");
      onRelationshipAdded();
    } catch (error) {
      console.error("Error adding relationship:", error);
      toast.error("Failed to add relationship");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="shadow-card border-border/50 backdrop-blur-sm bg-card/95">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GitBranch className="h-5 w-5 text-primary" />
          Add Relationship
        </CardTitle>
        <CardDescription>
          Connect two nodes with a relationship
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="source-node">Source Node *</Label>
            <Select value={sourceId} onValueChange={setSourceId}>
              <SelectTrigger id="source-node" className="border-border">
                <SelectValue placeholder="Select source node" />
              </SelectTrigger>
              <SelectContent>
                {nodes.map((node) => (
                  <SelectItem key={node.id} value={node.id}>
                    {node.name} ({node.type})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="relationship-type">Relationship Type *</Label>
            <Input
              id="relationship-type"
              value={relationshipType}
              onChange={(e) => setRelationshipType(e.target.value)}
              placeholder="e.g., reports_to, part_of, manages"
              className="border-border"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="target-node">Target Node *</Label>
            <Select value={targetId} onValueChange={setTargetId}>
              <SelectTrigger id="target-node" className="border-border">
                <SelectValue placeholder="Select target node" />
              </SelectTrigger>
              <SelectContent>
                {nodes.map((node) => (
                  <SelectItem key={node.id} value={node.id}>
                    {node.name} ({node.type})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button 
            type="submit" 
            className="w-full bg-primary hover:bg-primary/90 transition-all"
            disabled={loading}
          >
            {loading ? "Adding..." : "Add Relationship"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
