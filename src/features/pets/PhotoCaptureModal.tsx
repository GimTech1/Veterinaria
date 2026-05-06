import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Camera, RefreshCw, Check, SwitchCamera } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';

interface Props {
  open: boolean;
  onClose: () => void;
  onCapture: (file: File) => void;
}

type Facing = 'environment' | 'user';

export function PhotoCaptureModal({ open, onClose, onCapture }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [facing, setFacing] = useState<Facing>('environment');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [hasMultipleCameras, setHasMultipleCameras] = useState(false);

  // Para o stream atual (usado em remount/cleanup)
  const stop = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  // Inicia a câmera quando abre, ou troca lado
  useEffect(() => {
    if (!open) {
      stop();
      setPreviewUrl(null);
      return;
    }
    if (previewUrl) return; // já tirou foto, não restart enquanto pré-visualiza

    let cancelled = false;
    setStarting(true);

    (async () => {
      try {
        // Detecta se há mais de uma câmera (pra mostrar botão de troca)
        if (navigator.mediaDevices?.enumerateDevices) {
          const devices = await navigator.mediaDevices.enumerateDevices();
          const cams = devices.filter((d) => d.kind === 'videoinput');
          setHasMultipleCameras(cams.length > 1);
        }

        const s = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 1280 } },
          audio: false,
        });
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = s;
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          await videoRef.current.play().catch(() => undefined);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (/permission|denied|notallowed/i.test(msg)) {
          toast.error('Permissão da câmera negada no navegador.');
        } else if (/notfound|devicesnot/i.test(msg)) {
          toast.error('Nenhuma câmera encontrada.');
        } else {
          toast.error('Não foi possível abrir a câmera.');
        }
        // eslint-disable-next-line no-console
        console.error('[camera]', err);
        onClose();
      } finally {
        if (!cancelled) setStarting(false);
      }
    })();

    return () => {
      cancelled = true;
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, facing]);

  // Cleanup global ao desmontar
  useEffect(() => () => stop(), []);

  const takePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.videoWidth === 0) return;

    // Quadrado central — bom enquadramento de pet
    const size = Math.min(video.videoWidth, video.videoHeight);
    const sx = (video.videoWidth - size) / 2;
    const sy = (video.videoHeight - size) / 2;

    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Espelha se for câmera frontal (UX natural — nem todo mundo gosta, mas ajuda)
    if (facing === 'user') {
      ctx.translate(size, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, sx, sy, size, size, 0, 0, size, size);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setPreviewUrl(dataUrl);
    stop();
  };

  const retake = () => {
    setPreviewUrl(null);
  };

  const confirm = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          toast.error('Não consegui processar a imagem.');
          return;
        }
        const file = new File([blob], `pet-${Date.now()}.jpg`, { type: 'image/jpeg' });
        onCapture(file);
      },
      'image/jpeg',
      0.9,
    );
  };

  const switchCamera = () => {
    setFacing((f) => (f === 'environment' ? 'user' : 'environment'));
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Tirar foto"
      description={previewUrl ? 'Confirme ou tire de novo.' : 'Posicione o pet e clique em capturar.'}
      size="md"
      footer={
        previewUrl ? (
          <>
            <Button variant="ghost" leftIcon={<RefreshCw size={14} />} onClick={retake}>
              Tirar de novo
            </Button>
            <Button leftIcon={<Check size={14} />} onClick={confirm}>
              Usar essa foto
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              leftIcon={<Camera size={14} />}
              onClick={takePhoto}
              disabled={starting}
            >
              Capturar
            </Button>
          </>
        )
      }
    >
      <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-ink-700">
        {previewUrl ? (
          <img src={previewUrl} alt="Pré-visualização" className="h-full w-full object-cover" />
        ) : (
          <>
            <video
              ref={videoRef}
              className={`h-full w-full object-cover ${facing === 'user' ? 'scale-x-[-1]' : ''}`}
              playsInline
              muted
            />
            {starting && (
              <div className="absolute inset-0 flex items-center justify-center text-white/70 text-sm">
                Abrindo câmera…
              </div>
            )}
            {hasMultipleCameras && !starting && (
              <button
                type="button"
                onClick={switchCamera}
                className="absolute top-3 right-3 h-10 w-10 rounded-full bg-ink-700/60 backdrop-blur-sm text-white hover:bg-ink-700/80 transition-colors flex items-center justify-center"
                aria-label="Trocar câmera"
              >
                <SwitchCamera size={18} />
              </button>
            )}
            {/* Reticulado central para guiar enquadramento */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="h-2/3 w-2/3 border-2 border-white/30 rounded-3xl" />
            </div>
          </>
        )}
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </Dialog>
  );
}
