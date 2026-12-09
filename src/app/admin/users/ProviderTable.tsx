'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { updateProviderStatus, getProviderDocumentSignedUrl } from '@/app/actions/admin';
import type { Profile } from '@/lib/types';
import { VerificationStatus } from '@/lib/types';
import { formatLimaDate } from '@/lib/utils/date';

type ProfileWithDistrict = Profile & { district?: { name: string } | null };

export function ProviderTable({ providers, searchParams }: { providers: ProfileWithDistrict[], searchParams?: { status?: string, district_id?: string } }) {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [loadedUrls, setLoadedUrls] = useState<Record<string, string>>({});
  const [loadingUrls, setLoadingUrls] = useState<Record<string, boolean>>({});

  async function handleViewImage(providerId: string, path: string, type: 'dni' | 'selfie') {
    const key = `${providerId}_${type}`;
    setLoadingUrls(prev => ({ ...prev, [key]: true }));
    const res = await getProviderDocumentSignedUrl(path);
    setLoadingUrls(prev => ({ ...prev, [key]: false }));

    if (res.error) {
      alert('Error al obtener imagen: ' + res.error);
      return;
    }

    const url = res.signedUrl;
    if (url) {
      setLoadedUrls(prev => ({ ...prev, [key]: url }));
    }
  }

  async function handleStatusChange(id: string, status: VerificationStatus) {
    setLoadingId(id);
    const { error, success } = await updateProviderStatus(id, status);
    console.log(error, success);
    setLoadingId(null);
  }

  if (providers.length === 0) {
    return <p className="text-slate-500 p-4 text-center">No hay proveedores registrados.</p>;
  }
  const statusPriority: Record<string, number> = {
    pending: 1,
    validated: 2,
    blocked: 3,
  };

  // Ordenamos usando el diccionario
  const sortedProviders = [...providers].sort((a, b) => {
    const priorityA = statusPriority[a.verification_status] || 99;
    const priorityB = statusPriority[b.verification_status] || 99;
    return priorityA - priorityB;
  });

  return (
    <div className="grid gap-4">
      {sortedProviders.map((provider) => (
        <Card key={provider.id} className={provider.verification_status === 'pending' ? 'border-amber-300 bg-amber-50' : provider.verification_status === 'blocked' ? 'border-red-300 bg-red-50' : ''}>
          <CardContent className="p-4 md:p-6 flex flex-col md:flex-row items-center md:items-center gap-5">

            {/* 1. Información del Colero */}
            <div className="flex-1 w-full space-y-1 text-center md:text-left">
              <h3 className="font-bold text-lg">{provider.full_name}</h3>
              <p className="text-sm text-slate-600">📱 {provider.phone || 'Sin teléfono'}</p>
              <p className="text-sm text-slate-600">📍 {provider.district?.name || 'Distrito no especificado'}</p>
              <p className="text-sm text-slate-600">🪪 {provider.dni || 'Sin DNI'}</p>
              <p className="text-sm text-slate-600">📅 Registro: {formatLimaDate(provider.created_at)}</p>
              <div className="mt-2 flex justify-center md:justify-start">
                <span className={`px-2 py-1 text-xs font-semibold rounded-full uppercase
                  ${provider.verification_status === 'validated' ? 'bg-green-100 text-green-800' : ''}
                  ${provider.verification_status === 'pending' ? 'bg-amber-100 text-amber-800' : ''}
                  ${provider.verification_status === 'blocked' ? 'bg-red-100 text-red-800' : ''}
                `}>
                  {provider.verification_status}
                </span>
              </div>
            </div>

            {/* 2. Visor de Documentos Seguros */}
            <div className="flex flex-row justify-center items-center gap-4 w-full md:w-auto py-2">
              {provider.dni_url ? (
                loadedUrls[`${provider.id}_dni`] ? (
                  <a href={loadedUrls[`${provider.id}_dni`]} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-1 group shrink-0">
                    <div className="w-28 h-20 bg-slate-200 rounded-md overflow-hidden border shadow-sm">
                      <img src={loadedUrls[`${provider.id}_dni`]} alt="DNI" className="w-full h-full object-cover group-hover:opacity-80 transition" />
                    </div>
                    <span className="text-xs text-blue-600 font-medium">Ver DNI (Ampliar)</span>
                  </a>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    className="w-28 h-20 text-xs text-slate-500 font-normal flex flex-col gap-1 items-center justify-center"
                    disabled={loadingUrls[`${provider.id}_dni`]}
                    onClick={() => handleViewImage(provider.id, provider.dni_url!, 'dni')}
                  >
                    {loadingUrls[`${provider.id}_dni`] ? 'Cargando...' : '👁 Ver DNI'}
                  </Button>
                )
              ) : (
                <div className="w-28 h-20 bg-slate-100 rounded-md border border-dashed flex items-center justify-center text-xs text-slate-400 text-center px-2 shrink-0">Sin DNI</div>
              )}

              {provider.selfie_url ? (
                loadedUrls[`${provider.id}_selfie`] ? (
                  <a href={loadedUrls[`${provider.id}_selfie`]} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-1 group shrink-0">
                    <div className="w-20 h-20 bg-slate-200 rounded-full overflow-hidden border shadow-sm">
                      <img src={loadedUrls[`${provider.id}_selfie`]} alt="Selfie" className="w-full h-full object-cover group-hover:opacity-80 transition" />
                    </div>
                    <span className="text-xs text-blue-600 font-medium">Ver Selfie (Ampliar)</span>
                  </a>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    className="w-20 h-20 text-xs text-slate-500 font-normal flex flex-col gap-1 items-center justify-center rounded-full"
                    disabled={loadingUrls[`${provider.id}_selfie`]}
                    onClick={() => handleViewImage(provider.id, provider.selfie_url!, 'selfie')}
                  >
                    {loadingUrls[`${provider.id}_selfie`] ? 'Cargando...' : '👁 Selfie'}
                  </Button>
                )
              ) : (
                <div className="w-20 h-20 bg-slate-100 rounded-full border border-dashed flex items-center justify-center text-xs text-slate-400 text-center px-2 shrink-0">Sin Foto</div>
              )}
            </div>

            {/* 3. Panel de Aprobaciones (Botones) */}
            <div className="flex flex-col gap-2 w-full md:min-w-[140px] md:w-auto mt-2 md:mt-0">
              {provider.verification_status !== 'validated' && (
                <Button
                  size="sm"
                  className='text-white'
                  variant="secondary"
                  disabled={loadingId === provider.id || !provider.dni_url || !provider.selfie_url}
                  onClick={() => handleStatusChange(provider.id, 'validated')}
                  isLoading={loadingId === provider.id}
                >
                  {loadingId === provider.id ? '' : "Aprobar"}
                </Button>
              )}

              {provider.verification_status !== 'blocked' && (
                <Button
                  size="sm"
                  variant="destructive"
                  className="hover:bg-red-700 w-full"
                  disabled={loadingId === provider.id}
                  onClick={() => handleStatusChange(provider.id, 'blocked')}
                  isLoading={loadingId === provider.id}
                >
                  {loadingId === provider.id ? '' : 'Bloquear'}
                </Button>
              )}

              {provider.verification_status !== 'pending' && (
                <Button
                  size="sm"
                  className="bg-amber-300 hover:bg-amber-400 w-full"
                  disabled={loadingId === provider.id}
                  onClick={() => handleStatusChange(provider.id, 'pending')}
                  isLoading={loadingId === provider.id}
                >
                  {loadingId === provider.id ? '' : 'Regresar a Revisión'}
                </Button>
              )}
            </div>

          </CardContent>
        </Card>
      ))}
    </div>
  );
}