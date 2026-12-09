'use client';

import { useState, useTransition, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { login, register, resetPassword } from '@/app/actions/auth';

export default function AuthPage() {
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [activeTab, setActiveTab] = useState('login');
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    // Capturar mensaje de éxito en la URL (ej. luego de cambiar la contraseña)
    const params = new URLSearchParams(window.location.search);
    const successParam = params.get('success');
    if (successParam === 'password-updated') {
      setSuccessMsg('Contraseña actualizada con éxito. Por favor inicia sesión.');
      // Limpiar la URL sin recargar la página
      window.history.replaceState(null, '', '/auth');
    } else if (successParam) {
      setSuccessMsg(successParam);
      window.history.replaceState(null, '', '/auth');
    }
  }, []);

  // --- 130426 Traductor de Errores de Supabase ---
  const translateError = (msg: string) => {
    // 1. Imprime el error exacto en la consola de tu navegador o terminal
    // console.error("ERROR REAL DE SUPABASE:", msg);

    const lowerMsg = msg.toLowerCase();
    if (lowerMsg.includes('email not confirmed')) return 'Debes confirmar tu correo electrónico. Por favor, revisa tu bandeja de entrada o Spam.';
    if (lowerMsg.includes('rate limit')) return 'Demasiados intentos seguidos. Por favor, espera unos minutos y vuelve a intentarlo.';
    if (lowerMsg.includes('invalid login credentials')) return 'Correo o contraseña incorrectos.';
    if (lowerMsg.includes('already registered')) return 'Este correo ya se encuentra registrado. Intenta iniciar sesión.';
    if (lowerMsg.includes('password should be at least')) return 'La contraseña debe tener al menos 6 caracteres.';

    // 2. Temporalmente, mostramos el error crudo en pantalla para que lo leas
    return `Error técnico: ${msg}`;
  };

  async function handleLogin(formData: FormData) {
    setError('');
    setSuccessMsg('');

    startTransition(async () => {
      const result = await login(formData);
      if (result?.error) {
        setError(translateError(result.error));
      }
    });
  }

  async function handleRegister(formData: FormData) {
    setError('');
    setSuccessMsg('');

    startTransition(async () => {
      const result = await register(formData);

      if (result?.error) {
        setError(translateError(result.error));
      } else {
        // --- SOLUCIÓN 1 y 3: Sin redirección, mostramos mensaje y cambiamos a Login ---
        setSuccessMsg('¡Cuenta creada exitosamente! Revisa tu bandeja de entrada o Spam para confirmar tu correo antes de iniciar sesión.');
        setActiveTab('login');
      }
    });
  }

  async function handleResetPassword(formData: FormData) {
    setError('');
    setSuccessMsg('');

    startTransition(async () => {
      const result = await resetPassword(formData);

      if (result?.error) {
        setError(translateError(result.error));
      } else {
        setSuccessMsg('Si el correo está registrado, recibirás un enlace para recuperar tu contraseña.');
        setActiveTab('login');
      }
    });
  }

  return (
    <div className="flex justify-center pt-12 p-4">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full max-w-md">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="login">Iniciar Sesión</TabsTrigger>
          <TabsTrigger value="register">Registrarse</TabsTrigger>
        </TabsList>
        {/* CONTENEDOR DE MENSAJES (Éxito o Error) */}
        <div className="mt-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-md font-medium mb-4">
              ⚠️ {error}
            </div>
          )}
          {successMsg && (
            <div className="p-3 bg-green-50 border border-green-200 text-green-700 text-sm rounded-md font-medium mb-4">
              ✅ {successMsg}
            </div>
          )}
        </div>
        <TabsContent value="login">
          <Card>
            <CardHeader>
              <CardTitle>Iniciar Sesión</CardTitle>
              <CardDescription>Ingresa a tu cuenta</CardDescription>
            </CardHeader>
            <CardContent>
              <form action={handleLogin} className="space-y-4">
                <div>
                  <Label htmlFor="login-email">Correo electrónico</Label>
                  <Input id="login-email" name="email" type="email" required disabled={isPending} />
                </div>
                <div>
                  <Label htmlFor="login-password">Contraseña</Label>
                  <Input id="login-password" name="password" type="password" required disabled={isPending} />
                </div>
                <Button type="submit" className="w-full" isLoading={isPending}>
                  {!isPending && 'Iniciar Sesión'}
                </Button>
                <div className="text-center mt-4">
                  <button
                    type="button"
                    onClick={() => setActiveTab('forgot')}
                    className="text-sm text-primary hover:underline"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="register">
          <Card>
            <CardHeader>
              <CardTitle>Registrarse</CardTitle>
              <CardDescription>Crea una nueva cuenta</CardDescription>
            </CardHeader>
            <CardContent>
              <form action={handleRegister} className="space-y-4">
                <div>
                  <Label htmlFor="reg-name">Nombre completo</Label>
                  <Input id="reg-name" name="full_name" required disabled={isPending} />
                </div>
                <div>
                  <Label htmlFor="reg-phone">Teléfono celular</Label>
                  <Input id="reg-phone" name="phone" type="tel" placeholder="Ej: 987654321" required disabled={isPending} />
                </div>
                <div>
                  <Label htmlFor="reg-email">Correo electrónico</Label>
                  <Input id="reg-email" name="email" type="email" required disabled={isPending} />
                </div>
                <div>
                  <Label htmlFor="role">¿Qué deseas hacer en QueueOn?</Label>
                  <Select name="role" required disabled={isPending}>
                    <SelectTrigger className="w-full mt-1">
                      <SelectValue placeholder="Selecciona tu rol..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="requester">Quiero contratar coleros (Solicitante)</SelectItem>
                      <SelectItem value="provider">Quiero trabajar de colero (Proveedor)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="reg-password">Contraseña</Label>
                  <Input id="reg-password" name="password" type="password" minLength={6} required disabled={isPending} />
                </div>
                <div className="text-sm text-muted-foreground mt-4 text-center">
                  <p>Al registrarte estás aceptando todos los términos y condiciones de la Empresa QUEUEON</p>
                  <a href="https://drive.google.com/file/d/17H1I9ZClIYL3N8lOgZam_UJgYePmsfF6/view?usp=sharing" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium block mt-1">
                    Ver Términos y Condiciones
                  </a>
                </div>
                <Button type="submit" className="w-full mt-4" isLoading={isPending}>
                  {!isPending && 'Crear Cuenta'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="forgot">
          <Card>
            <CardHeader>
              <CardTitle>Recuperar Contraseña</CardTitle>
              <CardDescription>Te enviaremos un enlace para restablecerla</CardDescription>
            </CardHeader>
            <CardContent>
              <form action={handleResetPassword} className="space-y-4">
                <div>
                  <Label htmlFor="reset-email">Correo electrónico</Label>
                  <Input id="reset-email" name="email" type="email" required disabled={isPending} />
                </div>
                <Button type="submit" className="w-full" isLoading={isPending}>
                  {!isPending && 'Enviar Enlace'}
                </Button>
                <div className="text-center mt-4">
                  <button
                    type="button"
                    onClick={() => setActiveTab('login')}
                    className="text-sm text-muted-foreground hover:underline"
                  >
                    Volver a iniciar sesión
                  </button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
