ALTER TABLE queue_requests ADD COLUMN evidence_start_url TEXT;
INSERT INTO storage.buckets (id, name, public) VALUES ('service_evidences', 'service_evidences', false) ON CONFLICT DO NOTHING;