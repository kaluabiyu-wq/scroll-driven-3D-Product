import { useEffect, useState } from 'react';

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

/** Offers installation only when the browser says the app is installable. */
export default function PWAInstallPrompt() {
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    try { return sessionStorage.getItem('halo-install-dismissed') === '1'; }
    catch { return false; }
  });

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches
      || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setInstalled(standalone);

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setInstallEvent(null);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (!installEvent || installed || dismissed) return null;

  const install = async () => {
    try {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      if (choice.outcome === 'accepted') setInstalled(true);
    } finally {
      setInstallEvent(null);
    }
  };

  const dismiss = () => {
    setDismissed(true);
    try { sessionStorage.setItem('halo-install-dismissed', '1'); } catch { /* Storage is optional. */ }
  };

  return (
    <aside className="pwa-install" aria-label="Install Halo H1 experience">
      <div>
        <strong>Take Halo H1 with you</strong>
        <p>Install this experience for quick access from your home screen.</p>
      </div>
      <button type="button" onClick={install}>Install</button>
      <button className="pwa-install-dismiss" type="button" onClick={dismiss} aria-label="Dismiss install suggestion">×</button>
    </aside>
  );
}
