import React from 'react';
import { CostumeId, MonkeyDefinition } from '../types/app';

export type MonkeyMood =
  | 'happy'
  | 'wink'
  | 'starry'
  | 'sleepy'
  | 'chewing'
  | 'love'
  | 'greedy'
  | 'surprised'
  | 'dizzy'
  | 'crying'
  | 'panic';

export type MonkeyAction =
  | 'none'
  | 'jump'
  | 'dance'
  | 'spin'
  | 'wave'
  | 'nap'
  | 'stretch'
  | 'fall'
  | 'pat-butt'
  | 'cry'
  | 'roll'
  | 'sit-dazed'
  | 'float'
  | 'soak';

interface MonkeySvgProps {
  monkey: MonkeyDefinition;
  outfitStage: number; // -1 = silhouette/locked, 0..5 = deposit progression for ALL costumes
  costumeId?: CostumeId;
  panicMode?: boolean;
  isDragged?: boolean;
  isRainbow?: boolean;
  mood?: MonkeyMood;
  action?: MonkeyAction;
  className?: string;
}

function getSleevePalette(
  costume: CostumeId,
  fur: string,
  stroke: string,
  hasStage2: boolean,
  hasStage3: boolean,
): { fill: string; stroke: string; wideKimono?: boolean } {
  if (!hasStage2) {
    return { fill: fur, stroke };
  }
  switch (costume) {
    case 'hawaii':
      return { fill: '#FF8A7A', stroke: '#8C3B30' };
    case 'chef':
      return { fill: '#FFFFFF', stroke: '#94A3B8' };
    case 'detective':
      return hasStage3
        ? { fill: '#D9B98E', stroke: '#6E5332' }
        : { fill: '#EFE3D0', stroke: '#8C704D' };
    case 'pirate':
      return hasStage3
        ? { fill: '#D95B50', stroke: '#6E2620' }
        : { fill: '#FFFFFF', stroke: '#64748B' };
    case 'explorer':
      return hasStage3
        ? { fill: '#6FA382', stroke: '#365C44' }
        : { fill: '#A3C9B1', stroke: '#365C44' };
    case 'kimono':
      return hasStage3
        ? { fill: '#F8B4C4', stroke: '#8C3B4E', wideKimono: true }
        : { fill: '#A8D0E6', stroke: '#4A6FA5' };
    case 'wizard':
      return hasStage3
        ? { fill: '#3E4B7A', stroke: '#262F54' }
        : { fill: '#4E5D94', stroke: '#2B355E' };
    case 'ninja':
      return { fill: '#3A4664', stroke: '#1E2538' };
    case 'astronaut':
      return { fill: '#F8FAFC', stroke: '#64748B' };
    case 'royal':
      return hasStage3
        ? { fill: '#9E364A', stroke: '#5C1E2B' }
        : { fill: '#B84A5E', stroke: '#5C1E2B' };
    case 'business':
    default:
      if (hasStage3) return { fill: '#495464', stroke: '#2F3640' };
      return { fill: '#FFFFFF', stroke: '#94A3B8' };
  }
}

export const MonkeySvg: React.FC<MonkeySvgProps> = ({
  monkey,
  outfitStage,
  costumeId = 'business',
  panicMode = false,
  isDragged = false,
  isRainbow = false,
  mood = 'happy',
  action = 'none',
  className = 'w-full h-auto drop-shadow-md',
}) => {
  const isSilhouette = outfitStage < 0;
  const activeCostume: CostumeId = isSilhouette || panicMode ? 'business' : costumeId;
  const isCustomCostume = activeCostume !== 'business';

  const effectiveStage = panicMode ? 0 : Math.max(0, outfitStage);
  const resolvedMood: MonkeyMood = panicMode
    ? 'panic'
    : isDragged
      ? 'surprised'
      : mood;

  // Unified 5-stage visual unlock progression for ALL 11 costumes (business + 10 custom)
  const hasStage1 = !isSilhouette && effectiveStage >= 1; // 褲子 / 下著 / 鞋靴
  const hasStage2 = !isSilhouette && effectiveStage >= 2; // 衣服 / 上衣
  const hasStage3 = !isSilhouette && effectiveStage >= 3; // 外套 / 披風 / 主件裝飾
  const hasStage4 = !isSilhouette && effectiveStage >= 4; // 領帶 / 頭飾 / 帽子 / 頭盔
  const hasStage5 = !isSilhouette && effectiveStage >= 5; // 手持道具 / 公事包

  const hasPants = !isCustomCostume && hasStage1;
  const hasShirt = !isCustomCostume && hasStage2;
  const hasBlazer = !isCustomCostume && hasStage3;
  const hasTie = !isCustomCostume && hasStage4;
  const hasBriefcase = !isCustomCostume && hasStage5;

  const rainbowGradId = `rainbow-fur-${monkey.id}`;
  const fur = isSilhouette
    ? '#C7BEB3'
    : isRainbow
      ? `url(#${rainbowGradId})`
      : monkey.furColor;
  const stroke = isSilhouette ? '#9A9085' : isRainbow ? '#6D28D9' : monkey.strokeColor;
  const faceMask = isSilhouette ? '#D8D0C5' : '#FFF5EA';
  const blazerFill = '#495464';
  const blazerStroke = '#2F3640';
  const pantsFill = '#3D4856';

  const sleeve = isSilhouette
    ? { fill: fur, stroke, wideKimono: false }
    : getSleevePalette(activeCostume, fur, stroke, hasStage2, hasStage3);
  const isDressedArms = hasStage2;
  const wearsGloves = activeCostume === 'astronaut' && hasStage3;

  return (
    <svg viewBox="0 -10 160 180" className={className} aria-hidden="true">
      {isRainbow && !isSilhouette && (
        <defs>
          <linearGradient id={rainbowGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF758F" />
            <stop offset="22%" stopColor="#FFB74D" />
            <stop offset="44%" stopColor="#FFE066" />
            <stop offset="66%" stopColor="#6EE7B7" />
            <stop offset="84%" stopColor="#7DD3FC" />
            <stop offset="100%" stopColor="#C4B5FD" />
          </linearGradient>
        </defs>
      )}

      {/* Ground shadow (shrinks and softens when lifted/dragged/floating) */}
      <ellipse
        cx="80"
        cy="158"
        rx={isDragged || action === 'float' ? 24 : 33}
        ry={isDragged || action === 'float' ? 4 : 6}
        fill="#594A3C"
        opacity={isDragged || action === 'float' ? 0.08 : 0.15}
      />

      {/* Rainbow aura sparkles */}
      {isRainbow && !isSilhouette && (
        <g opacity="0.88">
          <ellipse cx="80" cy="78" rx="54" ry="56" fill="none" stroke={`url(#${rainbowGradId})`} strokeWidth="4" strokeDasharray="8 6" />
          <polygon points="25,30 27,35 32,36 27,38 25,43 23,38 18,36 23,35" fill="#FFE066" />
          <polygon points="136,36 138,40 142,41 138,43 136,47 134,43 130,41 134,40" fill="#7DD3FC" />
          <circle cx="132" cy="112" r="3" fill="#FF758F" />
          <circle cx="24" cy="108" r="2.8" fill="#6EE7B7" />
        </g>
      )}

      {/* LAYER 1 (Back): Capes / Oxygen backpack (Stage 3+) */}
      {activeCostume === 'wizard' && hasStage3 && (
        <path
          d="M52 94 L38 144 Q80 150 122 144 L108 94 Z"
          fill="#3E4B7A"
          stroke="#262F54"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      )}
      {activeCostume === 'royal' && hasStage3 && (
        <path
          d="M50 93 L35 145 Q80 152 125 145 L110 93 Z"
          fill="#9E364A"
          stroke="#5C1E2B"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      )}
      {activeCostume === 'astronaut' && hasStage3 && (
        <rect
          x="45"
          y="88"
          width="70"
          height="36"
          rx="10"
          fill="#E2E8F0"
          stroke="#64748B"
          strokeWidth="2.5"
        />
      )}

      <path
        d="M64 124 C24 128, 16 98, 31 94 C39 92, 42 103, 35 106"
        fill="none"
        stroke={stroke}
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M64 124 C24 128, 16 98, 31 94 C39 92, 42 103, 35 106"
        fill="none"
        stroke={fur}
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* LAYER 2 (Back): Arms rooted behind the torso */}
      {isDragged || action === 'jump' || action === 'dance' || action === 'fall' || action === 'float' ? (
        <g>
          <path
            d="M60 100 C42 86, 30 68, 38 60 C44 54, 54 66, 62 88"
            fill={sleeve.fill}
            stroke={sleeve.stroke}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <circle cx="38" cy="60" r="6" fill={wearsGloves ? '#FFFFFF' : fur} stroke={stroke} strokeWidth="2.5" />
          <path
            d="M100 100 C118 86, 130 68, 122 60 C116 54, 106 66, 98 88"
            fill={sleeve.fill}
            stroke={sleeve.stroke}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <circle cx="122" cy="60" r="6" fill={wearsGloves ? '#FFFFFF' : fur} stroke={stroke} strokeWidth="2.5" />
        </g>
      ) : action === 'pat-butt' ? (
        <g>
          <path
            d="M60 105 C45 112, 43 130, 56 135"
            fill="none"
            stroke={sleeve.stroke}
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M60 105 C45 112, 43 130, 56 135"
            fill="none"
            stroke={sleeve.fill}
            strokeWidth="9.5"
            strokeLinecap="round"
          />
          <circle cx="57" cy="136" r="6.5" fill={wearsGloves ? '#FFFFFF' : fur} stroke={stroke} strokeWidth="2.5" />
          <path
            d="M100 105 C115 112, 117 130, 104 135"
            fill="none"
            stroke={sleeve.stroke}
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M100 105 C115 112, 117 130, 104 135"
            fill="none"
            stroke={sleeve.fill}
            strokeWidth="9.5"
            strokeLinecap="round"
          />
          <circle cx="103" cy="136" r="6.5" fill={wearsGloves ? '#FFFFFF' : fur} stroke={stroke} strokeWidth="2.5" />
        </g>
      ) : action === 'cry' ? (
        <g>
          <path
            d="M59 102 C44 92, 47 76, 58 75"
            fill="none"
            stroke={sleeve.stroke}
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M59 102 C44 92, 47 76, 58 75"
            fill="none"
            stroke={sleeve.fill}
            strokeWidth="9.5"
            strokeLinecap="round"
          />
          <circle cx="59" cy="75" r="6" fill={wearsGloves ? '#FFFFFF' : fur} stroke={stroke} strokeWidth="2.5" />
          <path
            d="M101 102 C116 92, 113 76, 102 75"
            fill="none"
            stroke={sleeve.stroke}
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M101 102 C116 92, 113 76, 102 75"
            fill="none"
            stroke={sleeve.fill}
            strokeWidth="9.5"
            strokeLinecap="round"
          />
          <circle cx="101" cy="75" r="6" fill={wearsGloves ? '#FFFFFF' : fur} stroke={stroke} strokeWidth="2.5" />
        </g>
      ) : action === 'wave' ? (
        <g>
          <path
            d="M60 102 C44 106, 39 119, 46 125"
            fill="none"
            stroke={sleeve.stroke}
            strokeWidth="15"
            strokeLinecap="round"
          />
          <path
            d="M60 102 C44 106, 39 119, 46 125"
            fill="none"
            stroke={sleeve.fill}
            strokeWidth="10"
            strokeLinecap="round"
          />
          <circle cx="46" cy="126" r="6.5" fill={wearsGloves ? '#FFFFFF' : fur} stroke={stroke} strokeWidth="2.5" />

          <path
            d="M100 100 C120 84, 133 65, 125 56 C119 50, 108 64, 98 88"
            fill={sleeve.fill}
            stroke={sleeve.stroke}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <circle cx="125" cy="56" r="6.5" fill={wearsGloves ? '#FFFFFF' : fur} stroke={stroke} strokeWidth="2.5" />
        </g>
      ) : isDressedArms ? (
        <g>
          {sleeve.wideKimono ? (
            <>
              <path d="M58 94 L35 110 L40 131 L58 122 Z" fill={sleeve.fill} stroke={sleeve.stroke} strokeWidth="2.8" strokeLinejoin="round" />
              <path d="M102 94 L125 110 L120 131 L102 122 Z" fill={sleeve.fill} stroke={sleeve.stroke} strokeWidth="2.8" strokeLinejoin="round" />
              <circle cx="45" cy="129" r="6" fill={fur} stroke={stroke} strokeWidth="2.5" />
              <circle cx="115" cy="129" r="6" fill={fur} stroke={stroke} strokeWidth="2.5" />
            </>
          ) : (
            <>
              <path
                d="M60 102 C44 106, 39 119, 46 125"
                fill="none"
                stroke={sleeve.stroke}
                strokeWidth="15"
                strokeLinecap="round"
              />
              <path
                d="M60 102 C44 106, 39 119, 46 125"
                fill="none"
                stroke={sleeve.fill}
                strokeWidth="10"
                strokeLinecap="round"
              />
              <circle cx="46" cy="126" r="6.5" fill={wearsGloves ? '#FFFFFF' : fur} stroke={stroke} strokeWidth="2.5" />

              <path
                d="M100 102 C116 106, 121 119, 114 125"
                fill="none"
                stroke={sleeve.stroke}
                strokeWidth="15"
                strokeLinecap="round"
              />
              <path
                d="M100 102 C116 106, 121 119, 114 125"
                fill="none"
                stroke={sleeve.fill}
                strokeWidth="10"
                strokeLinecap="round"
              />
              <circle cx="114" cy="126" r="6.5" fill={wearsGloves ? '#FFFFFF' : fur} stroke={stroke} strokeWidth="2.5" />
            </>
          )}
        </g>
      ) : (
        <g>
          <path
            d="M60 104 C43 102, 33 88, 39 78 C44 71, 53 79, 60 95"
            fill={fur}
            stroke={stroke}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path
            d="M100 104 C117 102, 127 88, 121 78 C116 71, 107 79, 100 95"
            fill={fur}
            stroke={stroke}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* LAYER 3 (Back): Legs & Footwear (Stage 1+ for ALL costumes) */}
      {isCustomCostume && hasStage1 ? (
        activeCostume === 'kimono' ? (
          <g>
            {/* Kimono skirt hem + white tabi socks & sandals */}
            <path d="M55 122 L51 144 Q80 148 109 144 L105 122 Z" fill="#A8D0E6" stroke="#4A6FA5" strokeWidth="2.5" strokeLinejoin="round" />
            <ellipse cx="66" cy="149" rx="9" ry="4.8" fill="#FFF8EE" stroke="#594A3C" strokeWidth="2" />
            <ellipse cx="94" cy="149" rx="9" ry="4.8" fill="#FFF8EE" stroke="#594A3C" strokeWidth="2" />
            <path d="M62 147 L66 151 L70 147" fill="none" stroke="#E87968" strokeWidth="2" />
            <path d="M90 147 L94 151 L98 147" fill="none" stroke="#E87968" strokeWidth="2" />
          </g>
        ) : activeCostume === 'hawaii' ? (
          <g>
            {/* Beach shorts + barefoot/sandals */}
            <rect x="60" y="126" width="15" height="14" rx="4" fill="#52B788" stroke="#2D6A4F" strokeWidth="2.3" />
            <rect x="85" y="126" width="15" height="14" rx="4" fill="#52B788" stroke="#2D6A4F" strokeWidth="2.3" />
            <path d="M63 139 L60 149 C58 153, 67 154, 71 149 L73 139" fill={fur} stroke={stroke} strokeWidth="2.8" />
            <path d="M97 139 L100 149 C102 153, 93 154, 89 149 L87 139" fill={fur} stroke={stroke} strokeWidth="2.8" />
            <ellipse cx="65.5" cy="151" rx="8.5" ry="3.5" fill="#F6C978" stroke="#7A5911" strokeWidth="1.8" />
            <ellipse cx="94.5" cy="151" rx="8.5" ry="3.5" fill="#F6C978" stroke="#7A5911" strokeWidth="1.8" />
          </g>
        ) : (
          <g>
            {/* Styled costume pants & boots */}
            {(() => {
              const legColors: Record<string, { leg: string; shoe: string; ls: string }> = {
                chef: { leg: '#CBD5E1', shoe: '#475569', ls: '#475569' },
                detective: { leg: '#7C5D41', shoe: '#4A3728', ls: '#4A3728' },
                pirate: { leg: '#334155', shoe: '#4A3728', ls: '#1E293B' },
                explorer: { leg: '#5C4D42', shoe: '#8C5E3C', ls: '#3B2F27' },
                wizard: { leg: '#344170', shoe: '#7A5911', ls: '#222B4D' },
                ninja: { leg: '#2D3752', shoe: '#1E2538', ls: '#1A2030' },
                astronaut: { leg: '#F1F5F9', shoe: '#F28B50', ls: '#64748B' },
                royal: { leg: '#475569', shoe: '#7A5911', ls: '#293241' },
              };
              const cfg = legColors[activeCostume] || { leg: pantsFill, shoe: '#594A3C', ls: stroke };
              return (
                <>
                  <rect x="61" y="128" width="14" height="20" rx="5" fill={cfg.leg} stroke={cfg.ls} strokeWidth="2.5" />
                  <rect x="85" y="128" width="14" height="20" rx="5" fill={cfg.leg} stroke={cfg.ls} strokeWidth="2.5" />
                  <ellipse cx="66" cy="150" rx="9.5" ry="5.2" fill={cfg.shoe} stroke={cfg.ls} strokeWidth="1.8" />
                  <ellipse cx="94" cy="150" rx="9.5" ry="5.2" fill={cfg.shoe} stroke={cfg.ls} strokeWidth="1.8" />
                </>
              );
            })()}
          </g>
        )
      ) : hasPants ? (
        <g>
          <rect x="61" y="128" width="14" height="20" rx="5" fill={pantsFill} stroke={stroke} strokeWidth="2.5" />
          <rect x="85" y="128" width="14" height="20" rx="5" fill={pantsFill} stroke={stroke} strokeWidth="2.5" />
          <ellipse cx="66" cy="150" rx="9" ry="5" fill="#594A3C" />
          <ellipse cx="94" cy="150" rx="9" ry="5" fill="#594A3C" />
        </g>
      ) : (
        <g>
          <path
            d="M64 129 L59 149 C57 153, 67 154, 71 149 L74 131"
            fill={fur}
            stroke={stroke}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path
            d="M96 129 L101 149 C103 153, 93 154, 89 149 L86 131"
            fill={fur}
            stroke={stroke}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* LAYER 4: Torso (cy=112, top=86, overlaps cleanly behind Head bottom=98!) */}
      <ellipse cx="80" cy="112" rx="27" ry="26" fill={fur} stroke={stroke} strokeWidth="3.5" />
      <ellipse cx="80" cy="115" rx="17" ry="17" fill={faceMask} />

      {/* DEFAULT BUSINESS SUIT PROGRESSIVE STAGES */}
      {hasPants && (
        <path
          d="M54 120 Q80 126 106 120 L103 134 Q80 140 57 134 Z"
          fill={pantsFill}
          stroke={stroke}
          strokeWidth="2.5"
        />
      )}

      {hasShirt && (
        <g>
          <path
            d="M54 98 C57 88, 103 88, 106 98 L106 123 Q80 129 54 123 Z"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="2.5"
          />
          <polygon points="68,89 80,101 73,87" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
          <polygon points="92,89 80,101 87,87" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
        </g>
      )}

      {hasBlazer && (
        <g>
          <path
            d="M53 96 C56 88, 68 88, 71 90 L79 126 L54 125 Z"
            fill={blazerFill}
            stroke={blazerStroke}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M107 96 C104 88, 92 88, 89 90 L81 126 L106 125 Z"
            fill={blazerFill}
            stroke={blazerStroke}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <polygon points="69,90 79,112 72,114 65,99" fill="#64748B" />
          <polygon points="91,90 81,112 88,114 95,99" fill="#64748B" />
        </g>
      )}

      {hasTie && (
        <g>
          <polygon
            points="76,94 84,94 86,115 80,123 74,115"
            fill={monkey.accentColor}
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <polygon points="75,92 85,92 82,99 78,99" fill={monkey.accentColor} stroke={stroke} strokeWidth="1.5" />
        </g>
      )}

      {hasBriefcase && !isDragged && (
        <g>
          <rect x="108" y="122" width="30" height="22" rx="4" fill="#B6865E" stroke="#594A3C" strokeWidth="2.5" />
          <path d="M117 122 L117 116 L129 116 L129 122" fill="none" stroke="#594A3C" strokeWidth="2.5" />
          <rect x="120" y="131" width="6" height="4" rx="1" fill="#F6C978" />
        </g>
      )}

      {/* 10 CUSTOM FULL COSTUMES — 5-Stage Progressive Pieces */}
      {activeCostume === 'hawaii' && (
        <g>
          {/* Stage 1: Beach shorts waist */}
          {hasStage1 && (
            <path d="M55 121 Q80 126 105 121 L103 133 Q80 138 57 133 Z" fill="#52B788" stroke="#2D6A4F" strokeWidth="2.3" />
          )}
          {/* Stage 2: Coral Aloha shirt */}
          {hasStage2 && (
            <g>
              <path d="M54 96 C57 88, 103 88, 106 96 L106 123 Q80 128 54 123 Z" fill="#FF8A7A" stroke="#8C3B30" strokeWidth="2.5" />
              <line x1="80" y1="94" x2="80" y2="124" stroke="#8C3B30" strokeWidth="1.8" />
              <circle cx="67" cy="109" r="5" fill="#FFF3B0" />
              <circle cx="67" cy="109" r="2" fill="#E87968" />
              <circle cx="93" cy="113" r="4.5" fill="#FFF3B0" />
              <circle cx="93" cy="113" r="1.8" fill="#52B788" />
            </g>
          )}
          {/* Stage 3: Flower lei garland */}
          {hasStage3 && (
            <g>
              <circle cx="62" cy="96" r="4.2" fill="#F6C978" stroke="#8C5E14" strokeWidth="1.3" />
              <circle cx="71" cy="99" r="4.2" fill="#FFF3F0" stroke="#8C3B30" strokeWidth="1.3" />
              <circle cx="80" cy="100" r="4.5" fill="#A8DADC" stroke="#2E6A8E" strokeWidth="1.3" />
              <circle cx="89" cy="99" r="4.2" fill="#FFF3F0" stroke="#8C3B30" strokeWidth="1.3" />
              <circle cx="98" cy="96" r="4.2" fill="#F6C978" stroke="#8C5E14" strokeWidth="1.3" />
            </g>
          )}
          {/* Stage 5: Pineapple drink prop */}
          {hasStage5 && !isDragged && (
            <g>
              <rect x="112" y="114" width="16" height="20" rx="6" fill="#F6C978" stroke="#7A5911" strokeWidth="2.2" />
              <path d="M114 120 L126 128 M126 120 L114 128" stroke="#D99B26" strokeWidth="1.5" />
              <path d="M116 114 L112 106 L120 111 L126 105 L124 114" fill="#75A985" stroke="#366849" strokeWidth="1.6" strokeLinejoin="round" />
              <path d="M122 114 L128 101" stroke="#E87968" strokeWidth="2.2" strokeLinecap="round" />
            </g>
          )}
        </g>
      )}

      {activeCostume === 'chef' && (
        <g>
          {/* Stage 1: Waist pants band */}
          {hasStage1 && (
            <path d="M55 120 Q80 126 105 120 L103 134 Q80 139 57 134 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="2.2" />
          )}
          {/* Stage 2: Crisp white double-breasted chef coat */}
          {hasStage2 && (
            <g>
              <path d="M54 96 C57 88, 103 88, 106 96 L106 128 Q80 134 54 128 Z" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2.5" />
              <circle cx="72" cy="107" r="2.2" fill="#475569" />
              <circle cx="88" cy="107" r="2.2" fill="#475569" />
              <circle cx="72" cy="116" r="2.2" fill="#475569" />
              <circle cx="88" cy="116" r="2.2" fill="#475569" />
            </g>
          )}
          {/* Stage 3: Red neckerchief + Cream baker apron */}
          {hasStage3 && (
            <g>
              <polygon points="66,91 80,103 94,91" fill="#E87968" stroke="#7D281D" strokeWidth="2" strokeLinejoin="round" />
              <path d="M57 120 Q80 125 103 120 L102 135 Q80 140 58 135 Z" fill="#FFF3D6" stroke="#B6865E" strokeWidth="2.2" />
            </g>
          )}
          {/* Stage 5: Cooking spatula prop */}
          {hasStage5 && !isDragged && (
            <g>
              <line x1="117" y1="126" x2="127" y2="104" stroke="#7A5911" strokeWidth="3.2" strokeLinecap="round" />
              <rect x="121" y="92" width="14" height="14" rx="3" transform="rotate(20 128 99)" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
            </g>
          )}
        </g>
      )}

      {activeCostume === 'detective' && (
        <g>
          {/* Stage 1: Brown trousers waist */}
          {hasStage1 && (
            <path d="M55 120 Q80 126 105 120 L103 134 Q80 139 57 134 Z" fill="#7C5D41" stroke="#4A3728" strokeWidth="2.2" />
          )}
          {/* Stage 2: Inner cream-khaki shirt */}
          {hasStage2 && (
            <path d="M55 96 C58 88, 102 88, 105 96 L105 123 Q80 128 55 123 Z" fill="#EFE3D0" stroke="#8C704D" strokeWidth="2.3" />
          )}
          {/* Stage 3: Trench coat, shoulder capelet & belt */}
          {hasStage3 && (
            <g>
              <path d="M53 96 C57 88, 103 88, 107 96 L108 135 Q80 141 52 135 Z" fill="#D9B98E" stroke="#6E5332" strokeWidth="2.5" />
              <path d="M54 96 Q80 109 106 96 Q98 88 80 88 Q62 88 54 96 Z" fill="#C7A070" stroke="#6E5332" strokeWidth="2" />
              <rect x="54" y="118" width="52" height="5.5" rx="2" fill="#8C6239" stroke="#4A3728" strokeWidth="1.8" />
              <rect x="76" y="117" width="8" height="7.5" rx="1.5" fill="#F6C978" stroke="#4A3728" strokeWidth="1.8" />
            </g>
          )}
          {/* Stage 5: Magnifying glass prop */}
          {hasStage5 && !isDragged && (
            <g>
              <line x1="114" y1="128" x2="124" y2="114" stroke="#594A3C" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="129" cy="107" r="9.5" fill="#BAE6FD" fillOpacity="0.65" stroke="#594A3C" strokeWidth="2.8" />
              <path d="M125 103 Q128 100 132 103" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
            </g>
          )}
        </g>
      )}

      {activeCostume === 'pirate' && (
        <g>
          {/* Stage 1: Navy sailor pants waist */}
          {hasStage1 && (
            <path d="M55 120 Q80 126 105 120 L103 134 Q80 139 57 134 Z" fill="#334155" stroke="#1E293B" strokeWidth="2.2" />
          )}
          {/* Stage 2: Striped sailor shirt */}
          {hasStage2 && (
            <g>
              <path d="M55 96 C58 88, 102 88, 105 96 L104 125 Q80 130 56 125 Z" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.2" />
              <line x1="57" y1="103" x2="103" y2="103" stroke="#334155" strokeWidth="3" />
              <line x1="57" y1="113" x2="103" y2="113" stroke="#334155" strokeWidth="3" />
            </g>
          )}
          {/* Stage 3: Red pirate captain coat, gold epaulets & sash */}
          {hasStage3 && (
            <g>
              <path d="M53 96 C56 88, 68 88, 72 91 L74 134 L53 132 Z" fill="#D95B50" stroke="#6E2620" strokeWidth="2.5" strokeLinejoin="round" />
              <path d="M107 96 C104 88, 92 88, 88 91 L86 134 L107 132 Z" fill="#D95B50" stroke="#6E2620" strokeWidth="2.5" strokeLinejoin="round" />
              <ellipse cx="57" cy="94" rx="7" ry="4" fill="#F6C978" stroke="#7A5911" strokeWidth="1.8" />
              <ellipse cx="103" cy="94" rx="7" ry="4" fill="#F6C978" stroke="#7A5911" strokeWidth="1.8" />
              <rect x="54" y="121" width="52" height="7" rx="2" fill="#F6C978" stroke="#7A5911" strokeWidth="2" />
            </g>
          )}
          {/* Stage 5: Brass spyglass prop */}
          {hasStage5 && !isDragged && (
            <g transform="rotate(-25 122 115)">
              <rect x="111" y="111" width="22" height="7" rx="2" fill="#F6C978" stroke="#7A5911" strokeWidth="2" />
              <rect x="128" y="109.5" width="7" height="10" rx="1.5" fill="#B6865E" stroke="#594A3C" strokeWidth="2" />
            </g>
          )}
        </g>
      )}

      {activeCostume === 'explorer' && (
        <g>
          {/* Stage 1: Explorer pants waist */}
          {hasStage1 && (
            <path d="M55 120 Q80 126 105 120 L103 134 Q80 139 57 134 Z" fill="#5C4D42" stroke="#3B2F27" strokeWidth="2.2" />
          )}
          {/* Stage 2: Mint-sage windbreaker inner top */}
          {hasStage2 && (
            <path d="M55 96 C58 88, 102 88, 105 96 L105 124 Q80 129 55 124 Z" fill="#A3C9B1" stroke="#365C44" strokeWidth="2.3" />
          )}
          {/* Stage 3: Puffy parka with fur hem & striped scarf */}
          {hasStage3 && (
            <g>
              <path d="M53 97 C57 88, 103 88, 107 97 L107 130 Q80 136 53 130 Z" fill="#6FA382" stroke="#365C44" strokeWidth="2.5" />
              <rect x="54" y="125" width="52" height="6.5" rx="3" fill="#FFF5EA" stroke="#8C7A6B" strokeWidth="1.8" />
              <line x1="80" y1="98" x2="80" y2="125" stroke="#365C44" strokeWidth="2" />
              <path d="M57 93 Q80 103 103 93 Q104 101 80 107 Q56 101 57 93 Z" fill="#F6C978" stroke="#7A5911" strokeWidth="2" />
              <rect x="82" y="99" width="10" height="18" rx="3" fill="#F6C978" stroke="#7A5911" strokeWidth="2" />
              <line x1="83" y1="108" x2="91" y2="108" stroke="#E87968" strokeWidth="3" />
            </g>
          )}
          {/* Stage 5: Trekking pole prop */}
          {hasStage5 && !isDragged && (
            <g>
              <line x1="122" y1="95" x2="118" y2="152" stroke="#594A3C" strokeWidth="3" strokeLinecap="round" />
              <rect x="118" y="92" width="9" height="5" rx="2" fill="#E87968" stroke="#594A3C" strokeWidth="1.6" />
              <circle cx="119" cy="144" r="3.5" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
            </g>
          )}
        </g>
      )}

      {activeCostume === 'kimono' && (
        <g>
          {/* Stage 1: Kimono lower skirt waist */}
          {hasStage1 && (
            <path d="M54 120 Q80 126 106 120 L104 135 Q80 140 56 135 Z" fill="#A8D0E6" stroke="#4A6FA5" strokeWidth="2.2" />
          )}
          {/* Stage 2: Pastel sky kimono top & overlapping collar */}
          {hasStage2 && (
            <g>
              <path d="M54 96 C57 88, 103 88, 106 96 L107 132 Q80 137 53 132 Z" fill="#A8D0E6" stroke="#4A6FA5" strokeWidth="2.5" />
              <path d="M64 89 L84 114 L76 114 L59 92 Z" fill="#FFFFFF" stroke="#4A6FA5" strokeWidth="1.8" />
              <path d="M96 89 L76 114 L84 114 L101 92 Z" fill="#F8B4AA" stroke="#8C3B30" strokeWidth="1.8" />
            </g>
          )}
          {/* Stage 3: Pink Obi sash & sakura motifs */}
          {hasStage3 && (
            <g>
              <rect x="54" y="114" width="52" height="12" rx="3" fill="#F2949C" stroke="#8C3B30" strokeWidth="2.2" />
              <rect x="75" y="116" width="10" height="8" rx="2" fill="#FFF3B0" stroke="#8C5E14" strokeWidth="1.6" />
              <circle cx="65" cy="105" r="3" fill="#FFE0E6" />
              <circle cx="95" cy="106" r="3" fill="#FFE0E6" />
            </g>
          )}
          {/* Stage 5: Matcha bowl prop */}
          {hasStage5 && !isDragged && (
            <g>
              <path d="M111 118 Q121 131 131 118 Z" fill="#FFF5EA" stroke="#594A3C" strokeWidth="2.2" />
              <ellipse cx="121" cy="118" rx="10" ry="3.2" fill="#95C6A4" stroke="#366849" strokeWidth="1.8" />
            </g>
          )}
        </g>
      )}

      {activeCostume === 'wizard' && (
        <g>
          {/* Stage 1: Dark blue pants waist */}
          {hasStage1 && (
            <path d="M55 120 Q80 126 105 120 L103 135 Q80 140 57 135 Z" fill="#344170" stroke="#222B4D" strokeWidth="2.2" />
          )}
          {/* Stage 2: Starry midnight blue wizard robe */}
          {hasStage2 && (
            <path d="M53 96 C57 88, 103 88, 107 96 L108 136 Q80 142 52 136 Z" fill="#4E5D94" stroke="#262F54" strokeWidth="2.5" />
          )}
          {/* Stage 3: Gold shoulder collar & star motifs (cape in Layer 1) */}
          {hasStage3 && (
            <g>
              <path d="M55 95 Q80 107 105 95 Q95 88 80 88 Q65 88 55 95 Z" fill="#F6C978" stroke="#7A5911" strokeWidth="2" />
              <polygon points="71,111 73,115 77,116 73,117 71,121 69,117 65,116 69,115" fill="#F6C978" />
              <polygon points="90,122 92,126 96,127 92,128 90,132 88,128 84,127 88,126" fill="#F6C978" />
            </g>
          )}
          {/* Stage 5: Starry magic wand prop */}
          {hasStage5 && !isDragged && (
            <g>
              <line x1="114" y1="128" x2="128" y2="100" stroke="#7A5911" strokeWidth="3.2" strokeLinecap="round" />
              <polygon
                points="129,88 132,95 139,96 134,101 135,108 129,104 123,108 124,101 119,96 126,95"
                fill="#FFE066"
                stroke="#7A5911"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </g>
          )}
        </g>
      )}

      {activeCostume === 'ninja' && (
        <g>
          {/* Stage 1: Shinobi pants waist */}
          {hasStage1 && (
            <path d="M55 120 Q80 126 105 120 L103 133 Q80 138 57 133 Z" fill="#2D3752" stroke="#1A2030" strokeWidth="2.2" />
          )}
          {/* Stage 2: Dark navy shinobi tunic */}
          {hasStage2 && (
            <path d="M54 96 C57 88, 103 88, 106 96 L105 131 Q80 137 55 131 Z" fill="#3A4664" stroke="#1E2538" strokeWidth="2.5" />
          )}
          {/* Stage 3: Crossed chest strap, red sash & flowing red scarf */}
          {hasStage3 && (
            <g>
              <line x1="60" y1="93" x2="100" y2="124" stroke="#64748B" strokeWidth="4.5" />
              <rect x="54" y="119" width="52" height="6" rx="2" fill="#E87968" stroke="#7D281D" strokeWidth="1.8" />
              <path d="M56 93 Q80 103 104 93 Q104 101 80 106 Q56 101 56 93 Z" fill="#E87968" stroke="#7D281D" strokeWidth="2" />
              <path d="M58 96 L41 107 L47 113 L63 101 Z" fill="#E87968" stroke="#7D281D" strokeWidth="2" strokeLinejoin="round" />
            </g>
          )}
          {/* Stage 5: Kunai prop */}
          {hasStage5 && !isDragged && (
            <g>
              <polygon points="124,105 129,122 119,122" fill="#CBD5E1" stroke="#334155" strokeWidth="2" strokeLinejoin="round" />
              <line x1="124" y1="122" x2="124" y2="131" stroke="#594A3C" strokeWidth="2.5" />
              <circle cx="124" cy="133" r="3" fill="none" stroke="#594A3C" strokeWidth="2" />
            </g>
          )}
        </g>
      )}

      {activeCostume === 'astronaut' && (
        <g>
          {/* Stage 1: Spacesuit lower waist */}
          {hasStage1 && (
            <path d="M55 120 Q80 126 105 120 L103 134 Q80 139 57 134 Z" fill="#F1F5F9" stroke="#64748B" strokeWidth="2.2" />
          )}
          {/* Stage 2: White spacesuit torso & orange belt */}
          {hasStage2 && (
            <g>
              <path d="M53 96 C57 88, 103 88, 107 96 L106 132 Q80 138 54 132 Z" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.5" />
              <rect x="55" y="122" width="50" height="5.5" rx="2" fill="#F28B50" stroke="#8C4319" strokeWidth="1.8" />
            </g>
          )}
          {/* Stage 3: Chest control panel (oxygen backpack in Layer 1) */}
          {hasStage3 && (
            <g>
              <rect x="68" y="102" width="24" height="17" rx="3" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
              <circle cx="74" cy="108" r="2.2" fill="#E87968" />
              <circle cx="80" cy="108" r="2.2" fill="#F6C978" />
              <circle cx="86" cy="108" r="2.2" fill="#75A985" />
              <rect x="72" y="113" width="16" height="3" rx="1" fill="#64748B" />
            </g>
          )}
          {/* Stage 5: Banana lunar flag prop */}
          {hasStage5 && !isDragged && (
            <g>
              <line x1="119" y1="90" x2="119" y2="146" stroke="#64748B" strokeWidth="2.8" strokeLinecap="round" />
              <rect x="119" y="90" width="23" height="15" rx="2" fill="#F6C978" stroke="#7A5911" strokeWidth="2" />
              <path d="M124 100 C129 102, 136 98, 137 93" fill="none" stroke="#7A5911" strokeWidth="2" strokeLinecap="round" />
            </g>
          )}
        </g>
      )}

      {activeCostume === 'royal' && (
        <g>
          {/* Stage 1: Royal trousers waist */}
          {hasStage1 && (
            <path d="M55 120 Q80 126 105 120 L103 134 Q80 139 57 134 Z" fill="#475569" stroke="#293241" strokeWidth="2.2" />
          )}
          {/* Stage 2: Royal velvet tunic */}
          {hasStage2 && (
            <path d="M53 96 C57 88, 103 88, 107 96 L106 133 Q80 139 54 133 Z" fill="#B84A5E" stroke="#5C1E2B" strokeWidth="2.5" />
          )}
          {/* Stage 3: Fluffy ermine collar & gold royal sash (cape in Layer 1) */}
          {hasStage3 && (
            <g>
              <path d="M53 93 Q80 108 107 93 Q102 86 80 86 Q58 86 53 93 Z" fill="#FFFDF9" stroke="#8C7A6B" strokeWidth="2" />
              <circle cx="67" cy="94" r="1.5" fill="#475569" />
              <circle cx="80" cy="97" r="1.5" fill="#475569" />
              <circle cx="93" cy="94" r="1.5" fill="#475569" />
              <line x1="62" y1="97" x2="98" y2="128" stroke="#F6C978" strokeWidth="5" />
              <circle cx="80" cy="112" r="5" fill="#FFE066" stroke="#7A5911" strokeWidth="1.8" />
            </g>
          )}
          {/* Stage 5: Golden Banana Scepter prop */}
          {hasStage5 && !isDragged && (
            <g>
              <line x1="120" y1="100" x2="117" y2="148" stroke="#7A5911" strokeWidth="3.2" strokeLinecap="round" />
              <circle cx="120" cy="97" r="7.5" fill="#F6C978" stroke="#7A5911" strokeWidth="2" />
              <circle cx="120" cy="97" r="3.2" fill="#E87968" />
            </g>
          )}
        </g>
      )}

      {/* LAYER 5 (Front): Big Round Ears & Head overlapping torso seamlessly */}
      <circle cx="34" cy="64" r="14" fill={fur} stroke={stroke} strokeWidth="3.5" />
      <circle cx="34" cy="64" r="7.5" fill={isSilhouette ? '#B4ACA2' : '#F5C9B8'} />
      <circle cx="126" cy="64" r="14" fill={fur} stroke={stroke} strokeWidth="3.5" />
      <circle cx="126" cy="64" r="7.5" fill={isSilhouette ? '#B4ACA2' : '#F5C9B8'} />

      {/* Chibi Squished Head */}
      <ellipse cx="80" cy="64" rx="41" ry="34" fill={fur} stroke={stroke} strokeWidth="3.5" />

      {/* Fluffy Hair Swirl */}
      <path
        d="M72 31 C70 18, 84 18, 86 30 C90 24, 96 28, 92 34"
        fill={fur}
        stroke={stroke}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Heart-shaped Cream Face Mask */}
      <path
        d="M46 64 C46 44, 68 44, 80 54 C92 44, 114 44, 114 64 C114 84, 98 95, 80 95 C62 95, 46 84, 46 64 Z"
        fill={faceMask}
      />

      {/* LAYER 6: Facial Expressions */}
      {isSilhouette ? (
        <g opacity="0.45">
          <circle cx="63" cy="63" r="5" fill="#78716C" />
          <circle cx="97" cy="63" r="5" fill="#78716C" />
          <path d="M72 78 Q80 82 88 78" fill="none" stroke="#78716C" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      ) : resolvedMood === 'dizzy' ? (
        <g>
          <circle cx="63" cy="63" r="8" fill="#FFFFFF" stroke={stroke} strokeWidth="2.2" />
          <path d="M59 59 L67 67 M67 59 L59 67" stroke="#4A3728" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="97" cy="63" r="8" fill="#FFFFFF" stroke={stroke} strokeWidth="2.2" />
          <path d="M93 59 L101 67 M101 59 L93 67" stroke="#4A3728" strokeWidth="2.6" strokeLinecap="round" />
          <ellipse cx="52" cy="74" rx="6" ry="3.8" fill="#E87968" opacity="0.5" />
          <ellipse cx="108" cy="74" rx="6" ry="3.8" fill="#E87968" opacity="0.5" />
          <path d="M71 80 Q75 76 80 80 Q85 84 89 80" fill="none" stroke="#4A3728" strokeWidth="2.6" strokeLinecap="round" />
          <polygon points="48,30 50,34 54,35 50,36 48,40 46,36 42,35 46,34" fill="#F6C978" stroke="#7A5911" strokeWidth="1" />
          <polygon points="113,28 115,32 119,33 115,34 113,38 111,34 107,33 111,32" fill="#F6C978" stroke="#7A5911" strokeWidth="1" />
        </g>
      ) : resolvedMood === 'crying' ? (
        <g>
          <path d="M56 59 L67 63 L56 67" fill="none" stroke="#4A3728" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M104 59 L93 63 L104 67" fill="none" stroke="#4A3728" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          {/* Sparkling blue tears */}
          <path d="M56 70 Q51 79 56 85 Q61 79 56 70 Z" fill="#81D4FA" stroke="#2E6A8E" strokeWidth="1.5" />
          <path d="M104 70 Q99 79 104 85 Q109 79 104 70 Z" fill="#81D4FA" stroke="#2E6A8E" strokeWidth="1.5" />
          <ellipse cx="52" cy="74" rx="6" ry="3.8" fill="#E87968" opacity="0.45" />
          <ellipse cx="108" cy="74" rx="6" ry="3.8" fill="#E87968" opacity="0.45" />
          <ellipse cx="80" cy="71" rx="2.3" ry="1.5" fill={stroke} />
          <path d="M72 82 Q80 75 88 82" fill="none" stroke="#4A3728" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      ) : resolvedMood === 'panic' || resolvedMood === 'surprised' ? (
        <g>
          <circle cx="63" cy="63" r="7.5" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />
          <circle cx="63" cy="63" r="2.6" fill="#4A3728" />
          <circle cx="97" cy="63" r="7.5" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />
          <circle cx="97" cy="63" r="2.6" fill="#4A3728" />
          {resolvedMood === 'surprised' ? (
            <>
              <ellipse cx="52" cy="74" rx="6" ry="3.8" fill="#E87968" opacity="0.5" />
              <ellipse cx="108" cy="74" rx="6" ry="3.8" fill="#E87968" opacity="0.5" />
              <ellipse cx="80" cy="80" rx="5" ry="5.5" fill="#E87968" stroke={stroke} strokeWidth="2" />
            </>
          ) : (
            <>
              <ellipse cx="80" cy="81" rx="6" ry="7" fill="#4A3728" />
              <path d="M122 42 Q128 51 122 56 Q116 51 122 42 Z" fill="#81D4FA" stroke="#2E6A8E" strokeWidth="1.5" />
            </>
          )}
        </g>
      ) : resolvedMood === 'sleepy' ? (
        <g>
          <path d="M55 64 Q63 70 71 64" fill="none" stroke="#4A3728" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M89 64 Q97 70 105 64" fill="none" stroke="#4A3728" strokeWidth="3.2" strokeLinecap="round" />
          <ellipse cx="52" cy="73" rx="6" ry="3.8" fill="#E87968" opacity="0.4" />
          <ellipse cx="108" cy="73" rx="6" ry="3.8" fill="#E87968" opacity="0.4" />
          <ellipse cx="80" cy="71" rx="2.4" ry="1.5" fill={stroke} />
          <ellipse cx="80" cy="80" rx="3.5" ry="4" fill="#E87968" stroke={stroke} strokeWidth="1.8" />
          <text x="115" y="42" fontSize="13" fontWeight="bold" fill="#7A5911">z</text>
          <text x="125" y="31" fontSize="16" fontWeight="bold" fill="#7A5911">Z</text>
        </g>
      ) : resolvedMood === 'chewing' ? (
        <g>
          <path d="M56 64 Q63 57 70 64" fill="none" stroke="#4A3728" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M90 64 Q97 57 104 64" fill="none" stroke="#4A3728" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="52" cy="75" r="7.5" fill="#F8B4AA" stroke={stroke} strokeWidth="1.6" opacity="0.85" />
          <circle cx="108" cy="75" r="7.5" fill="#F8B4AA" stroke={stroke} strokeWidth="1.6" opacity="0.85" />
          <ellipse cx="80" cy="70" rx="2.4" ry="1.5" fill={stroke} />
          <path d="M72 77 Q76 82 80 78 Q84 82 88 77" fill="none" stroke="#4A3728" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      ) : resolvedMood === 'love' ? (
        <g>
          <path
            d="M63 69 C55 64, 54 56, 59 56 C61.5 56, 63 58.5, 63 58.5 C63 58.5, 64.5 56, 67 56 C72 56, 71 64, 63 69 Z"
            fill="#E87968"
            stroke="#594A3C"
            strokeWidth="1.5"
          />
          <path
            d="M97 69 C89 64, 88 56, 93 56 C95.5 56, 97 58.5, 97 58.5 C97 58.5, 98.5 56, 101 56 C106 56, 105 64, 97 69 Z"
            fill="#E87968"
            stroke="#594A3C"
            strokeWidth="1.5"
          />
          <ellipse cx="51" cy="74" rx="6.5" ry="4" fill="#E87968" opacity="0.6" />
          <ellipse cx="109" cy="74" rx="6.5" ry="4" fill="#E87968" opacity="0.6" />
          <ellipse cx="80" cy="71" rx="2.5" ry="1.6" fill={stroke} />
          <path d="M71 77 Q80 88 89 77 Z" fill="#E87968" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
        </g>
      ) : resolvedMood === 'starry' ? (
        <g>
          <circle cx="63" cy="63" r="7.5" fill="#4A3728" />
          <polygon points="63,56 65,61 70,63 65,65 63,70 61,65 56,63 61,61" fill="#F6C978" />
          <circle cx="97" cy="63" r="7.5" fill="#4A3728" />
          <polygon points="97,56 99,61 104,63 99,65 97,70 95,65 90,63 95,61" fill="#F6C978" />
          <ellipse cx="52" cy="74" rx="6" ry="3.8" fill="#E87968" opacity="0.5" />
          <ellipse cx="108" cy="74" rx="6" ry="3.8" fill="#E87968" opacity="0.5" />
          <ellipse cx="80" cy="71" rx="2.5" ry="1.6" fill={stroke} />
          <path d="M70 76 Q80 90 90 76 Z" fill="#E87968" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="80" cy="83" rx="5" ry="2.6" fill="#F8B4AA" />
        </g>
      ) : resolvedMood === 'wink' ? (
        <g>
          <circle cx="63" cy="63" r="7" fill="#4A3728" />
          <circle cx="60.5" cy="60.5" r="2.6" fill="#FFFFFF" />
          <circle cx="65.5" cy="65.5" r="1.2" fill="#FFFFFF" />
          <path d="M90 64 Q97 57 104 64" fill="none" stroke="#4A3728" strokeWidth="3.2" strokeLinecap="round" />
          <ellipse cx="52" cy="74" rx="6" ry="3.8" fill="#E87968" opacity="0.48" />
          <ellipse cx="108" cy="74" rx="6" ry="3.8" fill="#E87968" opacity="0.48" />
          <ellipse cx="80" cy="71" rx="2.5" ry="1.6" fill={stroke} />
          <path d="M73 77 Q80 87 88 77 Z" fill="#E87968" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="83" cy="83" rx="3.8" ry="3" fill="#F8B4AA" stroke={stroke} strokeWidth="1.2" />
        </g>
      ) : resolvedMood === 'greedy' ? (
        <g>
          <circle cx="63" cy="63" r="7.8" fill="#FFFFFF" stroke={stroke} strokeWidth="2.2" />
          <circle cx="64.5" cy="63" r="4.2" fill="#4A3728" />
          <circle cx="62.5" cy="60.5" r="1.8" fill="#FFFFFF" />
          <circle cx="97" cy="63" r="7.8" fill="#FFFFFF" stroke={stroke} strokeWidth="2.2" />
          <circle cx="98.5" cy="63" r="4.2" fill="#4A3728" />
          <circle cx="96.5" cy="60.5" r="1.8" fill="#FFFFFF" />
          <ellipse cx="52" cy="74" rx="6" ry="3.8" fill="#E87968" opacity="0.55" />
          <ellipse cx="108" cy="74" rx="6" ry="3.8" fill="#E87968" opacity="0.55" />
          <ellipse cx="80" cy="71" rx="2.5" ry="1.6" fill={stroke} />
          <ellipse cx="80" cy="80" rx="6.5" ry="5.5" fill="#E87968" stroke={stroke} strokeWidth="2" />
          <path d="M89 83 Q92 89 89 92 Q86 89 89 83 Z" fill="#81D4FA" stroke="#2E6A8E" strokeWidth="1.2" />
        </g>
      ) : (
        <g>
          <circle cx="63" cy="63" r="7" fill="#4A3728" />
          <circle cx="60.5" cy="60.5" r="2.6" fill="#FFFFFF" />
          <circle cx="65.5" cy="65.5" r="1.2" fill="#FFFFFF" />
          <circle cx="97" cy="63" r="7" fill="#4A3728" />
          <circle cx="94.5" cy="60.5" r="2.6" fill="#FFFFFF" />
          <circle cx="99.5" cy="65.5" r="1.2" fill="#FFFFFF" />
          <ellipse cx="52" cy="74" rx="6" ry="3.8" fill="#E87968" opacity="0.45" />
          <ellipse cx="108" cy="74" rx="6" ry="3.8" fill="#E87968" opacity="0.45" />
          <ellipse cx="80" cy="71" rx="2.5" ry="1.6" fill={stroke} />
          <path d="M72 77 Q80 88 88 77 Z" fill="#E87968" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="80" cy="82" rx="4.5" ry="2.5" fill="#F8B4AA" />
        </g>
      )}

      {/* LAYER 7: Costume Headwear, Hats & Bubble Helmets (Stage 4+ for ALL costumes) */}
      {hasStage4 && activeCostume === 'hawaii' && (
        <g>
          <rect x="52" y="36" width="22" height="12" rx="4" fill="#3B82F6" fillOpacity="0.82" stroke="#594A3C" strokeWidth="2.2" />
          <rect x="86" y="36" width="22" height="12" rx="4" fill="#3B82F6" fillOpacity="0.82" stroke="#594A3C" strokeWidth="2.2" />
          <line x1="74" y1="41" x2="86" y2="41" stroke="#594A3C" strokeWidth="2.5" />
          <circle cx="42" cy="44" r="5" fill="#E87968" />
          <circle cx="38" cy="39" r="5" fill="#FF9E8E" />
          <circle cx="46" cy="38" r="5" fill="#E87968" />
          <circle cx="42" cy="41" r="2.6" fill="#F6C978" />
        </g>
      )}

      {hasStage4 && activeCostume === 'chef' && (
        <g>
          <path
            d="M52 38 C42 26, 52 10, 66 13 C72 4, 88 4, 94 13 C108 10, 118 26, 108 38 Z"
            fill="#FFFFFF"
            stroke="#64748B"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <rect x="52" y="32" width="56" height="10" rx="3" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.5" />
          <line x1="65" y1="22" x2="67" y2="32" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="80" y1="18" x2="80" y2="32" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="95" y1="22" x2="93" y2="32" stroke="#CBD5E1" strokeWidth="2" />
        </g>
      )}

      {hasStage4 && activeCostume === 'detective' && (
        <g>
          <ellipse cx="80" cy="37" rx="37" ry="8" fill="#B6865E" stroke="#4A3728" strokeWidth="2.4" />
          <path d="M51 35 C52 16, 108 16, 109 35 Z" fill="#C79A70" stroke="#4A3728" strokeWidth="2.5" />
          <path d="M62 20 L60 35 M80 18 L80 35 M98 20 L100 35" stroke="#8C5E3C" strokeWidth="1.8" />
          <path d="M54 28 L106 28" stroke="#8C5E3C" strokeWidth="1.8" />
          <circle cx="80" cy="18" r="4" fill="#8C5E3C" stroke="#4A3728" strokeWidth="1.8" />
        </g>
      )}

      {hasStage4 && activeCostume === 'pirate' && (
        <g>
          <path
            d="M39 40 C48 20, 66 10, 80 10 C94 10, 112 20, 121 40 Q80 46 39 40 Z"
            fill="#334155"
            stroke="#1E293B"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M40 40 Q80 31 120 40" fill="none" stroke="#F6C978" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="80" cy="24" r="6.5" fill="#F6C978" stroke="#7A5911" strokeWidth="1.8" />
          <path d="M77 26 C80 28, 83 25, 84 21" fill="none" stroke="#594A3C" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {hasStage4 && activeCostume === 'explorer' && (
        <g>
          <circle cx="80" cy="10" r="8" fill="#FFFDF9" stroke="#8C7A6B" strokeWidth="2.2" />
          <path d="M47 38 C49 16, 111 16, 113 38 Z" fill="#E87968" stroke="#7D281D" strokeWidth="2.5" />
          <rect x="44" y="33" width="72" height="10" rx="5" fill="#FFF3D6" stroke="#8C7A6B" strokeWidth="2.3" />
          <path d="M46 40 L42 54 L53 46 Z" fill="#E87968" stroke="#7D281D" strokeWidth="2" strokeLinejoin="round" />
          <path d="M114 40 L118 54 L107 46 Z" fill="#E87968" stroke="#7D281D" strokeWidth="2" strokeLinejoin="round" />
        </g>
      )}

      {hasStage4 && activeCostume === 'kimono' && (
        <g>
          <g transform="translate(110, 38)">
            <circle cx="0" cy="-6" r="5" fill="#FFB3C1" stroke="#8C3B30" strokeWidth="1.5" />
            <circle cx="6" cy="-1" r="5" fill="#FFC9D2" stroke="#8C3B30" strokeWidth="1.5" />
            <circle cx="4" cy="6" r="5" fill="#FFB3C1" stroke="#8C3B30" strokeWidth="1.5" />
            <circle cx="-4" cy="6" r="5" fill="#FFC9D2" stroke="#8C3B30" strokeWidth="1.5" />
            <circle cx="-6" cy="-1" r="5" fill="#FFB3C1" stroke="#8C3B30" strokeWidth="1.5" />
            <circle cx="0" cy="1" r="3" fill="#F6C978" />
          </g>
        </g>
      )}

      {hasStage4 && activeCostume === 'wizard' && (
        <g>
          <ellipse cx="80" cy="37" rx="44" ry="8.5" fill="#3E4B7A" stroke="#262F54" strokeWidth="2.5" />
          <path d="M53 36 L77 -4 C80 -8, 86 -5, 89 4 L107 36 Z" fill="#4E5D94" stroke="#262F54" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M55 31 Q80 35 105 31" fill="none" stroke="#F6C978" strokeWidth="4" />
          <polygon points="82,11 84,16 89,17 85,20 86,25 82,22 78,25 79,20 75,17 80,16" fill="#FFE066" />
        </g>
      )}

      {hasStage4 && activeCostume === 'ninja' && (
        <g>
          <path d="M40 44 Q80 36 120 44 L119 52 Q80 44 41 52 Z" fill="#2D3752" stroke="#1A2030" strokeWidth="2.2" />
          <rect x="65" y="38" width="30" height="11" rx="3" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
          <path d="M74 43 L86 43" stroke="#334155" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M40 47 L25 41 L29 48 Z" fill="#2D3752" stroke="#1A2030" strokeWidth="1.8" />
          <path d="M41 50 L26 54 L31 59 Z" fill="#2D3752" stroke="#1A2030" strokeWidth="1.8" />
        </g>
      )}

      {hasStage4 && activeCostume === 'astronaut' && (
        <g>
          <ellipse
            cx="80"
            cy="61"
            rx="50"
            ry="44"
            fill="#BAE6FD"
            fillOpacity="0.22"
            stroke="#64748B"
            strokeWidth="3.2"
          />
          <path d="M48 92 Q80 101 112 92" fill="none" stroke="#F28B50" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M48 92 Q80 101 112 92" fill="none" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
          <path d="M46 42 Q55 27 72 24" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
          <circle cx="42" cy="49" r="2.2" fill="#FFFFFF" opacity="0.85" />
        </g>
      )}

      {hasStage4 && activeCostume === 'royal' && (
        <g>
          <path
            d="M55 36 L52 14 L67 24 L80 9 L93 24 L108 14 L105 36 Z"
            fill="#FFE066"
            stroke="#7A5911"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <rect x="54" y="32" width="52" height="7" rx="2.5" fill="#F6C978" stroke="#7A5911" strokeWidth="2" />
          <circle cx="80" cy="24" r="3.5" fill="#E87968" stroke="#7D281D" strokeWidth="1.2" />
          <circle cx="65" cy="28" r="2.4" fill="#81D4FA" stroke="#2E6A8E" strokeWidth="1" />
          <circle cx="95" cy="28" r="2.4" fill="#95C6A4" stroke="#366849" strokeWidth="1" />
        </g>
      )}
    </svg>
  );
};

export const MonkeyAvatarSvg: React.FC<{
  monkey: MonkeyDefinition;
  locked?: boolean;
  className?: string;
}> = ({ monkey, locked = false, className = 'w-full h-full' }) => {
  const fur = locked ? '#C7BEB3' : monkey.furColor;
  const stroke = locked ? '#9A9085' : monkey.strokeColor;
  const mask = locked ? '#D8D0C5' : '#FFF5EA';
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <circle cx="24" cy="56" r="12" fill={fur} stroke={stroke} strokeWidth="3" />
      <circle cx="96" cy="56" r="12" fill={fur} stroke={stroke} strokeWidth="3" />
      <ellipse cx="60" cy="58" rx="34" ry="29" fill={fur} stroke={stroke} strokeWidth="3" />
      <path d="M54 29 C52 18, 64 18, 66 28" fill={fur} stroke={stroke} strokeWidth="3" strokeLinecap="round" />
      <path d="M32 58 C32 41, 50 41, 60 49 C70 41, 88 41, 88 58 C88 75, 75 84, 60 84 C45 84, 32 75, 32 58 Z" fill={mask} />
      {locked ? (
        <g opacity="0.5">
          <circle cx="47" cy="57" r="4.5" fill="#78716C" />
          <circle cx="73" cy="57" r="4.5" fill="#78716C" />
        </g>
      ) : (
        <>
          <circle cx="47" cy="57" r="5.5" fill="#4A3728" />
          <circle cx="45" cy="55" r="2" fill="#FFFFFF" />
          <circle cx="73" cy="57" r="5.5" fill="#4A3728" />
          <circle cx="71" cy="55" r="2" fill="#FFFFFF" />
          <ellipse cx="38" cy="66" rx="4.5" ry="3" fill="#E87968" opacity="0.45" />
          <ellipse cx="82" cy="66" rx="4.5" ry="3" fill="#E87968" opacity="0.45" />
          <path d="M54 70 Q60 78 66 70 Z" fill="#E87968" stroke={stroke} strokeWidth="2" />
        </>
      )}
    </svg>
  );
};
