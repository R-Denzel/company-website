import { useEffect, useRef, useState } from 'react';
import { ImageOff, X } from 'lucide-react';
import { STATUSES } from './data';

/** A photograph that degrades to a soft panel if it can't be loaded. */
export const SafeImage = ({ photo, width, className = '', eager = false }) => {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span role="img" aria-label={photo.alt} className={`flex items-center justify-center bg-gradient-to-br from-brand-pale to-mist text-brand-deep ${className}`}>
        <ImageOff aria-hidden="true" className="h-6 w-6 opacity-60" />
      </span>
    );
  }
  return <img src={photo.src(width)} alt={photo.alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(true)} className={`object-cover ${className}`} />;
};

export const StatusPill = ({ status }) => (
  <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-semibold ${STATUSES[status].tone}`}>{STATUSES[status].label}</span>
);

export const Avatar = ({ name, className = 'h-10 w-10 text-sm' }) => (
  <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full bg-brand-pale font-semibold text-brand-deep ${className}`}>
    {name.split(' ').map((part) => part[0]).slice(0, 2).join('')}
  </span>
);

export const Card = ({ children, className = '', ...props }) => (
  <div className={`rounded-2xl border border-line bg-paper p-5 shadow-[0_18px_40px_-32px_rgba(9,4,37,0.35)] ${className}`} {...props}>{children}</div>
);

export const primaryButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-paper transition-colors hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-40';
export const quietButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line bg-paper px-5 text-sm font-semibold text-ink transition-colors hover:border-ink disabled:opacity-40';
export const input = 'mt-1.5 h-12 w-full rounded-xl border border-line bg-paper px-4 text-base text-ink outline-none focus:border-brand-deep sm:text-sm';

/** A modal on the native dialog element, which brings focus trapping and Escape with it. */
export const Modal = ({ title, onClose, children }) => {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      data-lenis-prevent
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => event.target === ref.current && onClose()}
      className="m-auto max-h-[90dvh] w-[min(32rem,calc(100vw-1.5rem))] overflow-y-auto rounded-3xl border border-line bg-mist p-0 text-ink backdrop:bg-ink/50"
    >
      <div className="p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-elegant text-2xl font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full hover:bg-brand-pale">
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
};
