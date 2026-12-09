'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { createRating } from '@/app/actions/ratings';

export function RatingForm({ requestId, providerId }: { requestId: string; providerId: string }) {
  const [stars, setStars] = useState(5);
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    formData.set('request_id', requestId);
    formData.set('provider_id', providerId);
    formData.set('stars', String(stars));

    startTransition(async () => {
      const result = await createRating(formData);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <fieldset disabled={isPending} className="space-y-4">
        <div>
          <Label>Calificación</Label>
          <div className="flex gap-1 mt-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setStars(n)}
                className={`text-2xl ${n <= stars ? 'txt-brand-gradient' : 'text-gray-300'}`}
              >
                ★
              </button>
            ))}
          </div>
        </div>
        <div>
          <Label htmlFor="comment">Comentario (opcional)</Label>
          <Textarea id="comment" name="comment" />
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <Button type="submit" className='w-full' isLoading={isPending}>
          {!isPending && 'Enviar Calificación'}
        </Button>
      </fieldset>
    </form>
  );
}
