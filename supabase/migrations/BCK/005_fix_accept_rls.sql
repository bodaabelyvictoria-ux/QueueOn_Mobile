-- Allow providers to accept open requests (set provider_id + status)
CREATE POLICY "Providers can accept open requests" ON queue_requests
  FOR UPDATE USING (
    status = 'open'
    AND EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'provider')
  )
  WITH CHECK (
    status = 'accepted'
    AND provider_id = auth.uid()
  );
