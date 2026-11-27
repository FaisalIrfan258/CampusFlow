import { Download, MoreVertical, Share2, Smartphone, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

type MobilePlatform = 'android' | 'ios' | 'other';

const promptSeenKey = 'campusflow.pwa.install-prompt.v1';

function getPlatform(): MobilePlatform {
  const userAgent = window.navigator.userAgent;
  const isIpadDesktopMode =
    window.navigator.platform === 'MacIntel' &&
    window.navigator.maxTouchPoints > 1;
  if (/iphone|ipad|ipod/i.test(userAgent) || isIpadDesktopMode) return 'ios';
  if (/android/i.test(userAgent)) return 'android';
  return 'other';
}

function isStandalone() {
  const iosNavigator = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    iosNavigator.standalone === true
  );
}

export function PwaInstallButton() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(
    null,
  );
  const [platform, setPlatform] = useState<MobilePlatform>('other');
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    const detectedPlatform = getPlatform();
    const hasSeenPrompt = localStorage.getItem(promptSeenKey) === 'true';
    setPlatform(detectedPlatform);

    if (!isStandalone() && !hasSeenPrompt && detectedPlatform !== 'other') {
      setShowGuide(true);
    }

    const handlePrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
      if (!isStandalone() && localStorage.getItem(promptSeenKey) !== 'true') {
        setShowGuide(true);
      }
    };

    const handleInstalled = () => {
      localStorage.setItem(promptSeenKey, 'true');
      setInstallPrompt(null);
      setShowGuide(false);
    };

    window.addEventListener('beforeinstallprompt', handlePrompt);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handlePrompt);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const closeGuide = () => {
    localStorage.setItem(promptSeenKey, 'true');
    setShowGuide(false);
  };

  const install = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    closeGuide();
    setInstallPrompt(null);
  };

  return (
    <>
      {installPrompt && !showGuide ? (
        <button
          className="secondary-button pwa-install-trigger"
          onClick={() => setShowGuide(true)}
          type="button"
        >
          <Download aria-hidden="true" size={18} /> Install app
        </button>
      ) : null}

      {platform === 'ios' && !showGuide ? (
        <button
          className="secondary-button pwa-install-trigger"
          onClick={() => setShowGuide(true)}
          type="button"
        >
          <Share2 aria-hidden="true" size={18} /> Add to iPhone
        </button>
      ) : null}

      {showGuide ? (
        <div className="install-guide-backdrop" role="presentation">
          <section
            aria-describedby="install-guide-description"
            aria-labelledby="install-guide-title"
            aria-modal="true"
            className="install-guide"
            role="dialog"
          >
            <button
              aria-label="Close install instructions"
              className="install-guide-close"
              onClick={closeGuide}
              type="button"
            >
              <X aria-hidden="true" size={20} />
            </button>

            <div className="install-app-icon" aria-hidden="true">
              <img alt="" src="/icons/icon-192.png" />
            </div>

            <span className="install-guide-kicker">
              <Smartphone aria-hidden="true" size={16} /> Keep CampusFlow close
            </span>
            <h2 id="install-guide-title">
              {platform === 'ios'
                ? 'Add CampusFlow to your iPhone'
                : 'Install CampusFlow'}
            </h2>
            <p id="install-guide-description">
              Launch it like a normal app and keep your planner available from
              your home screen.
            </p>

            {platform === 'ios' ? (
              <div className="install-steps">
                <div className="install-step">
                  <span className="install-step-icon">
                    <Share2 aria-hidden="true" size={20} />
                  </span>
                  <span>
                    <strong>1. Tap Share</strong>
                    <small>Use Safari’s share button.</small>
                  </span>
                </div>
                <div className="install-step">
                  <span className="install-step-icon plus-symbol">+</span>
                  <span>
                    <strong>2. Add to Home Screen</strong>
                    <small>Then confirm Add.</small>
                  </span>
                </div>
              </div>
            ) : (
              <div className="android-install-note">
                <Download aria-hidden="true" size={21} />
                <span>
                  <strong>One tap to install</strong>
                  <small>
                    {installPrompt
                      ? 'Your browser is ready.'
                      : 'If Install is unavailable, use the browser menu.'}
                  </small>
                </span>
                {!installPrompt ? (
                  <MoreVertical aria-hidden="true" size={20} />
                ) : null}
              </div>
            )}

            {platform === 'ios' ? (
              <button
                className="primary-button install-guide-action"
                onClick={closeGuide}
                type="button"
              >
                Got it
              </button>
            ) : (
              <button
                className="primary-button install-guide-action"
                disabled={!installPrompt}
                onClick={install}
                type="button"
              >
                <Download aria-hidden="true" size={18} />
                {installPrompt
                  ? 'Install CampusFlow'
                  : 'Install option loading…'}
              </button>
            )}

            <button
              className="install-guide-later"
              onClick={closeGuide}
              type="button"
            >
              Maybe later
            </button>
          </section>
        </div>
      ) : null}
    </>
  );
}
