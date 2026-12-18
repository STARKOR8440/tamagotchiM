import React from 'react';

export const DEFAULT_SHELL_LAYOUT = {
  shellSize: {
    width: 'min(340px, 86vw)',
    height: 'auto',
    aspectRatio: '4 / 5',
  },
  lcdBox: {
    top: '43.5%',
    left: '50%',
    width: '49%',
    height: '33%',
    transform: 'translateX(-50%)',
  },
  lcdBgOpacity: 0.36,
  btnBox: {
    a: { left: '31.5%', top: '78.5%', width: '14%', height: '10.5%' },
    b: { left: '43%', top: '80.5%', width: '14%', height: '10.5%' },
    c: { left: '54.5%', top: '78.5%', width: '14%', height: '10.5%' },
  },
};

export const SHELL_SKINS = {
  SODA_BLUE: {
    id: 'SODA_BLUE',
    name: '소다 버블',
    price: 0,
    bodyBg: 'radial-gradient(circle at 35% 25%, #bae6fd 0%, #7dd3fc 55%, #38bdf8 100%)',
    border: '#0284c7',
    antenna: '#7dd3fc',
    irPort: '#7f1d1d',
    bezelBg: '#fef08a',
    bezelBorder: '#3b82f6',
    lcdBg: '#cbd5c0',
    btnColor: '#2dd4bf',
    btnBorder: '#0f766e',
    pattern: 'radial-gradient(rgba(255,255,255,0.55) 14%, transparent 15%), radial-gradient(rgba(14,116,144,0.25) 18%, transparent 19%)',
    patternSize: '36px 36px',
  },
  COMIC_POP: {
    id: 'COMIC_POP',
    name: '코믹 팝',
    price: 100,
    bodyBg: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
    border: '#0f172a',
    antenna: '#ef4444',
    irPort: '#0f172a',
    bezelBg: '#0f172a',
    bezelBorder: '#000000',
    lcdBg: '#d8dec8',
    btnColor: '#1d4ed8',
    btnBorder: '#0f172a',
    pattern: 'radial-gradient(rgba(15,23,42,0.12) 15%, transparent 16%)',
    patternSize: '10px 10px',
  },
  MATCHA_LATTE: {
    id: 'MATCHA_LATTE',
    name: '말차 라떼',
    price: 150,
    bodyBg: 'radial-gradient(circle at 35% 25%, #dcfce7 0%, #86efac 55%, #22c55e 100%)',
    border: '#15803d',
    antenna: '#86efac',
    irPort: '#7f1d1d',
    bezelBg: '#fef3c7',
    bezelBorder: '#b45309',
    lcdBg: '#d4dcc8',
    btnColor: '#fb923c',
    btnBorder: '#c2410c',
    pattern: 'radial-gradient(rgba(255,255,255,0.5) 16%, transparent 17%)',
    patternSize: '30px 30px',
  },
  RAINBOW_POP: {
    id: 'RAINBOW_POP',
    name: '레인보우 팝',
    price: 200,
    bodyBg: 'linear-gradient(135deg, #ef4444 0%, #ef4444 26%, #facc15 26%, #facc15 48%, #22c55e 48%, #22c55e 72%, #3b82f6 72%, #3b82f6 100%)',
    border: '#b91c1c',
    antenna: '#0284c7',
    irPort: '#7f1d1d',
    bezelBg: '#38bdf8',
    bezelBorder: '#0369a1',
    lcdBg: '#d4dcc8',
    btnColor: '#7e22ce',
    btnBorder: '#4c1d95',
    pattern: 'radial-gradient(rgba(255,255,255,0.35) 10%, transparent 11%)',
    patternSize: '28px 28px',
  },
  GRAPE_JELLY: {
    id: 'GRAPE_JELLY',
    name: '스낵 팝콘',
    price: 250,
    bodyBg: 'radial-gradient(circle at 35% 25%, rgba(251, 146, 60, 0.88) 0%, rgba(234, 88, 12, 0.92) 55%, rgba(154, 52, 18, 0.96) 100%)',
    border: '#9a3412',
    antenna: 'rgba(234, 88, 12, 0.85)',
    irPort: '#7c2d12',
    bezelBg: '#facc15',
    bezelBorder: '#ca8a04',
    lcdBg: '#e2e8f0',
    btnColor: '#ea580c',
    btnBorder: '#9a3412',
    pattern: 'radial-gradient(rgba(255,255,255,0.22) 10%, transparent 12%)',
    patternSize: '26px 26px',
  },
  CLEAR_90S: {
    id: 'CLEAR_90S',
    name: '1996 레트로',
    price: 300,
    bodyBg: 'radial-gradient(circle at 35% 45%, #ec4899 0%, #db2777 65%, #be185d 100%)',
    border: '#9d174d',
    antenna: 'rgba(203, 213, 225, 0.85)',
    irPort: '#1e3a8a',
    bezelBg: '#38bdf8',
    bezelBorder: '#0284c7',
    lcdBg: '#e2e8f0',
    btnColor: '#facc15',
    btnBorder: '#b45309',
    pattern: 'radial-gradient(rgba(255,255,255,0.45) 8%, transparent 10%)',
    patternSize: '24px 24px',
  },
  PINK_ICE: {
    id: 'PINK_ICE',
    name: '오로라 엔젤',
    price: 350,
    bodyBg: 'radial-gradient(circle at 45% 30%, rgba(248, 250, 252, 0.92) 0%, rgba(226, 232, 240, 0.88) 55%, rgba(203, 213, 225, 0.94) 100%)',
    border: '#94a3b8',
    antenna: 'rgba(241, 245, 249, 0.9)',
    irPort: '#cbd5e1',
    bezelBg: '#e2e8f0',
    bezelBorder: '#64748b',
    lcdBg: '#cce7f5',
    btnColor: '#ffffff',
    btnBorder: '#94a3b8',
    pattern: 'radial-gradient(rgba(255,255,255,0.85) 10%, transparent 12%), radial-gradient(rgba(244,114,182,0.22) 14%, transparent 16%)',
    patternSize: '22px 22px',
  },
  ANGEL_GARDEN: {
    id: 'ANGEL_GARDEN',
    name: '엔젤 가든',
    price: 500,
    bodyBg: 'radial-gradient(circle at 50% 25%, #273473 0%, #172052 55%, #0e1438 100%)',
    border: '#090d26',
    antenna: '#273473',
    irPort: '#1e1b4b',
    bezelBg: '#19225c',
    bezelBorder: '#38bdf8',
    lcdBg: '#cce7f5',
    btnColor: '#99f6e4',
    btnBorder: '#0d9488',
    pattern: 'radial-gradient(rgba(254,240,138,0.65) 6%, transparent 8%)',
    patternSize: '42px 42px',
  },

  // 시크릿 히든 전용 5종 콜라보 스킨
  SECRET_TOYSTORY: {
    id: 'SECRET_TOYSTORY',
    name: '토이스토리',
    price: 0,
    isSecret: true,
    bodyBg: 'radial-gradient(circle at 40% 25%, #3b82f6 0%, #2563eb 55%, #1d4ed8 100%)',
    border: '#1e3a8a',
    antenna: '#facc15',
    irPort: '#dc2626',
    bezelBg: '#7dd3fc',
    bezelBorder: '#facc15',
    lcdBg: '#dbeafe',
    btnColor: '#ef4444',
    btnBorder: '#991b1b',
    pattern: 'radial-gradient(rgba(255,255,255,0.85) 16%, transparent 17%), radial-gradient(rgba(255,255,255,0.65) 12%, transparent 13%)',
    patternSize: '44px 44px',
  },
  SECRET_GROGU: {
    id: 'SECRET_GROGU',
    name: '그로구 에디션',
    price: 0,
    isSecret: true,
    bodyBg: 'radial-gradient(circle at 45% 25%, #bbf7d0 0%, #86efac 55%, #4ade80 100%)',
    border: '#15803d',
    antenna: '#86efac',
    irPort: '#166534',
    bezelBg: '#f59e0b',
    bezelBorder: '#b45309',
    lcdBg: '#dcfce7',
    btnColor: '#ffffff',
    btnBorder: '#ca8a04',
    pattern: 'radial-gradient(rgba(255,255,255,0.4) 10%, transparent 11%)',
    patternSize: '28px 28px',
  },
  SECRET_KITTY: {
    id: 'SECRET_KITTY',
    name: '헬로키티',
    price: 0,
    isSecret: true,
    bodyBg: 'radial-gradient(circle at 40% 25%, #ffffff 0%, #fff1f2 65%, #ffe4e6 100%)',
    border: '#f43f5e',
    antenna: '#ef4444',
    irPort: '#e11d48',
    bezelBg: '#bae6fd',
    bezelBorder: '#f472b6',
    lcdBg: '#fff1f2',
    btnColor: '#ffffff',
    btnBorder: '#ef4444',
    pattern: 'radial-gradient(rgba(244,63,94,0.22) 12%, transparent 13%), radial-gradient(rgba(250,204,21,0.25) 10%, transparent 11%)',
    patternSize: '30px 30px',
  },
  SECRET_R2D2: {
    id: 'SECRET_R2D2',
    name: 'R2-D2 드로이드',
    price: 0,
    isSecret: true,
    bodyBg: 'linear-gradient(180deg, #e2e8f0 0%, #f8fafc 35%, #ffffff 100%)',
    border: '#1d4ed8',
    antenna: '#2563eb',
    irPort: '#dc2626',
    bezelBg: '#1d4ed8',
    bezelBorder: '#0f172a',
    lcdBg: '#e0f2fe',
    btnColor: '#cbd5e1',
    btnBorder: '#1e3a8a',
    pattern: 'repeating-linear-gradient(90deg, rgba(37,99,235,0.12) 0px, rgba(37,99,235,0.12) 8px, transparent 8px, transparent 24px)',
    patternSize: '32px 32px',
  },
  SECRET_PEANUTS: {
    id: 'SECRET_PEANUTS',
    name: '피너츠 에디션',
    price: 0,
    isSecret: true,
    bodyBg: 'radial-gradient(circle at 38% 25%, #fef08a 0%, #facc15 58%, #eab308 100%)',
    border: '#ca8a04',
    antenna: '#facc15',
    irPort: '#1e293b',
    bezelBg: '#1e293b',
    bezelBorder: '#0f172a',
    lcdBg: '#fefce8',
    btnColor: '#1e293b',
    btnBorder: '#0f172a',
    pattern: 'radial-gradient(rgba(255,255,255,0.35) 12%, transparent 13%)',
    patternSize: '34px 34px',
  },

  // 상점 무료(0코인) 노출 스킨 3종 — 본체 풀 스킨 + LCD 반투명 배경
  ADMIN_MIFFY_TANGERINE: {
    id: 'ADMIN_MIFFY_TANGERINE',
    name: '미피 × 귤',
    price: 0,
    charm: '🍊',
    lcdBg: '#fffaf0',
    shellImg: './skins/miffy-tangerine-shell.png',
    lcdBgImg: './skins/miffy-tangerine-lcd.png',
    lcdBgOpacity: 0.42,
    lcdBox: DEFAULT_SHELL_LAYOUT.lcdBox,
    btnBox: DEFAULT_SHELL_LAYOUT.btnBox,
  },
  ADMIN_CLASSIC_SANTA: {
    id: 'ADMIN_CLASSIC_SANTA',
    name: '클래식 산타',
    price: 0,
    charm: '🔔',
    lcdBg: '#fffbeb',
    shellImg: './skins/classic-santa-shell.png',
    lcdBgImg: './skins/classic-santa-lcd.png',
    lcdBgOpacity: 0.42,
    lcdBox: DEFAULT_SHELL_LAYOUT.lcdBox,
    btnBox: DEFAULT_SHELL_LAYOUT.btnBox,
  },
  ADMIN_PASTEL_GOLD_WINTER: {
    id: 'ADMIN_PASTEL_GOLD_WINTER',
    name: '파스텔 × 골드 겨울',
    price: 0,
    charm: '⭐',
    lcdBg: '#f8fafc',
    shellImg: './skins/pastel-winter-shell.png',
    lcdBgImg: './skins/pastel-winter-lcd.png',
    lcdBgOpacity: 0.42,
    lcdBox: DEFAULT_SHELL_LAYOUT.lcdBox,
    btnBox: DEFAULT_SHELL_LAYOUT.btnBox,
  },
};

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
  const skin = SHELL_SKINS[skinKey] || SHELL_SKINS.SODA_BLUE;
  const activeKey = skin.id;
  const isImageShell = Boolean(skin.shellImg);
  const layout = {
    lcdBox: skin.lcdBox || DEFAULT_SHELL_LAYOUT.lcdBox,
    lcdBgOpacity: skin.lcdBgOpacity ?? DEFAULT_SHELL_LAYOUT.lcdBgOpacity,
    btnBox: skin.btnBox || DEFAULT_SHELL_LAYOUT.btnBox,
  };

  const renderLcdContent = () => (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: isSleeping ? '#94a3b8' : skin.lcdBg,
        border: isImageShell ? 'none' : '2px solid #64748b',
        borderRadius: isImageShell ? '8px' : '6px',
        boxShadow: isImageShell ? 'none' : 'inset 2px 2px 6px rgba(0,0,0,0.28)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '3px 4px',
        boxSizing: 'border-box',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* LCD 전용 반투명 배경 이미지 */}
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

      {/* 상단 6개 메뉴 아이콘 */}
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

      {/* 중앙 캐릭터 / 화면 콘텐츠 */}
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

      {/* 하단 메뉴명 & 보유 코인 */}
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
  );

  if (isImageShell) {
    const shellSize = skin.shellSize || DEFAULT_SHELL_LAYOUT.shellSize;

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
        {/* 본체 풀 스킨 이미지 (옷 갈아입히기) */}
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

        {/* LCD 창 */}
        <div
          style={{
            position: 'absolute',
            ...layout.lcdBox,
            borderRadius: '10px',
            overflow: 'hidden',
            outline: debugHitboxes ? '1px dashed #ef4444' : 'none',
            zIndex: 2,
          }}
        >
          {renderLcdContent()}
        </div>

        {/* 투명 물리 버튼 히트박스 (A / B / C) */}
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

  return (
    <div
      style={{
        position: 'relative',
        width: '248px',
        height: '305px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        userSelect: 'none',
      }}
    >
      {/* 좌측 상단 안테나 */}
      <div
        style={{
          position: 'absolute',
          top: '4px',
          left: '34px',
          width: '24px',
          height: '48px',
          background: skin.antenna,
          border: `3px solid ${skin.border}`,
          borderRadius: '14px 14px 4px 4px',
          zIndex: 1,
        }}
      />

      {/* 우측 상단 볼체인 고리 */}
      <div
        style={{
          position: 'absolute',
          top: '8px',
          right: '36px',
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          border: '3px solid #cbd5e1',
          background: 'rgba(255,255,255,0.4)',
          zIndex: 1,
        }}
      />

      {/* 기본 CSS/SVG 달걀형 셸 */}
      <div
        style={{
          position: 'relative',
          marginTop: '16px',
          width: '236px',
          height: '284px',
          borderRadius: '50% 50% 47% 47% / 56% 56% 44% 44%',
          backgroundColor: '#fff',
          backgroundImage: `${skin.pattern}, ${skin.bodyBg}`,
          backgroundSize: `${skin.patternSize}, 100% 100%`,
          border: `3.5px solid ${skin.border}`,
          boxShadow: '0 14px 28px rgba(0,0,0,0.45)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          paddingTop: '22px',
          boxSizing: 'border-box',
          overflow: 'hidden',
          zIndex: 2,
        }}
      >
        <div
          style={{
            width: '148px',
            height: '146px',
            background: skin.bezelBg,
            border: `3px solid ${skin.bezelBorder}`,
            borderRadius: '12px',
            padding: '7px',
            boxSizing: 'border-box',
          }}
        >
          {renderLcdContent()}
        </div>

        <div style={{ display: 'flex', gap: '16px', marginTop: '12px', alignItems: 'center' }}>
          <PhysicalButton label="A" color={skin.btnColor} border={skin.btnBorder} onClick={onPressA} />
          <PhysicalButton label="B" color={skin.btnColor} border={skin.btnBorder} onClick={onPressB} offsetY={4} />
          <PhysicalButton label="C" color={skin.btnColor} border={skin.btnBorder} onClick={onPressC} />
        </div>
      </div>
    </div>
  );
}

function PhysicalButton({ label, color, border, onClick, offsetY = 0 }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      style={{
        width: '24px',
        height: '24px',
        borderRadius: '50%',
        background: color,
        border: `2.5px solid ${border}`,
        cursor: 'pointer',
        transform: `translateY(${offsetY}px)`,
        fontSize: '8px',
        fontWeight: '900',
        padding: 0,
      }}
    >
      {label}
    </button>
  );
}