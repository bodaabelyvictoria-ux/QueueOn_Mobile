'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { updateProviderStatus as updateUserStatus } from '@/app/actions/admin';
import type { Profile, VerificationStatus } from '@/lib/types';

type ProfileWithDistrict = Profile & { district?: { name: string } | null };

export function RequesterTable({ requesters }: { requesters: ProfileWithDistrict[] }) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function handleStatusChange(id: string, status: VerificationStatus) {
    setLoadingId(id);
    await updateUserStatus(id, status);
    setLoadingId(null);
  }

  if (requesters.length === 0) {
    return <p className="text-slate-500 p-4 text-center">No hay usuarios registrados.</p>;
  }

  const statusPriority: Record<string, number> = {
    pending: 1,
    validated: 2,
    blocked: 3,
  };

  const sortedRequesters = [...requesters].sort((a, b) => {
    const priorityA = statusPriority[a.verification_status] || 99;
    const priorityB = statusPriority[b.verification_status] || 99;
    return priorityA - priorityB;
  });

  return (
    <div className="grid gap-4">
      {sortedRequesters.map((requester) => (
        <Card key={requester.id} className={requester.verification_status === 'pending' ? 'border-amber-300 bg-amber-50' : requester.verification_status === 'blocked' ? 'border-red-300 bg-red-50' : ''}>
          <CardContent className="p-4 md:p-6 flex flex-col md:flex-row items-center md:items-center gap-5">
            <div className="flex-1 w-full space-y-1 text-center md:text-left">
              <h3 className="font-bold text-lg">{requester.full_name}</h3>
              <p className="text-sm text-slate-600">📱 {requester.phone || 'Sin teléfono'}</p>
              <p className="text-sm text-slate-600">📍 {requester.district?.name || 'Distrito no especificado'}</p>
              <p className="text-sm text-slate-600">🪪 {requester.dni || 'Sin DNI'}</p>
              <div className="mt-2 flex justify-center md:justify-start">
                <span className={`px-2 py-1 text-xs font-semibold rounded-full uppercase
                  ${requester.verification_status === 'validated' ? 'bg-green-100 text-green-800' : ''}
                  ${requester.verification_status === 'pending' ? 'bg-amber-100 text-amber-800' : ''}
                  ${requester.verification_status === 'blocked' ? 'bg-red-100 text-red-800' : ''}
                `}>
                  {requester.verification_status}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2 w-full md:min-w-[140px] md:w-auto mt-2 md:mt-0">
              {requester.verification_status !== 'validated' && (
                <Button
                  size="sm"
                  className='text-white'
                  variant="secondary"
                  disabled={loadingId === requester.id}
                  onClick={() => handleStatusChange(requester.id, 'validated')}
                  isLoading={loadingId === requester.id}
                >
                  {loadingId === requester.id ? '' : "Validar"}
                </Button>
              )}

              {requester.verification_status !== 'blocked' && (
                <Button
                  size="sm"
                  variant="destructive"
                  className="hover:bg-red-700 w-full"
                  disabled={loadingId === requester.id}
                  onClick={() => handleStatusChange(requester.id, 'blocked')}
                  isLoading={loadingId === requester.id}
                >
                  {loadingId === requester.id ? '' : 'Bloquear'}
                </Button>
              )}

              {requester.verification_status !== 'pending' && (
                <Button
                  size="sm"
                  className="bg-amber-300 hover:bg-amber-400 w-full"
                  disabled={loadingId === requester.id}
                  onClick={() => handleStatusChange(requester.id, 'pending')}
                  isLoading={loadingId === requester.id}
                >
                  {loadingId === requester.id ? '' : 'Pasar a Pendiente'}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
