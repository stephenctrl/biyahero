import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import type { CommunityPin } from '../types';

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        const maxSide = 960;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas compression unavailable in this browser.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.82);
        if (compressed.length > 680_000) {
          resolve(canvas.toDataURL('image/jpeg', 0.65));
        } else {
          resolve(compressed);
        }
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

function formatPinDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recent';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function CommunityImagePinboard() {
  const { user } = useAuth();
  const [pins, setPins] = useState<CommunityPin[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [selectedPin, setSelectedPin] = useState<CommunityPin | null>(null);
  const [isComposerOpen, setIsComposerOpen] = useState(false);

  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [authorLabel, setAuthorLabel] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/community-pins', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as { pins?: CommunityPin[] };
      })
      .then((data) => {
        if (active) {
          setPins(Array.isArray(data?.pins) ? data.pins.slice(0, 4) : []);
        }
      })
      .catch(() => {
        if (active) {
          setPins([]);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const openComposer = () => {
    setFormError(null);
    setAuthorLabel(user ? `@${user.username}` : '');
    setIsComposerOpen(true);
  };

  const closeComposer = () => {
    setIsComposerOpen(false);
    setFormError(null);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setFormError('Please select a JPEG, PNG, or WebP image.');
      return;
    }
    try {
      setFormError(null);
      const dataUrl = await compressImageToDataUrl(file);
      setPhotoDataUrl(dataUrl);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to process selected image.'
      );
    }
  };

  const handleSubmitPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!photoDataUrl) {
      setFormError('Please choose a photo to pin.');
      return;
    }
    const trimmedCaption = caption.trim();
    if (!trimmedCaption) {
      setFormError('Please add a short caption for your photo.');
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      const res = await fetch('/api/community-pins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUrl: photoDataUrl,
          caption: trimmedCaption,
          authorLabel:
            authorLabel.trim() || (user ? `@${user.username}` : 'Commuter'),
        }),
      });
      const data = (await res.json()) as { pin?: CommunityPin; error?: string };
      if (!res.ok || !data.pin) {
        setFormError(data.error || 'Could not post photo right now.');
        return;
      }

      setPins((prev) =>
        [data.pin!, ...prev.filter((p) => p.id !== data.pin!.id)].slice(0, 4)
      );
      setPhotoDataUrl('');
      setCaption('');
      setAuthorLabel('');
      setIsComposerOpen(false);
    } catch {
      setFormError('Network error while posting photo. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="bg-surface-card border border-outline-subtle rounded-xl p-5 shadow-sm flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="font-label text-label-sm text-secondary">
              Community Image Pinboard
            </span>
            <h2 className="font-headline text-title-lg text-on-surface-card">
              Recent Commuter Moments
            </h2>
          </div>

          <button
            type="button"
            onClick={openComposer}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-sm whitespace-nowrap shrink-0 hover:bg-secondary transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span
              className="material-symbols-outlined text-[16px]"
              aria-hidden="true"
            >
              add_a_photo
            </span>
            <span>Pin a Photo</span>
          </button>
        </div>

        {isLoading ? (
          <div className="w-full min-h-[260px] rounded-lg bg-surface border border-outline-subtle flex items-center justify-center p-6 text-center">
            <p className="font-body text-body-md text-secondary">
              Loading recent commuter photos...
            </p>
          </div>
        ) : pins.length === 0 ? (
          <div className="w-full min-h-[260px] rounded-lg bg-surface border border-dashed border-outline-subtle flex flex-col items-center justify-center gap-3 p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-sky-blue flex items-center justify-center text-primary">
              <span
                className="material-symbols-outlined text-[24px]"
                aria-hidden="true"
              >
                photo_library
              </span>
            </div>
            <p className="font-body text-body-md text-secondary max-w-xs text-pretty">
              No commuter snapshots pinned yet. Share the first moment from your
              ride.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {pins.slice(0, 4).map((pin) => {
              const hasFailed = Boolean(failedImages[pin.id]);
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => setSelectedPin(pin)}
                  className="group text-left bg-surface border border-outline-subtle rounded-lg p-2.5 flex flex-col gap-2 transition-colors hover:border-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <div className="w-full aspect-[4/3] rounded-md overflow-hidden bg-sky-blue/40 border border-outline-subtle">
                    {!hasFailed ? (
                      <img
                        src={pin.imageUrl}
                        alt={pin.caption}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [pin.id]: true,
                          }))
                        }
                        className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-1 p-2 text-center text-secondary">
                        <span
                          className="material-symbols-outlined text-[24px]"
                          aria-hidden="true"
                        >
                          photo_camera
                        </span>
                        <span className="font-label text-label-sm">
                          Commuter snapshot
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-1 px-0.5">
                    <p className="font-body text-body-md text-on-surface line-clamp-2">
                      {pin.caption}
                    </p>
                    <div className="flex items-center gap-1.5 font-label text-label-sm text-secondary truncate">
                      <span className="truncate">{pin.authorLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="shrink-0 tabular-nums">
                        {formatPinDate(pin.createdAt)}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <div className="pt-1 flex items-center justify-between gap-4 border-t border-outline-subtle">
          <span className="font-label text-label-sm text-secondary">
            {pins.length === 0
              ? 'Share a photo from your commute to start the pinboard'
              : `Showing the ${
                  pins.length === 1
                    ? 'most recent photo'
                    : `${pins.length} most recent photos`
                } shared by commuters`}
          </span>
          <span className="font-mono text-mono-sm text-secondary tabular-nums whitespace-nowrap shrink-0">
            PINBOARD
          </span>
        </div>
      </div>

      {/* Pin a Photo Modal */}
      {isComposerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/50 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pin-photo-modal-title"
        >
          <div className="w-full max-w-md bg-surface-card border border-outline-subtle rounded-xl shadow-lg p-6 md:p-7 flex flex-col gap-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-mono-sm text-secondary">
                  COMMUNITY PINBOARD
                </span>
                <h3
                  id="pin-photo-modal-title"
                  className="font-headline text-headline-md text-on-surface-card"
                >
                  Pin a Commute Snapshot
                </h3>
              </div>
              <button
                type="button"
                onClick={closeComposer}
                aria-label="Close photo upload dialog"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full text-secondary hover:bg-sky-blue hover:text-primary transition-colors"
              >
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  close
                </span>
              </button>
            </div>

            <form onSubmit={handleSubmitPin} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-card">
                  Choose Photo (JPEG, PNG, or WebP)
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="w-full rounded-md bg-surface border border-outline-subtle px-3 py-2 font-body text-body-md text-on-surface file:mr-3 file:py-1 file:px-3 file:rounded-full file:border-0 file:bg-primary file:text-on-primary file:font-label file:text-label-sm hover:file:bg-secondary"
                />
              </label>

              {photoDataUrl && (
                <div className="w-full aspect-[4/3] rounded-lg overflow-hidden border border-outline-subtle bg-surface">
                  <img
                    src={photoDataUrl}
                    alt="Selected commute photo preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-on-surface-card">
                  Short Caption
                </span>
                <input
                  type="text"
                  maxLength={140}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="e.g., Sunset from the LRT-2 platform"
                  className="w-full rounded-md bg-surface border border-outline-subtle px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-primary/50 focus:border-secondary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-on-surface-card">
                  Route or Name (optional)
                </span>
                <input
                  type="text"
                  maxLength={40}
                  value={authorLabel}
                  onChange={(e) => setAuthorLabel(e.target.value)}
                  placeholder="e.g., EDSA Bus Rider"
                  className="w-full rounded-md bg-surface border border-outline-subtle px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-primary/50 focus:border-secondary focus:outline-none"
                />
              </label>

              {formError && (
                <p
                  role="alert"
                  className="rounded-md bg-sky-blue border border-secondary px-3.5 py-2 font-body text-body-md text-primary"
                >
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={closeComposer}
                  className="px-4 py-2 rounded-full bg-surface border border-outline-subtle text-on-surface font-label text-label-sm hover:bg-sky-blue transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-full bg-primary text-on-primary font-label text-label-sm hover:bg-secondary disabled:opacity-60 transition-colors"
                >
                  {isSubmitting ? 'Posting...' : 'Post to Pinboard'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Photo Preview Lightbox */}
      {selectedPin && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/60 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Community photo preview"
          onClick={() => setSelectedPin(null)}
        >
          <div
            className="w-full max-w-xl bg-surface-card border border-outline-subtle rounded-xl shadow-lg p-5 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 font-label text-label-sm text-secondary">
                <span>{selectedPin.authorLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {formatPinDate(selectedPin.createdAt)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPin(null)}
                aria-label="Close photo preview"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full text-secondary hover:bg-sky-blue hover:text-primary transition-colors"
              >
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  close
                </span>
              </button>
            </div>
            <div className="w-full aspect-[4/3] rounded-lg overflow-hidden bg-surface border border-outline-subtle">
              <img
                src={selectedPin.imageUrl}
                alt={selectedPin.caption}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="font-body text-body-lg text-on-surface-card">
              {selectedPin.caption}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
