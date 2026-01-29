'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Camera as CameraIcon, AlertTriangle, RefreshCcw, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';

function CameraModule({ onCapture }: { onCapture: (dataUrl: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    let mounted = true;
    async function getCameraPermission() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (mounted) {
          if (videoRef.current) {
            videoRef.current.srcObject = mediaStream;
          }
          setStream(mediaStream);
          setHasPermission(true);
        }
      } catch (err) {
        console.error("Error accessing camera: ", err);
        if (mounted) {
          setHasPermission(false);
          toast({
            variant: "destructive",
            title: "Camera Access Denied",
            description: "Please enable camera permissions in your browser settings.",
          });
        }
      }
    }
    getCameraPermission();

    return () => {
      mounted = false;
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCapture = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        onCapture(dataUrl);
      }
    }
  };
  
  if (hasPermission === false) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Camera permission denied</AlertTitle>
        <AlertDescription>
          Please grant camera access in your browser settings to use this feature.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      <div className="w-full aspect-video bg-black rounded-md overflow-hidden">
        <video ref={videoRef} className="w-full h-full object-contain" autoPlay playsInline muted />
      </div>
      <Button onClick={handleCapture} className="w-full" disabled={!hasPermission}>
        <CameraIcon className="mr-2 h-4 w-4" />
        Capture Photo
      </Button>
    </div>
  );
}


export function ImageUpload({ onFileChange, isMandatory = false }: {
  onFileChange: (fileDataUrl: string) => void;
  isMandatory?: boolean;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const handleCapture = (imageDataUrl: string) => {
    setPreview(imageDataUrl);
    onFileChange(imageDataUrl);
    setOpen(false);
  };

  const clearImage = () => {
    setPreview(null);
    onFileChange('');
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {preview ? (
        <div className="relative group w-48 h-32">
          <Image
            src={preview}
            alt="Upload preview"
            fill
            className="rounded-md border object-cover"
          />
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity rounded-md">
            <DialogTrigger asChild>
                <Button variant="outline" size="icon">
                    <RefreshCcw className="h-4 w-4" />
                    <span className="sr-only">Retake photo</span>
                </Button>
            </DialogTrigger>
            <Button variant="destructive" size="icon" onClick={clearImage}>
                <Trash2 className="h-4 w-4" />
                <span className="sr-only">Remove image</span>
            </Button>
          </div>
        </div>
      ) : (
        <DialogTrigger asChild>
          <Button type="button" variant="outline">
            <CameraIcon className="mr-2 h-4 w-4" />
            {isMandatory ? 'Take Photo (Required)' : 'Take Photo'}
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Camera</DialogTitle>
        </DialogHeader>
        {open && <CameraModule onCapture={handleCapture} />}
      </DialogContent>
    </Dialog>
  );
}
