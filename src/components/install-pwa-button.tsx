'use client';

import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { ToastAction } from '@/components/ui/toast';

// Define the custom event type
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export function InstallPwaButton() {
  const { toast } = useToast();

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      // Prevent the browser's default install prompt
      event.preventDefault();
      const deferredPrompt = event as BeforeInstallPromptEvent;

      const handleInstallClick = () => {
        deferredPrompt.prompt();
      };

      // Show a toast notification to the user
      const { dismiss } = toast({
        title: 'Install the PASS App',
        description: 'For a better experience, add the app to your home screen.',
        duration: 30000, // Stays for 30 seconds
        action: (
          <ToastAction altText="Install" onClick={handleInstallClick}>
            Install
          </ToastAction>
        ),
      });

      // When the user makes a choice, dismiss the toast
      deferredPrompt.userChoice.then(() => {
        dismiss();
      });
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Cleanup the event listener when the component unmounts
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, [toast]);

  // This component doesn't render any visible UI itself
  return null;
}
