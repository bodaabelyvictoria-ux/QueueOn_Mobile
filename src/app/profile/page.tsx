'use client';

import { useEffect, useState, useRef, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { updateProfile } from '@/app/actions/profile';
import { createClient } from '@/lib/supabase/client';
import type { Profile, UserRole } from '@/lib/types';
import { USER_ROLES } from '@/lib/types';
import { getDistricts } from '@/app/actions/catalogs';
import { compressImage } from '@/lib/utils/image';
import { CameraCapture } from '@/components/CameraCapture';
import { LoadingSpinner } from '@/components/LoadingSpinner';


export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [avgRating, setAvgRating] = useState<number | null>(null);
  const [districts, setDistricts] = useState<{ id: string; name: string }[]>([]);
  const [isLoadingDistricts, setIsLoadingDistricts] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();
  const [isDirty, setIsDirty] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    async function load() {
      // Iniciamos la carga de distritos EN PARALELO, no depende del usuario
      const districtsPromise = getDistricts();

      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        // Si no hay usuario, igual esperamos los distritos para no dejar la promesa flotando
        const loadedDistricts = await districtsPromise;
        setDistricts(loadedDistricts);
        setIsLoadingDistricts(false);
        return;
      }

      // Hacemos el fetch del perfil y ratings EN PARALELO
      const profilePromise = supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      const ratingsPromise = supabase
        .from('ratings')
        .select('stars')
        .eq('provider_id', user.id);

      // Esperamos que todas las promesas pendientes terminen al mismo tiempo
      const [profileResult, ratingsResult, loadedDistricts] = await Promise.all([
        profilePromise,
        ratingsPromise,
        districtsPromise
      ]);

      if (profileResult.data) setProfile(profileResult.data);

      if (ratingsResult.data && ratingsResult.data.length > 0) {
        const avg = ratingsResult.data.reduce((sum, r) => sum + r.stars, 0) / ratingsResult.data.length;
        setAvgRating(Math.round(avg * 10) / 10);
      }

      setDistricts(loadedDistricts);
      setIsLoadingDistricts(false);
    }
    load();
  }, []);

  // 020426 Compara los datos actuales con los originales
  const checkDirty = () => {
    if (!profile || !formRef.current) return;

    // Capturamos el estado actual de todos los inputs en el DOM
    const formData = new FormData(formRef.current);

    const currentName = formData.get('full_name') as string || '';
    // const currentRole = formData.get('role') as string || '';
    const currentDistrict = formData.get('district_id') as string || '';
    const currentPhone = formData.get('phone') as string || '';
    const currentDni = formData.get('dni') as string || '';

    // Limpiamos los espacios para comparar correctamente los teléfonos
    const cleanCurrentPhone = currentPhone.replace(/\s+/g, '');
    const cleanOriginalPhone = (profile.phone || '').replace(/\s+/g, '');

    // Verificamos si subió imágenes nuevas
    const dniFile = formData.get('dni_file') as File;
    const selfieFile = formData.get('selfie_file') as File;
    const hasNewFiles = (dniFile && dniFile.size > 0) || (selfieFile && selfieFile.size > 0);

    // ¿Hay alguna diferencia real con la base de datos?
    const isDifferent =
      currentName !== (profile.full_name || '') ||
      // currentRole !== (profile.role || '') ||
      currentDistrict !== (profile.district_id || '') ||
      cleanCurrentPhone !== cleanOriginalPhone ||
      currentDni !== (profile.dni || '') ||
      hasNewFiles;

    setIsDirty(isDifferent);
  };

  async function handleSubmit(formData: FormData) {
    setError('');
    setMessage('');

    // --- LIMPIEZA DE TELÉFONO (Quitar espacios) ---
    const phone = formData.get('phone') as string;
    if (phone) {
      const cleanPhone = phone.replace(/\s+/g, '');
      formData.set('phone', cleanPhone);
    }

    // --- NUEVA VALIDACIÓN ESTRICTA (RF 2.1) ---
    if (profile?.role === 'provider') {
      const dniFile = formData.get('dni_file') as File;
      const selfieFile = formData.get('selfie_file') as File;

      const isUploadingDni = dniFile && dniFile.size > 0;
      const isUploadingSelfie = selfieFile && selfieFile.size > 0;

      const hasDniInDb = !!profile.dni_url;
      const hasSelfieInDb = !!profile.selfie_url;

      // Si el usuario está intentando subir algo nuevo, o si le falta algún documento
      if (isUploadingDni || isUploadingSelfie || !hasDniInDb || !hasSelfieInDb) {

        // Calculamos si al final de esta acción tendrá ambos documentos
        const willHaveDni = isUploadingDni || hasDniInDb;
        const willHaveSelfie = isUploadingSelfie || hasSelfieInDb;

        if (!willHaveDni || !willHaveSelfie) {
          setError('Para la validación es obligatorio subir AMBOS archivos (Foto del DNI y Selfie).');
          return; // Detenemos todo, no subimos nada a Supabase
        }
      }
    }

    startTransition(async () => {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Usuario no autenticado');

        // 1. DNI: Capturar, Comprimir y Subir
        const dniFileRaw = formData.get('dni_file') as File;
        if (dniFileRaw && dniFileRaw.size > 0) {
          // Comprimimos la imagen a un máximo de 1024px de ancho y 70% de calidad
          const dniFile = await compressImage(dniFileRaw);

          const filePath = `${user.id}/dni_${Date.now()}.jpg`;
          const { error: uploadError } = await supabase.storage
            .from('provider_documents')
            .upload(filePath, dniFile);

          if (uploadError) throw new Error('Error al subir DNI: ' + uploadError.message);
          formData.set('dni_url', filePath);
        }

        // 2. Selfie: Capturar, Comprimir y Subir
        const selfieFileRaw = formData.get('selfie_file') as File;
        if (selfieFileRaw && selfieFileRaw.size > 0) {
          const selfieFile = await compressImage(selfieFileRaw);

          const filePath = `${user.id}/selfie_${Date.now()}.jpg`;
          const { error: uploadError } = await supabase.storage
            .from('provider_documents')
            .upload(filePath, selfieFile);

          if (uploadError) throw new Error('Error al subir Selfie: ' + uploadError.message);
          formData.set('selfie_url', filePath);
        }

        // Limpiamos los archivos originales pesados para no enviarlos al Server Action
        formData.delete('dni_file');
        formData.delete('selfie_file');

        // 3. Guardar en base de datos
        const result = await updateProfile(formData);
        if (result?.error) throw new Error(result.error);

        // 020426 Actualizamos el estado local para que los nuevos datos sean la nueva "referencia original"
        setProfile((prev) => prev ? {
          ...prev,
          full_name: formData.get('full_name') as string,
          role: formData.get('role') as UserRole,
          district_id: (formData.get('district_id') as string) || null,
          phone: formData.get('phone') as string,
          dni: (formData.get('dni') as string) || prev.dni
        } : null);

        setMessage('Perfil actualizado correctamente.');
        setIsDirty(false);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : String(err));
      }
    });
  }

  if (!profile) {
    return (
      <LoadingSpinner textFooter="Cargando Perfil..." />
    );
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Perfil</CardTitle>
          <CardDescription>
            Estado de cuenta: <strong className="uppercase">{profile.verification_status}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* <-- 3. Enlazamos el form a la referencia y al evento onChange */}
          <form ref={formRef} action={handleSubmit} onChange={checkDirty} className="space-y-4">
            <div>
              <Label htmlFor="full_name">Nombre completo</Label>
              <Input id="full_name" name="full_name" defaultValue={profile.full_name} required />
            </div>
            <div>
              <Label htmlFor="role">Rol</Label>
              {/* Para Shadcn Select, agregamos el timeout para asegurar que el input oculto se actualice antes de evaluar */}
              <Input
                id="role"
                value={USER_ROLES.find((r) => r.value === profile.role)?.label}
                disabled
                className="bg-slate-100 cursor-not-allowed font-medium"
              />
              <input type="hidden" name="role" value={profile.role} />
            </div>
            {/* NUEVO: Campo DNI exclusivo para coleros */}
            {profile.role === 'provider' && (
              <div>
                <Label htmlFor="dni">Número de DNI</Label>
                <Input
                  id="dni"
                  name="dni"
                  defaultValue={profile.dni || ''}
                  placeholder="Ej. 12345678"
                  maxLength={8}
                  pattern="\d{8}"
                  title="El DNI debe tener 8 números"
                  required
                  disabled={!!profile.dni}
                  className={`mt-1 ${!!profile.dni ? 'bg-slate-100 cursor-not-allowed font-medium' : 'bg-white'}`} />
                <p className={`text-[10px] mt-1 ${!!profile.dni ? 'text-green-600 font-semibold' : 'text-slate-500'}`}>
                  {profile.dni
                    ? '✓ El DNI ya fue registrado. No puede modificarse.'
                    : 'Requerido por seguridad. Una vez guardado, no podrás cambiarlo.'
                  }
                </p>
              </div>
            )}
            <div>
              <Label htmlFor="district_id">Distrito</Label>
              {isLoadingDistricts ? (
                <div className="h-10 w-full animate-pulse bg-slate-200 rounded-md border border-slate-200"></div>
              ) : (
                <Select name="district_id" defaultValue={profile.district_id || undefined} onValueChange={() => setTimeout(checkDirty, 0)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Seleccionar distrito" />
                  </SelectTrigger>
                  <SelectContent>
                    {districts.map((d) => (
                      <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            <div>
              <Label htmlFor="phone">Teléfono celular</Label>
              <Input id="phone" name="phone" type="tel" placeholder="Ej: 987654321"
                pattern="^9\d{8}$" minLength={9} maxLength={9} title="Debe ser un número celular válido de 9 dígitos que empiece con 9" required defaultValue={profile.phone || ''} />
            </div>
            {avgRating !== null && (
              <p className="text-sm text-muted-foreground">
                Calificación Promedio: {avgRating} / 5
              </p>
            )}

            {/* SECCIÓN ACTUALIZADA: Atributo capture para forzar cámara móvil */}
            {profile.role === 'provider' && profile.verification_status === 'pending' && (
              <div className="p-4 border rounded-md bg-slate-50 space-y-4 mt-4">
                <h3 className="font-semibold text-sm">Verificación de Identidad</h3>
                <p className="text-xs text-muted-foreground">
                  Para aceptar solicitudes, debes tomarle una foto a tu documento de identidad y un selfie en este momento.
                </p>
                <div>
                  <Label htmlFor="dni_file">Foto frontal del Dni</Label>
                  {/* <Input id="dni_file" name="dni_file" type="file" accept="image/*" capture="environment" /> */}
                  <CameraCapture id="dni_file" name="dni_file" facingMode="environment" />
                  {profile.dni_url && <p className="text-xs text-green-600 mt-1">✓ DNI subido anteriormente</p>}
                </div>
                <div>
                  <Label htmlFor="selfie_file">Selfie (Rostro claro)</Label>
                  {/* <Input id="selfie_file" name="selfie_file" type="file" accept="image/*" capture="user" /> */}
                  <CameraCapture id="selfie_file" name="selfie_file" facingMode="user" />
                  {profile.selfie_url && <p className="text-xs text-green-600 mt-1">✓ Selfie subido anteriormente</p>}
                </div>
              </div>
            )}

            {error && <p className="text-sm text-red-500">{error}</p>}
            {message && <p className="text-sm text-green-600">{message}</p>}
            <Button type="submit" disabled={isPending || !isDirty} className="w-full" isLoading={isPending}>
              {!isPending && 'Guardar'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}