import React, { useState, useMemo } from 'react';
import PetSprite from './PetSprite';
import {
  SPECIES,
  SECRET_SPECIES,
  SECRET_VARIANTS,
  normalizeSpeciesId,
  migrateUnlockedList,
} from './evolutionTree';
import { sfx } from './sound';

const STAGE_ORDER = [
  { key: 'EGG', label: '🥚 알 단계' },
  { key: 'BABY', label: '🐣 베이비 단계' },
  { key: 'KID', label: '🐥 키드 단계' },
  { key: 'TEEN', label: '🌟 성장기 단계' },
  { key: 'ADULT', label: '👑 성체 & 전설·시크릿' },
];

const BIOME_META = {
  sky: { label: '하늘', icon: '☁️', color: '#0284c7' },
  land: { label: '대지', icon: '🌱', color: '#16a34a' },
  water: { label: '바다', icon: '💧', color: '#0ea5e9' },
};

const ALL_SPECIES = { ...SPECIES, ...(SECRET_SPECIES || {}) };

const SECRET_SPACE_VARIANTS =
  Array.isArray(SECRET_VARIANTS) && SECRET_VARIANTS.length > 0
    ? SECRET_VARIANTS
    : [
        'SECRET_CLOCKWORK',
        'SECRET_PRISM_SERAPH',
        'SECRET_WAFFLE_CROWN',
        'SECRET_CACAO_MAGMA',
        'SECRET_NEBULA_ORBITER',
      ];

const buildFallbackHint = (spec) => {
  if (!spec) return '새로운 조건으로 육성해 보세요.';
  if (spec.hint && String(spec.hint).trim()) return spec.hint;
  if (spec.stage === 'EGG') return '시간이 지나면 부화합니다.';
  if (spec.isSecretVariant || spec.isSecret || spec.id === 'LEGEND_SECRET') {
    return '하늘·대지·바다 각 50↑ 및 미니게임 50승↑ 조건으로 도전해 보세요.';
  }
  const biomeKey = String(spec.biome || '').toLowerCase();
  const biomeLabel = BIOME_META[biomeKey]?.label;
  if (spec.stage === 'ADULT' && biomeLabel) {
    return `${biomeLabel} 속성을 높게 키운 뒤 성체 진화를 노려보세요.`;
  }
  if (biomeLabel) {
    return `${biomeLabel} 관련 식사·간식·놀이를 꾸준히 챙겨보세요.`;
  }
  return '포만감과 행복도, 미니게임 승리를 고르게 쌓아보세요.';
};

export default function EvolutionDexModal({
  unlockedSpecies = ['EGG'],
  secretHistory = [],
  currentSpeciesId = 'EGG',
  careStats = { sky: 1, land: 1, water: 1 },
  onClose,
}) {
  const normalizedCurrentId = normalizeSpeciesId(currentSpeciesId);
  const normalizedUnlocked = useMemo(
    () => migrateUnlockedList(unlockedSpecies),
    [unlockedSpecies]
  );
  const normalizedSecretHistory = useMemo(
    () => migrateUnlockedList(secretHistory),
    [secretHistory]
  );

  const allList = useMemo(
    () => Object.values(SPECIES).filter((sp) => !sp.isSecretVariant && !sp.isSecret),
    []
  );
  const validIdSet = useMemo(() => new Set(allList.map((sp) => sp.id)), [allList]);
  const totalCount = allList.length;
  const unlockedCount = normalizedUnlocked.filter((id) => validIdSet.has(id)).length;

  const [selectedId, setSelectedId] = useState(
    ALL_SPECIES[normalizedCurrentId]?.isSecretVariant || ALL_SPECIES[normalizedCurrentId]?.isSecret
      ? 'LEGEND_SECRET'
      : normalizedCurrentId
  );

  const selectedSpec = ALL_SPECIES[selectedId] || SPECIES.EGG;
  const isSelectedUnlocked = normalizedUnlocked.includes(selectedId);
  const isSecretSpaceSlot = selectedId === 'LEGEND_SECRET';

  const latestSecretId =
    ALL_SPECIES[normalizedCurrentId]?.isSecretVariant || ALL_SPECIES[normalizedCurrentId]?.isSecret
      ? normalizedCurrentId
      : normalizedSecretHistory[normalizedSecretHistory.length - 1] || SECRET_SPACE_VARIANTS[0];

  const displaySpec =
    isSecretSpaceSlot && isSelectedUnlocked
      ? ALL_SPECIES[latestSecretId] || selectedSpec
      : selectedSpec;

  const maxCare = Math.max(50, careStats.sky || 0, careStats.land || 0, careStats.water || 0);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        width: '100%',
        maxWidth: '560px',
        maxHeight: '92dvh',
        background: '#ffffff',
        borderRadius: '26px',
        border: '3.5px solid #38bdf8',
        boxShadow: '0 24px 50px rgba(0, 0, 0, 0.45)',
        padding: '16px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        color: '#0f172a',
        userSelect: 'none',
        minWidth: 0,
      }}
    >
      {/* 상단 타이틀 바 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '18px', fontWeight: '900', color: '#0369a1' }}>
            📖 다마고치 진화도감
          </span>
          <span
            style={{
              background: '#e0f2fe',
              color: '#0284c7',
              fontSize: '12.5px',
              fontWeight: '800',
              padding: '3px 10px',
              borderRadius: '12px',
            }}
          >
            {unlockedCount} / {totalCount}
          </span>
        </div>
        <button
          onClick={() => {
            sfx.beep();
            onClose?.();
          }}
          style={{
            background: '#ef4444',
            color: '#ffffff',
            border: 'none',
            borderRadius: '12px',
            padding: '7px 13px',
            fontSize: '13px',
            fontWeight: '800',
            cursor: 'pointer',
          }}
        >
          ✕ 닫기
        </button>
      </div>

      {/* 현재 육성 속성 게이지 바 */}
      <div
        style={{
          background: '#f8fafc',
          border: '1.5px solid #e2e8f0',
          borderRadius: '16px',
          padding: '10px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
        }}
      >
        <div style={{ fontSize: '12px', fontWeight: '800', color: '#475569' }}>
          현재 육성 속성 (전설·시크릿 해금: 올스탯 50↑ & 50승↑)
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          {(['sky', 'land', 'water']).map((key) => {
            const meta = BIOME_META[key];
            const val = careStats[key] || 0;
            const pct = Math.min(100, Math.round((val / maxCare) * 100));
            return (
              <div key={key} style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '800' }}>
                  <span>{meta.icon} {meta.label}</span>
                  <span style={{ color: meta.color }}>{val}</span>
                </div>
                <div style={{ height: '7px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      background: meta.color,
                      transition: 'width 0.3s ease',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 선택된 캐릭터 상세 카드 */}
      <div
        style={{
          background: isSelectedUnlocked ? 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)' : '#f1f5f9',
          border: isSelectedUnlocked ? '2px solid #7dd3fc' : '2px dashed #cbd5e1',
          borderRadius: '18px',
          padding: '12px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          minHeight: '86px',
        }}
      >
        <div
          style={{
            width: '68px',
            height: '68px',
            borderRadius: '16px',
            background: '#ffffff',
            border: '1.5px solid #bae6fd',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            padding: '4px',
            boxSizing: 'border-box',
            overflow: 'hidden',
          }}
        >
          {isSelectedUnlocked ? (
            <PetSprite
              speciesId={displaySpec.id}
              frame={0}
              lcdMode={false}
              customSize={56}
              style={{ width: '100%', height: '100%', maxWidth: 56, maxHeight: 56, objectFit: 'contain' }}
            />
          ) : (
            <span style={{ fontSize: '26px', color: '#94a3b8', fontWeight: '900' }}>?</span>
          )}
        </div>

        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '16px', fontWeight: '900', color: '#0f172a' }}>
              {isSelectedUnlocked ? displaySpec.name : '미발견 캐릭터'}
            </span>
            <span
              style={{
                fontSize: '11.5px',
                fontWeight: '800',
                padding: '2px 8px',
                borderRadius: '8px',
                background: '#ffffff',
                color: '#0369a1',
                border: '1px solid #bae6fd',
              }}
            >
              {selectedSpec.stageLabel || selectedSpec.stage} ·{' '}
              {BIOME_META[String(selectedSpec.biome || '').toLowerCase()]?.label || selectedSpec.biome || '기본'}
            </span>
          </div>
          <div style={{ fontSize: '12.5px', color: '#334155', lineHeight: 1.4 }}>
            {isSelectedUnlocked
              ? displaySpec.perk
                ? `${displaySpec.desc || '수집 완료된 캐릭터입니다.'} (${displaySpec.perk})`
                : displaySpec.desc || '수집 완료된 캐릭터입니다.'
              : `힌트: ${buildFallbackHint(selectedSpec)}`}
          </div>

          {isSecretSpaceSlot && (
            <div style={{ fontSize: '11.5px', fontWeight: '800', color: '#7e22ce', marginTop: '2px' }}>
              🎁 시크릿 에디션 수집 ({normalizedSecretHistory.length}/{SECRET_SPACE_VARIANTS.length}):{' '}
              {SECRET_SPACE_VARIANTS.map((sid) =>
                normalizedSecretHistory.includes(sid) ? ALL_SPECIES[sid]?.name || sid : '???'
              ).join(' · ')}
            </div>
          )}
        </div>
      </div>

      {/* 단계별 전체 캐릭터 도감 스크롤 리스트 */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          overflowX: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          paddingRight: '2px',
        }}
      >
        {STAGE_ORDER.map((st) => {
          const group = allList.filter((sp) => sp.stage === st.key);
          return (
            <div key={st.key} style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 }}>
              <div style={{ fontSize: '13px', fontWeight: '800', color: '#475569' }}>
                {st.label} ({group.filter((g) => normalizedUnlocked.includes(g.id)).length}/{group.length})
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(74px, 1fr))',
                  gap: '7px',
                  width: '100%',
                }}
              >
                {group.map((sp) => {
                  const unlocked = normalizedUnlocked.includes(sp.id);
                  const isCurrent =
                    sp.id === normalizedCurrentId ||
                    (sp.id === 'LEGEND_SECRET' &&
                      (ALL_SPECIES[normalizedCurrentId]?.isSecretVariant ||
                        ALL_SPECIES[normalizedCurrentId]?.isSecret));
                  const isSelected = sp.id === selectedId;
                  const spriteToShow =
                    sp.id === 'LEGEND_SECRET' && unlocked ? latestSecretId : sp.id;

                  return (
                    <button
                      key={sp.id}
                      onClick={() => {
                        sfx.beep();
                        setSelectedId(sp.id);
                      }}
                      style={{
                        background: isSelected ? '#e0f2fe' : unlocked ? '#ffffff' : '#f1f5f9',
                        border: isSelected
                          ? '2px solid #0284c7'
                          : isCurrent
                          ? '2px solid #22c55e'
                          : '1.5px solid #e2e8f0',
                        borderRadius: '14px',
                        padding: '6px 4px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '2px',
                        cursor: 'pointer',
                        position: 'relative',
                        minHeight: '72px',
                        minWidth: 0,
                        overflow: 'hidden',
                      }}
                    >
                      {isCurrent && (
                        <span
                          style={{
                            position: 'absolute',
                            top: '3px',
                            right: '4px',
                            fontSize: '9px',
                            fontWeight: '900',
                            color: '#16a34a',
                            zIndex: 1,
                          }}
                        >
                          NOW
                        </span>
                      )}
                      {unlocked ? (
                        <div
                          style={{
                            width: '100%',
                            height: '46px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            overflow: 'hidden',
                          }}
                        >
                          <PetSprite
                            speciesId={spriteToShow}
                            frame={0}
                            lcdMode={false}
                            customSize={42}
                            style={{ width: '100%', height: '100%', maxWidth: 42, maxHeight: 42, objectFit: 'contain' }}
                          />
                        </div>
                      ) : (
                        <div
                          style={{
                            height: '40px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '18px',
                            fontWeight: '900',
                            color: '#cbd5e1',
                          }}
                        >
                          ?
                        </div>
                      )}
                      <span
                        style={{
                          fontSize: '10.5px',
                          fontWeight: '800',
                          color: unlocked ? '#0f172a' : '#94a3b8',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          maxWidth: '100%',
                        }}
                      >
                        {unlocked
                          ? sp.id === 'LEGEND_SECRET'
                            ? ALL_SPECIES[spriteToShow]?.name || '시크릿'
                            : sp.name
                          : '???'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}