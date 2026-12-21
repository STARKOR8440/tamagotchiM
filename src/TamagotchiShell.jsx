import React from 'react';

export const DEFAULT_SHELL_LAYOUT = {
  shellSize: {
    width: 'min(372px, 92vw)',
    height: 'auto',
    aspectRatio: '4 / 5',
  },
  lcdBox: {
    top: '45%',
    left: '50%',
    width: '38%',
    height: '28%',
    transform: 'translateX(-50%)',
  },
  lcdBgOpacity: 0.42,
  btnBox: {
    a: { left: '31.5%', top: '79%', width: '14%', height: '10.5%' },
    b: { left: '43%', top: '81%', width: '14%', height: '10.5%' },
    c: { left: '54.5%', top: '79%', width: '14%', height: '10.5%' },
  },
};

export const SHELL_SKINS = {
  CLASSIC_SANTA: {
    id: 'CLASSIC_SANTA',
    name: '클래식 산타',
    price: 0,
    charm: '🔔',
    lcdBg: '#fffbeb',
    lcdFrame: {
      border: '#15803d',
      ring: '#ffffff',
      innerShadow:
        'inset 0 0 0 1.5px rgba(20,83,45,0.32), inset 2px 3px 7px rgba(15,23,42,0.3)',
    },
    shellImg: './skins/classic-santa-shell.png',
    lcdBgImg: './skins/classic-santa-lcd.png',
    lcdBgOpacity: 0.42,
    shellSize: DEFAULT_SHELL_LAYOUT.shellSize,
    lcdBox: DEFAULT_SHELL_LAYOUT.lcdBox,
    btnBox: DEFAULT_SHELL_LAYOUT.btnBox,
  },
  ADMIN_MIFFY_TANGERINE: {
    id: 'ADMIN_MIFFY_TANGERINE',
    name: '미피 × 귤',
    price: 100,
    charm: '🍊',
    lcdBg: '#fffaf0',
    lcdFrame: {
      border: '#f59e0b',
      ring: '#ffedd5',
      innerShadow:
        'inset 0 0 0 1.5px rgba(180,83,9,0.28), inset 2px 3px 7px rgba(15,23,42,0.28)',
    },
    shellImg: './skins/miffy-tangerine-shell.png',
    lcdBgImg: './skins/miffy-tangerine-lcd.png',
    lcdBgOpacity: 0.42,
    shellSize: DEFAULT_SHELL_LAYOUT.shellSize,
    lcdBox: DEFAULT_SHELL_LAYOUT.lcdBox,
    btnBox: DEFAULT_SHELL_LAYOUT.btnBox,
  },
  ADMIN_CLASSIC_SANTA: {
    id: 'ADMIN_CLASSIC_SANTA',
    name: '클래식 산타',
    price: 0,
    adminOnly: true,
    charm: '🔔',
    lcdBg: '#fffbeb',
    lcdFrame: {
      border: '#15803d',
      ring: '#ffffff',
      innerShadow:
        'inset 0 0 0 1.5px rgba(20,83,45,0.32), inset 2px 3px 7px rgba(15,23,42,0.3)',
    },
    shellImg: './skins/classic-santa-shell.png',
    lcdBgImg: './skins/classic-santa-lcd.png',
    lcdBgOpacity: 0.42,
    shellSize: DEFAULT_SHELL_LAYOUT.shellSize,
    lcdBox: DEFAULT_SHELL_LAYOUT.lcdBox,
    btnBox: DEFAULT_SHELL_LAYOUT.btnBox,
  },
  ADMIN_PASTEL_GOLD_WINTER: {
    id: 'ADMIN_PASTEL_GOLD_WINTER',
    name: '파스텔 × 골드 겨울',
    price: 100,
    charm: '⭐',
    lcdBg: '#f8fafc',
    lcdFrame: {
      border: '#eab308',
      ring: '#fce7f3',
      innerShadow:
        'inset 0 0 0 1.5px rgba(161,98,7,0.25), inset 2px 3px 7px rgba(30,41,59,0.22)',
    },
    shellImg: './skins/pastel-winter-shell.png',
    lcdBgImg: './skins/pastel-winter-lcd.png',
    lcdBgOpacity: 0.42,
    shellSize: DEFAULT_SHELL_LAYOUT.shellSize,
    lcdBox: DEFAULT_SHELL_LAYOUT.lcdBox,
    btnBox: DEFAULT_SHELL_LAYOUT.btnBox,
  },
  SKIN_SNOOPY_PEANUTS: {
    id: 'SKIN_SNOOPY_PEANUTS',
    name: '스누피 × 피너츠',
    price: 100,
    charm: '🐶',
    lcdBg: '#fffdf5',
    lcdFrame: {
      border: '#dc2626',
      ring: '#fef2f2',
      innerShadow:
        'inset 0 0 0 1.5px rgba(185,28,28,0.25), inset 2px 3px 7px rgba(15,23,42,0.24)',
    },
    shellImg: './skins/snoopy-peanuts-shell.png',
    lcdBgImg: './skins/snoopy-peanuts-lcd.png',
    lcdBgOpacity: 0.42,
    shellSize: DEFAULT_SHELL_LAYOUT.shellSize,
    lcdBox: DEFAULT_SHELL_LAYOUT.lcdBox,
    btnBox: DEFAULT_SHELL_LAYOUT.btnBox,
  },
  SKIN_PAT_MAT: {
    id: 'SKIN_PAT_MAT',
    name: '패트와 매트',
    price: 100,
    charm: '🛠️',
    lcdBg: '#fffbeb',
    lcdFrame: {
      border: '#2563eb',
      ring: '#eff6ff',
      innerShadow:
        'inset 0 0 0 1.5px rgba(30,64,175,0.28), inset 2px 3px 7px rgba(15,23,42,0.26)',
    },
    shellImg: './skins/pat-mat-shell.png',
    lcdBgImg: './skins/pat-mat-lcd.png',
    lcdBgOpacity: 0.42,
    shellSize: DEFAULT_SHELL_LAYOUT.shellSize,
    lcdBox: DEFAULT_SHELL_LAYOUT.lcdBox,
    btnBox: DEFAULT_SHELL_LAYOUT.btnBox,
  },
  SKIN_MONSTERS_INC: {
    id: 'SKIN_MONSTERS_INC',
    name: '몬스터 주식회사',
    price: 100,
    charm: '🚪',
    lcdBg: '#f0f9ff',
    lcdFrame: {
      border: '#eab308',
      ring: '#fefce8',
      innerShadow:
        'inset 0 0 0 1.5px rgba(161,98,7,0.28), inset 2px 3px 7px rgba(15,23,42,0.28)',
    },
    shellImg: './skins/monsters-inc-shell.png',
    lcdBgImg: './skins/monsters-inc-lcd.png',
    lcdBgOpacity: 0.42,
    shellSize: DEFAULT_SHELL_LAYOUT.shellSize,
    lcdBox: DEFAULT_SHELL_LAYOUT.lcdBox,
    btnBox: DEFAULT_SHELL_LAYOUT.btnBox,
  },
  SKIN_CHIIKAWA: {
    id: 'SKIN_CHIIKAWA',
    name: '치이카와',
    price: 100,
    charm: '🍡',
    lcdBg: '#fffbf5',
    lcdFrame: {
      border: '#f472b6',
      ring: '#fdf2f8',
      innerShadow:
        'inset 0 0 0 1.5px rgba(219,39,119,0.22), inset 2px 3px 7px rgba(15,23,42,0.18)',
    },
    shellImg: './skins/chiikawa-shell.png',
    lcdBgImg: './skins/chiikawa-lcd.png',
    lcdBgOpacity: 0.45,
    shellSize: DEFAULT_SHELL_LAYOUT.shellSize,
    lcdBox: DEFAULT_SHELL_LAYOUT.lcdBox,
    btnBox: DEFAULT_SHELL_LAYOUT.btnBox,
  },
  SKIN_SPIDERMAN: {
    id: 'SKIN_SPIDERMAN',
    name: '스파이더맨',
    price: 100,
    charm: '🕷️',
    lcdBg: '#f1f5f9',
    lcdFrame: {
      border: '#1e293b',
      ring: '#cbd5e1',
      innerShadow:
        'inset 0 0 0 1.5px rgba(15,23,42,0.35), inset 2px 3px 7px rgba(15,23,42,0.32)',
    },
    shellImg: './skins/spiderman-shell.png',
    lcdBgImg: './skins/spiderman-lcd.png',
    lcdBgOpacity: 0.38,
    shellSize: DEFAULT_SHELL_LAYOUT.shellSize,
    lcdBox: DEFAULT_SHELL_LAYOUT.lcdBox,
    btnBox: DEFAULT_SHELL_LAYOUT.btnBox,
  },
};

export const SHELL_SKIN_LIST = Object.values(SHELL_SKINS);

const DEFAULT_SKIN_KEY = 'CLASSIC_SANTA';
const STANDARD_SKIN_PRICE = 100;
const FALLBACK_SKIN = 'CLASSIC_SANTA';

Object.entries(SHELL_SKINS).forEach(([key, info]) => {
  if (!info || info.adminOnly) return;
  info.isSecret = false;
  info.price = key === DEFAULT_SKIN_KEY ? 0 : STANDARD_SKIN_PRICE;
});

const MENU_ICONS = [
  { id: 'FEED', icon: '🍖', label: '식사' },
  { id: 'PLAY', icon: '🎾', label: '놀이' },
  { id: 'CLEAN', icon: '🧹', label: '청소' },
  { id: 'SHOP', icon: '🏪', label: '상점' },
  { id: 'STATUS', icon: '📊', label: '상태' },
  { id: 'DEX', icon: '📖', label: '도감' },
];

export default function TamagotchiShell({
  skinKey,
  coins = 0,
  isSleeping = false,
  selectedMenuIdx = 0,
  onPressA,
  onPressB,
  onPressC,
  onSelectMenu,
  debugHitboxes = false,
  children,
}) {
  const safeSkinKey = SHELL_SKINS[skinKey] ? skinKey : FALLBACK_SKIN;
  const skin = SHELL_SKINS[safeSkinKey] || Object.values(SHELL_SKINS)[0];
  const shellSize = skin.shellSize || DEFAULT_SHELL_LAYOUT.shellSize;
  const layout = {
    lcdBox: skin.lcdBox || DEFAULT_SHELL_LAYOUT.lcdBox,
    lcdBgOpacity: skin.lcdBgOpacity ?? DEFAULT_SHELL_LAYOUT.lcdBgOpacity,
    btnBox: skin.btnBox || DEFAULT_SHELL_LAYOUT.btnBox,
  };
  const frame = skin.lcdFrame || {
    border: '#64748b',
    ring: 'rgba(255,255,255,0.75)',
    innerShadow: 'inset 2px 2px 6px rgba(0,0,0,0.28)',
  };

  const renderLcdContent = () => (
    <div
      style={{
        width: '100%',
        height: '100%',
        padding: '2px',
        boxSizing: 'border-box',
        background: frame.ring,
        border: `1.5px solid ${frame.border}`,
        borderRadius: '9px',
        boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          background: isSleeping ? '#94a3b8' : skin.lcdBg,
          border: '1.5px solid rgba(51,65,85,0.45)',
          borderRadius: '7px',
          boxShadow: frame.innerShadow,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '3px 4px',
          boxSizing: 'border-box',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {!isSleeping && skin.lcdBgImg && (
          <img
            src={skin.lcdBgImg}
            alt=""
            aria-hidden="true"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: layout.lcdBgOpacity,
              pointerEvents: 'none',
              zIndex: 0,
            }}
          />
        )}

        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            boxShadow: 'inset 0 0 10px rgba(15,23,42,0.16)',
            pointerEvents: 'none',
            zIndex: 2,
          }}
        />

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            borderBottom: '1px dashed rgba(30,41,59,0.25)',
            paddingBottom: '2px',
            position: 'relative',
            zIndex: 1,
          }}
        >
          {MENU_ICONS.map((m, idx) => {
            const isSelected = selectedMenuIdx === idx;
            return (
              <span
                key={m.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectMenu?.(idx);
                }}
                title={m.label}
                style={{
                  fontSize: '10.5px',
                  cursor: 'pointer',
                  opacity: isSelected ? 1 : 0.35,
                  transform: isSelected ? 'scale(1.2)' : 'scale(0.95)',
                  filter: 'grayscale(100%) contrast(160%)',
                  transition: 'all 0.15s',
                }}
              >
                {m.icon}
              </span>
            );
          })}
        </div>

        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            zIndex: 1,
          }}
        >
          {children}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px dashed rgba(30,41,59,0.25)',
            paddingTop: '1px',
            fontSize: '8.5px',
            fontWeight: '800',
            color: '#1e293b',
            position: 'relative',
            zIndex: 1,
          }}
        >
          <span>
            [{MENU_ICONS[selectedMenuIdx]?.label ?? '메뉴'}] {isSleeping ? '🌙' : ''}
          </span>
          <span>🪙{coins}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div
      style={{
        position: 'relative',
        width: shellSize.width,
        height: shellSize.height,
        aspectRatio: shellSize.aspectRatio,
        userSelect: 'none',
      }}
    >
      <img
        src={skin.shellImg}
        alt={skin.name}
        draggable={false}
        onError={(e) => {
          e.currentTarget.style.opacity = '0.2';
        }}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      <div
        style={{
          position: 'absolute',
          ...layout.lcdBox,
          borderRadius: '11px',
          overflow: 'visible',
          outline: debugHitboxes ? '1px dashed #ef4444' : 'none',
          zIndex: 2,
        }}
      >
        {renderLcdContent()}
      </div>

      {(['a', 'b', 'c']).map((btnKey) => {
        const handler = btnKey === 'a' ? onPressA : btnKey === 'b' ? onPressB : onPressC;
        return (
          <button
            key={btnKey}
            type="button"
            aria-label={btnKey.toUpperCase()}
            onClick={(e) => {
              e.stopPropagation();
              handler?.();
            }}
            style={{
              position: 'absolute',
              ...layout.btnBox[btnKey],
              opacity: debugHitboxes ? 0.35 : 0,
              background: debugHitboxes ? '#ef4444' : 'transparent',
              border: debugHitboxes ? '1px solid #fff' : 'none',
              borderRadius: '50%',
              cursor: 'pointer',
              padding: 0,
              zIndex: 3,
            }}
          />
        );
      })}
    </div>
  );
}