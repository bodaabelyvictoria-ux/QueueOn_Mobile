'use client';

import { useRef, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface CameraCaptureProps {
  id: string;
  name: string;
  facingMode?: 'user' | 'environment';
  required?: boolean;
}

export function CameraCapture({ id, name, facingMode = 'environment', required = false }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isMobile, setIsMobile] = useState<boolean | null>(null);
  const [isWebcamOpen, setIsWebcamOpen] = useState(false);
  const [hasPhoto, setHasPhoto] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Detectamos si es celular o PC
  useEffect(() => {
    const userAgent = navigator.userAgent || navigator.vendor || (window as Window & { opera?: string }).opera;
    const mobileRegex = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i;
    setIsMobile(mobileRegex.test((userAgent || '').toLowerCase()));
  }, []);

  // ====== LÓGICA DE WEBCAM (LAPTOPS) ======
  const startWebcam = async () => {
    setErrorMessage(null);
    setIsWebcamOpen(true); // 1. PRIMERO obligamos a React a dibujar el cuadro negro
    setHasPhoto(false);

    try {
      // 2. LUEGO pedimos la cámara
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = mediaStream;

      // 3. Le damos un micro-segundo a React para asegurar que el <video> ya existe en el HTML
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.play().catch(e => console.error("Error reproduciendo:", e));
        }
      }, 100);

    } catch (err: unknown) {
      console.error("Error webcam:", err);
      setIsWebcamOpen(false);

      // Manejo de errores amigable
      if (err instanceof Error && err.name === 'NotAllowedError') {
        setErrorMessage("Permiso denegado. Habilita la cámara en tu navegador.");
      } else if (err instanceof Error && err.name === 'NotFoundError') {
        setErrorMessage("No se encontró ninguna cámara conectada.");
      } else if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost') {
        setErrorMessage("Se requiere conexión segura (HTTPS) para usar la cámara en PC.");
      } else {
        setErrorMessage("Ocurrió un error al abrir la cámara.");
      }
    }
  };

  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsWebcamOpen(false);
  };

  const takePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext('2d');
    if (context) {
      context.translate(canvas.width, 0);
      context.scale(-1, 1);
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], `${name}_capture.jpg`, { type: 'image/jpeg' });
          const dataTransfer = new DataTransfer();
          dataTransfer.items.add(file);

          if (fileInputRef.current) {
            fileInputRef.current.files = dataTransfer.files;
          }
          setHasPhoto(true);
          stopWebcam();
        }
      }, 'image/jpeg', 0.9);
    }
  };

  const retakePhoto = () => {
    setHasPhoto(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    startWebcam();
  };

  // Por si sube manual
  const handleManualFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setHasPhoto(true);
      setErrorMessage(null);
    }
  };

  useEffect(() => {
    return () => stopWebcam();
  }, []);

  if (isMobile === null) return <div className="h-10 bg-slate-100 animate-pulse rounded-md" />;

  // ====== RENDERIZADO CELULAR (NATIVO E INFALIBLE) ======
  if (isMobile) {
    return (
      <Input
        id={id}
        name={name}
        type="file"
        accept="image/jpeg, image/png, image/webp"
        capture={facingMode}
        required={required}
        className="bg-white mt-1 cursor-pointer"
      />
    );
  }

  // ====== RENDERIZADO LAPTOP (WEBCAM HÍBRIDA) ======
  return (
    <div className="flex flex-col space-y-2 mt-1">
      {/* Input oculto. Sirve para almacenar la foto de la webcam o para subida manual */}
      <input
        type="file" id={id} name={name} ref={fileInputRef}
        onChange={handleManualFileChange}
        className="hidden" accept="image/jpeg, image/png"
        required={required && !hasPhoto}
      />

      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-2 rounded">
          {errorMessage}
        </div>
      )}

      {!isWebcamOpen && !hasPhoto && (
        <div className="flex flex-col sm:flex-row gap-2">
          <Button type="button" variant="secondary" onClick={startWebcam} className="flex-1 text-white">
            💻 Activar Webcam
          </Button>
        </div>
      )}

      {isWebcamOpen && (
        <div className="relative rounded-md overflow-hidden bg-black aspect-video flex items-center justify-center border border-slate-300">
          <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover transform -scale-x-100" />
          <div className="absolute bottom-4 flex gap-2">
            <Button type="button" variant="destructive" onClick={stopWebcam} className="rounded-full px-4 shadow-lg">
              Cancelar
            </Button>
            <Button type="button" onClick={takePhoto} className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 shadow-lg">
              📸 Capturar
            </Button>
          </div>
        </div>
      )}

      <canvas ref={canvasRef} className={`w-full rounded-md object-cover aspect-video border border-slate-300 ${!hasPhoto || isWebcamOpen ? 'hidden' : 'block'}`} />

      {hasPhoto && !isWebcamOpen && (
        <div className="flex justify-between items-center mt-2 bg-green-50 p-2 rounded border border-green-200">
          <span className="text-xs text-green-700 font-medium">✓ Archivo cargado</span>
          <div className="flex gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={retakePhoto} className="text-xs h-7 text-blue-600">
              🔄 Re-intentar
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}