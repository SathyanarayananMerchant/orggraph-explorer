import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { Network } from "lucide-react";

interface EntityFormProps {
  onEntityAdded: () => void;
}

const entityTypes = [
  { value: "organization", label: "Organization" },
  { value: "department", label: "Department" },
  { value: "team", label: "Team" },
  { value: "role", label: "Role" },
  { value: "person", label: "Person" },
  { value: "strategy", label: "Strategy" },
  { value: "mission", label: "Mission" },
  { value: "vision", label: "Vision" },
  { value: "values", label: "Values" },
  { value: "objective", label: "Objective" },
  { value: "key_result", label: "Key Result" },
  { value: "project", label: "Project" },
  { value: "process", label: "Process" },
  { value: "task", label: "Task" },
];

export function EntityForm({ onEntityAdded }: EntityFormProps) {
  const [type, setType] = useState<string>("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!type || !name.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);
    
    try {
      const { error } = await supabase.from("nodes").insert([{
        type: type as any,
        name: name.trim(),
        description: description.trim() || null,
        status: "approved",
      }]);

      if (error) throw error;

      toast.success("Entity added successfully!");
      setName("");
      setDescription("");
      onEntityAdded();
    } catch (error) {
      console.error("Error adding entity:", error);
      toast.error("Failed to add entity");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="shadow-card border-border/50 backdrop-blur-sm bg-card/95">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Network className="h-5 w-5 text-primary" />
          Add New Entity
        </CardTitle>
        <CardDescription>
          Create a new node in your organizational knowledge graph
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="entity-type">Entity Type *</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger id="entity-type" className="border-border">
                <SelectValue placeholder="Select entity type" />
              </SelectTrigger>
              <SelectContent>
                {entityTypes.map((entityType) => (
                  <SelectItem key={entityType.value} value={entityType.value}>
                    {entityType.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="entity-name">Name *</Label>
            <Input
              id="entity-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter entity name"
              className="border-border"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="entity-description">Description</Label>
            <Textarea
              id="entity-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
              className="border-border min-h-[100px]"
              rows={4}
            />
          </div>

          <Button 
            type="submit" 
            className="w-full bg-primary hover:bg-primary/90 transition-all"
            disabled={loading}
          >
            {loading ? "Adding..." : "Add Entity"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
