import { useState } from 'react';
import { Check, Plus } from 'lucide-react';

// Matches the media query in index.css that lays the tile out for hovering.
const HOVER_LAYOUT = '(hover: hover) and (pointer: fine)';

/**
 * One consultancy discipline. With a mouse, hovering reveals its services in place of
 * the introduction (the two share one grid cell, so the card never changes size).
 * On touch screens a tap opens the list below the introduction and a second tap closes it.
 * Keyboard users toggle it with Enter or Space. Layout rules live in `.tile-body` (index.css).
 */
const ConsultancyTile = ({ area, index }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const isExpanded = isOpen || isHovered;
  const Icon = area.icon;
  const panelId = `consultancy-${area.id}-services`;

  // Hover already shows the list to a mouse user, so their click changes nothing.
  // Taps and keyboard presses (detail 0) toggle it.
  const handleClick = (event) => {
    if (isHovered && event.detail > 0) return;
    setIsOpen((open) => !open);
  };

  return (
    <article
      data-expanded={isExpanded}
      onPointerEnter={(event) => event.pointerType === 'mouse' && window.matchMedia(HOVER_LAYOUT).matches && setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      className="group relative flex h-full flex-col rounded-xl border border-line bg-paper p-6 transition-[border-color,box-shadow,transform] duration-500 ease-soft has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-deep has-[:focus-visible]:ring-offset-2 data-[expanded=true]:-translate-y-1 data-[expanded=true]:border-brand-deep/35 data-[expanded=true]:shadow-[0_24px_48px_-28px_rgb(9_4_37_/_0.45)] sm:p-7"
    >
      {/* A short streak of the logo's light along the top edge when open. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-7 top-0 h-px origin-left scale-x-0 bg-gradient-to-r from-brand-glow via-brand to-brand-light transition-transform duration-700 ease-soft group-data-[expanded=true]:scale-x-100"
      />

      <div className="flex items-start justify-between gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand-pale text-brand-deep transition-colors duration-500 ease-soft group-data-[expanded=true]:bg-ink group-data-[expanded=true]:text-brand-light">
          <Icon aria-hidden="true" className="h-6 w-6" strokeWidth={1.6} />
        </span>
        <span aria-hidden="true" className="font-display text-sm font-medium tabular-nums text-muted">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>

      <h3 className="mt-7 text-subheading">
        {/* The button stretches over the whole card, so any tap on it toggles the list. */}
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-controls={panelId}
          onClick={handleClick}
          className="text-left outline-none after:absolute after:inset-0 after:rounded-xl after:content-['']"
        >
          {area.name}
        </button>
      </h3>

      <div className="tile-body mt-3">
        <p className="tile-intro text-muted">{area.description}</p>
        <div id={panelId} className="tile-services" aria-hidden={!isExpanded}>
          <div>
            <p className="sr-only">Services offered:</p>
            <ul className="space-y-2.5 pt-1">
              {area.services.map((service) => (
                <li key={service} className="flex gap-3 text-[15px] leading-snug text-ink">
                  <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand-deep" strokeWidth={2.2} />
                  {service}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <span aria-hidden="true" className="mt-auto flex items-center gap-2 pt-6 text-sm font-medium text-brand-deep">
        <Plus className="h-4 w-4 transition-transform duration-500 ease-soft group-data-[expanded=true]:rotate-45" />
        {isExpanded ? `${area.services.length} services` : 'View services'}
      </span>
    </article>
  );
};

export default ConsultancyTile;
