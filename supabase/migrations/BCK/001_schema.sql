-- QueueOn MVP Schema

-- Enums
CREATE TYPE district_enum AS ENUM ('miraflores', 'san_isidro', 'santiago_de_surco');
CREATE TYPE user_role AS ENUM ('requester', 'provider');
CREATE TYPE request_category AS ENUM ('documents', 'event', 'other');
CREATE TYPE request_status AS ENUM ('open', 'accepted', 'in_progress', 'awaiting_confirmation', 'completed', 'cancelled');

-- Profiles
CREATE TABLE profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  role user_role NOT NULL DEFAULT 'requester',
  district district_enum,
  phone text,
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Queue Requests
CREATE TABLE queue_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  provider_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  district district_enum NOT NULL,
  category request_category NOT NULL DEFAULT 'other',
  title text NOT NULL,
  description text,
  scheduled_start timestamptz,
  scheduled_end timestamptz,
  offered_compensation numeric(10,2) NOT NULL DEFAULT 0,
  status request_status NOT NULL DEFAULT 'open',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Ratings
CREATE TABLE ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL UNIQUE REFERENCES queue_requests(id) ON DELETE CASCADE,
  requester_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  provider_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  stars integer NOT NULL CHECK (stars >= 1 AND stars <= 5),
  comment text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_queue_requests_status ON queue_requests(status);
CREATE INDEX idx_queue_requests_requester ON queue_requests(requester_id);
CREATE INDEX idx_queue_requests_provider ON queue_requests(provider_id);
CREATE INDEX idx_ratings_provider ON ratings(provider_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER queue_requests_updated_at
  BEFORE UPDATE ON queue_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE queue_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can read own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Providers can read other profiles" ON profiles
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'provider')
  );

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Queue requests policies
CREATE POLICY "Requesters can insert own requests" ON queue_requests
  FOR INSERT WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Requesters can read own requests" ON queue_requests
  FOR SELECT USING (auth.uid() = requester_id);

CREATE POLICY "Requesters can update own requests" ON queue_requests
  FOR UPDATE USING (auth.uid() = requester_id);

CREATE POLICY "Requesters can delete own open requests" ON queue_requests
  FOR DELETE USING (auth.uid() = requester_id AND status = 'open');

CREATE POLICY "Providers can read open requests" ON queue_requests
  FOR SELECT USING (status = 'open' AND EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'provider'
  ));

CREATE POLICY "Assigned provider can read their requests" ON queue_requests
  FOR SELECT USING (auth.uid() = provider_id);

CREATE POLICY "Assigned provider can update status" ON queue_requests
  FOR UPDATE USING (auth.uid() = provider_id);

-- Ratings policies
CREATE POLICY "Requester can create rating for completed request" ON ratings
  FOR INSERT WITH CHECK (
    auth.uid() = requester_id AND
    EXISTS (
      SELECT 1 FROM queue_requests
      WHERE id = request_id AND requester_id = auth.uid() AND status = 'completed'
    )
  );

CREATE POLICY "Provider can read own ratings" ON ratings
  FOR SELECT USING (auth.uid() = provider_id);

CREATE POLICY "Anyone can read ratings" ON ratings
  FOR SELECT USING (true);
