-- 1. Política para que el Admin pueda VER todas las solicitudes
CREATE POLICY "Admins can view all requests" 
ON queue_requests 
FOR SELECT 
TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  )
);

-- 2. Política para que el Admin pueda MODIFICAR cualquier solicitud (Override)
CREATE POLICY "Admins can update all requests" 
ON queue_requests 
FOR UPDATE 
TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  )
);