// ArrowBackButton.jsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import IconHover from '@/components/animations/IconHover';
import { useRouter, usePathname } from 'next/navigation';

const NavBackArrow = ({ color = 'var(--text-primary, black)', fontSize = '16px', bold = false }) => (
  <span
    className="flex items-center"
    style={{
      letterSpacing: 'normal',
      fontWeight: bold ? 700 : 400,
      transition: 'font-weight 0.12s ease',
      background: 'transparent',
    }}
  >
    {/* removed the negative margin that was collapsing the arrows */}
    <span style={{ fontSize, color, transition: 'transform 0.2s ease' }}>&#8592;</span>
    <span style={{ fontSize, color, transition: 'transform 0.2s ease' }}>&#8592;</span>
    <span style={{ fontSize, color, transition: 'transform 0.2s ease' }}>&#8592;</span>
  </span>
);

/**
 * @param {object} props
 * @param {string} [props.to]   Explicit destination. Pass it when the arrow must
 *   land on a known list (a form's collection) instead of the parent URL
 *   segment: /manager/about/<id>/edit would otherwise go to /manager/about/<id>.
 * @param {Function} [props.onBack]
 * @param {object} [props.style]
 */
const ArrowBackButton = ({ onBack, style, to }) => {
  const router = useRouter();
  const pathname = usePathname();
  // Icon-only control: bold + shake on hover, never an underline.
  const [hovered, setHovered] = useState(false);

  if (pathname === '/') return null;

  // The control goes UP one segment, not back in history, so its name should say
  // where it lands ("Back to artworks") instead of a generic "Go back".
  const segments = (pathname || '').split('/').filter(Boolean);
  const target = to || (segments.length > 1 ? '/' + segments.slice(0, -1).join('/') : '/');
  const targetName = target.split('/').filter(Boolean).pop() || 'home';
  const backLabel = 'Back to ' + targetName.replace(/-/g, ' ');

  const handleBackClick = () => {
    if (!pathname || pathname === '/') return;
    router.push(target);
  };

  const finalOnBack = onBack || handleBackClick;

  const clickHandler = (e) => {
    e.stopPropagation();
    finalOnBack();
  };

  return (
    <div style={{ background: 'transparent', ...style }}>
      <motion.button
        onClick={clickHandler}
        className="flex items-center justify-center rounded-sm select-none cursor-pointer"
        style={{
          width: 48,
          height: 48,
          backgroundColor: 'transparent',
          WebkitTapHighlightColor: 'transparent',
          touchAction: 'manipulation',
          userSelect: 'none',
        }}
        initial={{ scale: 1 }}
        whileTap={{ scale: 0.92 }}
        transition={{ duration: 0.08 }} // instant feedback
        aria-label={backLabel}
        data-no-gs-hover=""
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
      >
        <IconHover hovered={hovered} className="arrows-container">
          <NavBackArrow color="var(--text-primary, black)" fontSize="14px" bold={hovered} />
        </IconHover>
      </motion.button>
    </div>
  );
};

export default ArrowBackButton;