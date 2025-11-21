-- Create enum for entity types
CREATE TYPE entity_type AS ENUM (
  'organization',
  'department', 
  'team',
  'role',
  'person',
  'strategy',
  'mission',
  'vision',
  'values',
  'objective',
  'key_result',
  'project',
  'process',
  'task'
);

-- Create enum for approval status
CREATE TYPE approval_status AS ENUM ('pending', 'approved', 'rejected');

-- Create nodes table
CREATE TABLE public.nodes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type entity_type NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  status approval_status DEFAULT 'approved',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create relationships table
CREATE TABLE public.relationships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID REFERENCES public.nodes(id) ON DELETE CASCADE NOT NULL,
  target_id UUID REFERENCES public.nodes(id) ON DELETE CASCADE NOT NULL,
  relationship_type TEXT NOT NULL,
  status approval_status DEFAULT 'approved',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.relationships ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (since this is a landing page demo)
CREATE POLICY "Allow public read access to nodes"
  ON public.nodes FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert to nodes"
  ON public.nodes FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to nodes"
  ON public.nodes FOR UPDATE
  USING (true);

CREATE POLICY "Allow public delete to nodes"
  ON public.nodes FOR DELETE
  USING (true);

CREATE POLICY "Allow public read access to relationships"
  ON public.relationships FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert to relationships"
  ON public.relationships FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to relationships"
  ON public.relationships FOR UPDATE
  USING (true);

CREATE POLICY "Allow public delete to relationships"
  ON public.relationships FOR DELETE
  USING (true);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.nodes
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Create indexes for better performance
CREATE INDEX idx_nodes_type ON public.nodes(type);
CREATE INDEX idx_nodes_status ON public.nodes(status);
CREATE INDEX idx_relationships_source ON public.relationships(source_id);
CREATE INDEX idx_relationships_target ON public.relationships(target_id);