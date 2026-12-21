import React from 'react';
import { PropId } from '../types/app';

interface ScenePropSvgProps {
  propId: PropId;
  opened?: boolean;
  className?: string;
}

export const ScenePropSvg: React.FC<ScenePropSvgProps> = ({
  propId,
  opened = false,
  className = 'w-14 h-14',
}) => {
  switch (propId) {
    case 'mystery-box':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          {/* Shadow */}
          <ellipse cx="40" cy="69" rx="22" ry="5" fill="#594A3C" opacity="0.2" />
          {/* Rainbow mist burst when opened */}
          {opened && (
            <g>
              <circle cx="28" cy="24" r="10" fill="#FF8A7A" opacity="0.82" />
              <circle cx="40" cy="17" r="11" fill="#FFE066" opacity="0.85" />
              <circle cx="52" cy="24" r="10" fill="#81D4FA" opacity="0.85" />
              <circle cx="34" cy="30" r="8" fill="#A7F3D0" opacity="0.82" />
              <circle cx="47" cy="29" r="8" fill="#C4B5FD" opacity="0.85" />
              <polygon points="40,4 42,10 48,11 43,14 45,20 40,16 35,20 37,14 32,11 38,10" fill="#FFE066" stroke="#7A5911" strokeWidth="1.2" />
            </g>
          )}
          {/* Box body */}
          <rect x="19" y="37" width="42" height="30" rx="5" fill="#F6C978" stroke="#594A3C" strokeWidth="3" />
          {/* Vertical ribbon */}
          <rect x="35" y="37" width="10" height="30" fill="#E87968" stroke="#594A3C" strokeWidth="2" />
          {/* Horizontal ribbon */}
          <rect x="19" y="48" width="42" height="8" fill="#E87968" stroke="#594A3C" strokeWidth="2" />
          {/* Lid */}
          <g transform={opened ? 'rotate(-28 20 37) translate(-4 -10)' : undefined}>
            <rect x="15" y="29" width="50" height="11" rx="4" fill="#FFE066" stroke="#594A3C" strokeWidth="3" />
            <rect x="35" y="29" width="10" height="11" fill="#E87968" stroke="#594A3C" strokeWidth="2" />
            {/* Bow */}
            <path d="M40 29 C30 16, 22 25, 34 29 Z" fill="#E87968" stroke="#594A3C" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M40 29 C50 16, 58 25, 46 29 Z" fill="#E87968" stroke="#594A3C" strokeWidth="2.4" strokeLinejoin="round" />
            <circle cx="40" cy="28" r="3.5" fill="#FFF3D6" stroke="#594A3C" strokeWidth="2" />
          </g>
          {!opened && (
            <text x="40" y="59" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFDF8">?</text>
          )}
        </svg>
      );

    case 'helium-balloon':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M40 44 C38 54, 44 62, 39 74" fill="none" stroke="#594A3C" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="40" cy="25" rx="18" ry="20" fill="#FF9E8E" stroke="#594A3C" strokeWidth="3" />
          <ellipse cx="33" cy="18" rx="4.5" ry="7" transform="rotate(-18 33 18)" fill="#FFFDF8" opacity="0.65" />
          <polygon points="36,44 44,44 40,50" fill="#E87968" stroke="#594A3C" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="52" cy="16" r="2.2" fill="#FFE066" />
          <circle cx="24" cy="30" r="2" fill="#81D4FA" />
        </svg>
      );

    case 'trampoline':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="64" rx="28" ry="6" fill="#594A3C" opacity="0.18" />
          {/* Legs */}
          <line x1="20" y1="48" x2="17" y2="63" stroke="#594A3C" strokeWidth="4" strokeLinecap="round" />
          <line x1="60" y1="48" x2="63" y2="63" stroke="#594A3C" strokeWidth="4" strokeLinecap="round" />
          <line x1="40" y1="53" x2="40" y2="66" stroke="#594A3C" strokeWidth="4" strokeLinecap="round" />
          {/* Frame pad */}
          <ellipse cx="40" cy="46" rx="29" ry="11" fill="#E87968" stroke="#594A3C" strokeWidth="3" />
          {/* Bounce mat */}
          <ellipse cx="40" cy="44" rx="21" ry="7.5" fill="#495464" stroke="#594A3C" strokeWidth="2.2" />
          <path d="M29 44 Q40 48 51 44" fill="none" stroke="#81D4FA" strokeWidth="2" strokeLinecap="round" />
          {/* Spring chevrons */}
          <path d="M35 28 L40 22 L45 28" fill="none" stroke="#F6C978" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M37 35 L40 31 L43 35" fill="none" stroke="#F6C978" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'disco-ball':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <line x1="40" y1="0" x2="40" y2="20" stroke="#594A3C" strokeWidth="3" />
          {/* Light beams */}
          <path d="M24 38 L4 58" stroke="#FFE066" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          <path d="M56 38 L76 58" stroke="#81D4FA" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          <path d="M40 58 L40 76" stroke="#FF9E8E" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          {/* Ball */}
          <circle cx="40" cy="39" r="20" fill="#E2E8F0" stroke="#594A3C" strokeWidth="3" />
          <path d="M21 34 H59 M21 44 H59 M40 19 V59" stroke="#64748B" strokeWidth="1.8" />
          <ellipse cx="40" cy="39" rx="11" ry="20" fill="none" stroke="#64748B" strokeWidth="1.8" />
          {/* Sparkle tiles */}
          <rect x="31" y="25" width="7" height="7" rx="1" fill="#FFFFFF" opacity="0.9" />
          <rect x="42" y="35" width="7" height="7" rx="1" fill="#BAE6FD" opacity="0.9" />
          <rect x="29" y="45" width="7" height="7" rx="1" fill="#FDE68A" opacity="0.9" />
          <rect x="43" y="25" width="6" height="6" rx="1" fill="#FBCFE8" opacity="0.9" />
        </svg>
      );

    case 'matcha-tub':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          {/* Steam wisps */}
          <path d="M28 24 C25 18, 31 15, 28 9" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
          <path d="M40 20 C37 14, 43 11, 40 5" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
          <path d="M52 24 C49 18, 55 15, 52 9" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
          <ellipse cx="40" cy="67" rx="26" ry="5" fill="#594A3C" opacity="0.2" />
          {/* Wooden tub body */}
          <path d="M13 38 L18 62 Q40 69 62 62 L67 38 Z" fill="#C79A70" stroke="#594A3C" strokeWidth="3" strokeLinejoin="round" />
          {/* Metal hoop bands */}
          <path d="M15 48 Q40 54 65 48" fill="none" stroke="#7A5911" strokeWidth="3" />
          <path d="M17 57 Q40 63 63 57" fill="none" stroke="#7A5911" strokeWidth="2.5" />
          {/* Matcha water surface */}
          <ellipse cx="40" cy="38" rx="27" ry="9" fill="#95C6A4" stroke="#594A3C" strokeWidth="3" />
          <ellipse cx="34" cy="38" rx="8" ry="2.5" fill="#DCFCE7" opacity="0.65" />
          {/* Floating yuzu citrus */}
          <circle cx="51" cy="37" r="4.5" fill="#FFE066" stroke="#7A5911" strokeWidth="1.5" />
          <circle cx="51" cy="35" r="1.2" fill="#366849" />
        </svg>
      );

    case 'banana-pinata':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <line x1="40" y1="0" x2="40" y2="18" stroke="#594A3C" strokeWidth="2.8" />
          {/* Confetti bursts when opened */}
          {opened && (
            <g>
              <circle cx="18" cy="52" r="4" fill="#FFE066" stroke="#7A5911" strokeWidth="1.2" />
              <circle cx="62" cy="50" r="4" fill="#FF9E8E" stroke="#594A3C" strokeWidth="1.2" />
              <rect x="26" y="61" width="7" height="4" rx="1" transform="rotate(-18 26 61)" fill="#81D4FA" />
              <rect x="49" y="63" width="7" height="4" rx="1" transform="rotate(20 49 63)" fill="#95C6A4" />
              <polygon points="40,56 42,61 48,62 43,65 45,71 40,67 35,71 37,65 32,62 38,61" fill="#FFE066" stroke="#7A5911" strokeWidth="1" />
            </g>
          )}
          {/* Banana-shaped striped piñata */}
          <g transform={opened ? 'rotate(12 40 34)' : undefined}>
            <path
              d="M17 47 C26 57, 52 50, 58 21 C59 17, 54 15, 51 19 C45 34, 33 41, 19 41 C15 41.5, 14 44.5, 17 47 Z"
              fill="#FFE066"
              stroke="#594A3C"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path d="M27 42 Q28 49 26 51" stroke="#E87968" strokeWidth="4" strokeLinecap="round" opacity="0.9" />
            <path d="M38 38 Q41 44 40 47" stroke="#81D4FA" strokeWidth="4" strokeLinecap="round" opacity="0.9" />
            <path d="M47 30 Q51 34 51 37" stroke="#95C6A4" strokeWidth="4" strokeLinecap="round" opacity="0.9" />
            {/* Tassels */}
            <line x1="22" y1="50" x2="20" y2="57" stroke="#E87968" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="35" y1="49" x2="34" y2="56" stroke="#C4B5FD" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'bubble-machine':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="68" rx="22" ry="4.8" fill="#594A3C" opacity="0.18" />
          {/* Machine body */}
          <rect x="20" y="38" width="38" height="28" rx="8" fill="#95C6A4" stroke="#594A3C" strokeWidth="3" />
          <rect x="25" y="43" width="14" height="10" rx="3" fill="#FFFDF8" stroke="#594A3C" strokeWidth="2" opacity="0.9" />
          <circle cx="48" cy="49" r="5" fill="#E87968" stroke="#594A3C" strokeWidth="2" />
          {/* Nozzle */}
          <rect x="55" y="40" width="9" height="11" rx="3" fill="#F6C978" stroke="#594A3C" strokeWidth="2.5" />
          {/* Floating soap bubbles */}
          <circle cx="64" cy="24" r="9" fill="#BAE6FD" stroke="#594A3C" strokeWidth="2" opacity="0.78" />
          <circle cx="61" cy="21" r="2.5" fill="#FFFFFF" opacity="0.85" />
          <circle cx="44" cy="18" r="7" fill="#FBCFE8" stroke="#594A3C" strokeWidth="1.8" opacity="0.78" />
          <circle cx="42" cy="16" r="1.8" fill="#FFFFFF" opacity="0.85" />
          <circle cx="24" cy="22" r="6" fill="#DDD6FE" stroke="#594A3C" strokeWidth="1.8" opacity="0.8" />
          <circle cx="52" cy="30" r="4.5" fill="#FEF08A" stroke="#594A3C" strokeWidth="1.6" opacity="0.82" />
        </svg>
      );

    case 'campfire':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="65" rx="28" ry="7" fill="#FDE68A" opacity="0.55" />
          {/* Warm outer & inner flames */}
          <path
            d="M40 13 C52 28, 59 41, 51 54 C46 60, 34 60, 29 54 C21 41, 28 28, 40 13 Z"
            fill="#F97316"
            stroke="#594A3C"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M40 27 C47 36, 50 45, 45 53 C42 56, 38 56, 35 53 C30 45, 33 36, 40 27 Z"
            fill="#FFE066"
          />
          {/* Sparks */}
          <circle cx="28" cy="18" r="2.2" fill="#FFE066" />
          <circle cx="54" cy="22" r="2" fill="#FF9E8E" />
          <circle cx="44" cy="8" r="2" fill="#F97316" />
          {/* Crossed wooden logs */}
          <rect x="16" y="54" width="48" height="9" rx="4.5" transform="rotate(-11 40 58)" fill="#9E6F4E" stroke="#594A3C" strokeWidth="2.6" />
          <rect x="16" y="54" width="48" height="9" rx="4.5" transform="rotate(11 40 58)" fill="#B8845E" stroke="#594A3C" strokeWidth="2.6" />
          {/* Cozy river stones */}
          <ellipse cx="22" cy="66" rx="7" ry="4.5" fill="#CBD5E1" stroke="#594A3C" strokeWidth="2.2" />
          <ellipse cx="36" cy="68" rx="7.5" ry="4.5" fill="#94A3B8" stroke="#594A3C" strokeWidth="2.2" />
          <ellipse cx="52" cy="67" rx="7.5" ry="4.5" fill="#CBD5E1" stroke="#594A3C" strokeWidth="2.2" />
        </svg>
      );

    case 'hamster-wheel':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="69" rx="25" ry="5" fill="#594A3C" opacity="0.18" />
          {/* Stand base */}
          <path d="M22 67 L40 40 L58 67" fill="none" stroke="#594A3C" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="16" y="64" width="48" height="7" rx="3.5" fill="#C79A70" stroke="#594A3C" strokeWidth="2.6" />
          {/* Wheel outer rim */}
          <circle cx="40" cy="37" r="24" fill="#F6C978" stroke="#594A3C" strokeWidth="3" />
          <circle cx="40" cy="37" r="18" fill="#FFF8EC" stroke="#594A3C" strokeWidth="2.4" />
          {/* Spokes */}
          <line x1="40" y1="19" x2="40" y2="55" stroke="#D97706" strokeWidth="2.4" />
          <line x1="22" y1="37" x2="58" y2="37" stroke="#D97706" strokeWidth="2.4" />
          <line x1="27" y1="24" x2="53" y2="50" stroke="#D97706" strokeWidth="2.2" />
          <line x1="53" y1="24" x2="27" y2="50" stroke="#D97706" strokeWidth="2.2" />
          {/* Hub */}
          <circle cx="40" cy="37" r="5" fill="#E87968" stroke="#594A3C" strokeWidth="2.2" />
          {/* Speed motion swoosh */}
          <path d="M12 24 C10 31, 10 42, 13 48" fill="none" stroke="#81D4FA" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M68 24 C70 31, 70 42, 67 48" fill="none" stroke="#81D4FA" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    case 'coin-magnet':
    default:
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="68" rx="18" ry="4.5" fill="#594A3C" opacity="0.18" />
          {/* Horseshoe magnet */}
          <path
            d="M22 22 V44 C22 57, 58 57, 58 44 V22 H46 V44 C46 49, 34 49, 34 44 V22 Z"
            fill="#E87968"
            stroke="#594A3C"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Silver tips */}
          <rect x="22" y="20" width="12" height="10" rx="1.5" fill="#E2E8F0" stroke="#594A3C" strokeWidth="2.6" />
          <rect x="46" y="20" width="12" height="10" rx="1.5" fill="#E2E8F0" stroke="#594A3C" strokeWidth="2.6" />
          {/* Attracted gold coins */}
          <circle cx="28" cy="11" r="5" fill="#FFE066" stroke="#7A5911" strokeWidth="2" />
          <circle cx="52" cy="12" r="5" fill="#FFE066" stroke="#7A5911" strokeWidth="2" />
          <circle cx="40" cy="7" r="4.2" fill="#F6C978" stroke="#7A5911" strokeWidth="1.8" />
        </svg>
      );
  }
};
