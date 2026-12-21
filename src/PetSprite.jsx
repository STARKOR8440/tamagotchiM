import React, { useState, useEffect } from 'react';
import {
  SPECIES,
  SECRET_SPECIES,
  getSpeciesCharImg,
  normalizeSpeciesId,
} from './evolutionTree';

const LEGACY_SECRET_MAP = {
  SECRET_SNOOPY: 'SECRET_CLOCKWORK',
  SECRET_ANGEL: 'SECRET_PRISM_SERAPH',
  SECRET_CAKE: 'SECRET_WAFFLE_CROWN',
  SECRET_CHOCO: 'SECRET_CACAO_MAGMA',
  SECRET_ASTRO: 'SECRET_NEBULA_ORBITER',
};

function resolveSpeciesId(speciesId) {
  if (!speciesId) return 'BABY_MARU';
  if (typeof normalizeSpeciesId === 'function') {
    return normalizeSpeciesId(speciesId);
  }
  return LEGACY_SECRET_MAP[speciesId] || speciesId;
}

function shadeColor(hex, percent) {
  if (!hex || typeof hex !== 'string' || !hex.startsWith('#')) return hex || '#cbd5e1';
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return hex;

  const amt = Math.round(2.55 * percent);
  const r = Math.min(255, Math.max(0, (num >> 16) + amt));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amt));
  const b = Math.min(255, Math.max(0, (num & 0x0000ff) + amt));

  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export default function PetSprite({
  speciesId,
  actionState = 'IDLE',
  frame = 0,
  direction = 1,
  isDragging = false,
  isOverheated = false,
  lcdMode = false,
  customSize,
  className = '',
  style = {},
}) {
  const normalizedId = resolveSpeciesId(speciesId);
  const secretMap =
    typeof SECRET_SPECIES === 'object' && SECRET_SPECIES ? SECRET_SPECIES : {};
  const spec = SPECIES[normalizedId] || secretMap[normalizedId] || SPECIES.BABY_MARU;
  const isSecret = Boolean(
    spec?.isSecret || String(spec?.id || normalizedId || '').startsWith('SECRET_')
  );

  const size = customSize ?? (lcdMode ? 72 : 104);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [speciesId, normalizedId]);

  const baseColor = isOverheated ? '#fca5a5' : spec?.color || '#cbd5e1';
  const lightColor = shadeColor(baseColor, 18);
  const shadowColor = shadeColor(baseColor, -18);

  const stickerOutline = isSecret
    ? 'drop-shadow(1.5px 0 0 #e9d5ff) drop-shadow(-1.5px 0 0 #e9d5ff) drop-shadow(0 1.5px 0 #e9d5ff) drop-shadow(0 -1.5px 0 #e9d5ff) drop-shadow(0 0 10px rgba(168,85,247,0.55))'
    : spec?.isLegend
    ? 'drop-shadow(1.5px 0 0 #fef08a) drop-shadow(-1.5px 0 0 #fef08a) drop-shadow(0 1.5px 0 #fef08a) drop-shadow(0 -1.5px 0 #fef08a) drop-shadow(0 6px 10px rgba(250,204,21,0.5))'
    : 'drop-shadow(1.5px 0 0 #ffffff) drop-shadow(-1.5px 0 0 #ffffff) drop-shadow(0 1.5px 0 #ffffff) drop-shadow(0 -1.5px 0 #ffffff) drop-shadow(0 5px 8px rgba(15,23,42,0.32))';

  const bounceY = isDragging
    ? 0
    : actionState === 'HAPPY'
    ? frame === 0
      ? -5
      : 0
    : frame === 1
    ? -2
    : 0;

  // 구버전 스누피 ID 및 클락워크 에이스 반전 호환
  const effectiveDir =
    normalizedId === 'SECRET_SNOOPY' || normalizedId === 'SECRET_CLOCKWORK'
      ? -direction
      : direction;

  // 도트(SVG) 렌더링용 스타일
  const transformStyle = {
    transform: `scaleX(${effectiveDir}) translateY(${bounceY}px)`,
    transition: 'transform 0.14s steps(2)',
    mixBlendMode: lcdMode || isSecret ? 'normal' : 'multiply',
    filter: lcdMode
      ? 'grayscale(100%) contrast(185%) brightness(92%)'
      : isSecret
      ? 'drop-shadow(0 0 12px rgba(168,85,247,0.55)) drop-shadow(0 6px 12px rgba(15,23,42,0.35))'
      : spec?.isLegend
      ? 'drop-shadow(0 6px 12px rgba(250,204,21,0.55))'
      : 'drop-shadow(0 4px 8px rgba(15,23,42,0.22))',
  };

  // 이미지(PNG) 렌더링용 스타일
  const imgStyle = {
    width: size,
    height: size,
    objectFit: 'contain',
    transform: `scaleX(${effectiveDir}) translateY(${bounceY}px)`,
    transition: 'transform 0.14s steps(2)',
    mixBlendMode: lcdMode || isSecret ? 'normal' : 'multiply',
    filter: lcdMode
      ? 'grayscale(100%) contrast(185%) brightness(92%)'
      : isSecret
      ? 'drop-shadow(0 0 12px rgba(168,85,247,0.55)) drop-shadow(0 6px 12px rgba(15,23,42,0.35))'
      : spec?.isLegend
      ? 'drop-shadow(0 6px 10px rgba(250,204,21,0.55))'
      : 'drop-shadow(0 6px 10px rgba(15,23,42,0.32))',
  };

  const imgSrc =
    typeof getSpeciesCharImg === 'function'
      ? getSpeciesCharImg(normalizedId)
      : `./chars/${normalizedId.toLowerCase().replace(/_/g, '-')}.png`;

  // 캐릭터 이미지 우선, 로드 실패 시 아래 SVG 폴백
  if (!imgFailed) {
    return (
      <img
        src={imgSrc}
        alt={spec?.name || normalizedId}
        width={size}
        height={size}
        draggable={false}
        onError={() => setImgFailed(true)}
        className={`select-none ${className}`}
        style={{
          ...imgStyle,
          ...style,
        }}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={`select-none ${className}`}
      style={{
        ...transformStyle,
        filter: `${transformStyle.filter} ${stickerOutline}`,
        ...style,
      }}
      aria-label={spec?.name || normalizedId}
    >
      <defs>
        <radialGradient id={`bodyGrad-${normalizedId}`} cx="40%" cy="32%" r="65%">
          <stop offset="0%" stopColor={lightColor} />
          <stop offset="70%" stopColor={baseColor} />
          <stop offset="100%" stopColor={shadowColor} />
        </radialGradient>
      </defs>
      <g>
        <ellipse cx="60" cy="66" rx="34" ry="36" fill={`url(#bodyGrad-${normalizedId})`} />
        <circle cx="47" cy="58" r="5.5" fill="#0f172a" />
        <circle cx="73" cy="58" r="5.5" fill="#0f172a" />
        <circle cx="45.2" cy="56" r="2" fill="#ffffff" />
        <circle cx="71.2" cy="56" r="2" fill="#ffffff" />
        <path
          d={actionState === 'HAPPY' ? 'M52 70 Q60 79 68 70' : 'M54 71 Q60 76 66 71'}
          fill="none"
          stroke="#0f172a"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}