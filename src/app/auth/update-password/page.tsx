'use client';

import { useState, useTransition } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { updatePassword } from '@/app/actions/auth';

export default function UpdatePasswordPage() {
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  async function handleUpdate(formData: FormData) {
    setError('');

    startTransition(async () => {
      const result = await updatePassword(formData);
      if (result?.error) {
        setError(result.error);
      }
    });
  }

  return (
    <div className="flex justify-center pt-12 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Actualizar Contraseña</CardTitle>
          <CardDescription>Ingresa tu nueva contraseña</CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-md font-medium mb-4">
              ⚠️ {error}
            </div>
          )}
          <form action={handleUpdate} className="space-y-4">
            <div>
              <Label htmlFor="new-password">Nueva Contraseña</Label>
              <Input id="new-password" name="password" type="password" minLength={6} required disabled={isPending} />
            </div>
            <Button type="submit" className="w-full" isLoading={isPending}>
              {!isPending && 'Actualizar Contraseña'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
