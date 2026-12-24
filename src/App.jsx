import React, { useState, useEffect, useRef } from 'react';
import PetSprite from './PetSprite';
import MiniGame from './MiniGame';
import TamagotchiShell, { SHELL_SKINS } from './TamagotchiShell';
import EvolutionDexModal from './EvolutionDexModal';
import GuideModal from './GuideModal';
import ShareCardModal from './ShareCardModal';
import PlazaModal from './PlazaModal';
import { FIREBASE_DB_URL, isFirebaseConfigured } from './firebaseConfig';
import {
  SPECIES,
  checkEvolutionStatus,
  evolveCrossRandom,
  reincarnateAdult,
  resolveSecretVariant,
  normalizeSpeciesId,
  migrateUnlockedList,
} from './evolutionTree';
import { sfx } from './sound';

const STORAGE_KEY = 'mobile_tamagotchi_pwa_v2';
const LEGACY_STORAGE_KEYS = ['mobile_tamagotchi_pwa_v1'];
const IR_BATTLE_STORAGE_KEY = 'tamagotchi_ir_battle_v1';

const MENU_IDS = ['FEED', 'PLAY', 'CLEAN', 'SHOP', 'STATUS', 'DEX'];
const DEV_PASSCODE = '0330';

const DEFAULT_SKIN_KEY = 'CLASSIC_SANTA';
const SKIN_MIGRATION_VERSION = 2;
const STANDARD_SKIN_PRICE = 100;
const ENERGY_DRINK_PRICE = 20;
const ATTRIBUTE_FRUIT_PRICE = 50;
const REINCARNATION_ORB_PRICE = 750;
const TOUCH_DAILY_LIMIT = 20;
const TOUCH_COOLDOWN_MS = 10000;

const FOOD_MENU = [
  // 식사류: 포만·체력 중심 + 속성 소량
  {
    id: 'RICE',
    category: 'MEAL',
    name: '🍙 주먹밥',
    price: 0,
    desc: '포만+18 행복+2 체력+10 대지+1',
    hunger: 18,
    happiness: 2,
    energy: 10,
    clean: 0,
    stats: { land: 1 },
  },
  {
    id: 'SUSHI',
    category: 'MEAL',
    name: '🍣 초밥',
    price: 8,
    desc: '포만+24 행복+8 체력+16 바다+1',
    hunger: 24,
    happiness: 8,
    energy: 16,
    clean: 0,
    stats: { water: 1 },
  },
  {
    id: 'RAMEN',
    category: 'MEAL',
    name: '🍜 라멘',
    price: 11,
    desc: '포만+32 행복+6 체력+20 대지+2',
    hunger: 32,
    happiness: 6,
    energy: 20,
    clean: 0,
    stats: { land: 2 },
  },
  // 간식류: 행복·단기 버프 중심
  {
    id: 'CAKE',
    category: 'SNACK',
    name: '🍰 케이크',
    price: 5,
    desc: '행복+18 포만+8 체력+4 하늘+1',
    hunger: 8,
    happiness: 18,
    energy: 4,
    clean: 0,
    stats: { sky: 1 },
  },
  {
    id: 'MILK',
    category: 'SNACK',
    name: '🥛 우유',
    price: 6,
    desc: '포만+12 행복+8 체력+12 청결+8 바다+1',
    hunger: 12,
    happiness: 8,
    energy: 12,
    clean: 8,
    stats: { water: 1 },
  },
  {
    id: 'PARFAIT',
    category: 'SNACK',
    name: '🍨 파르페',
    price: 9,
    desc: '행복+24 포만+10 체력+8 하늘+1 대지+1',
    hunger: 10,
    happiness: 24,
    energy: 8,
    clean: 0,
    stats: { sky: 1, land: 1 },
  },
];

// 로컬 표준시(한국 KST 등 기기 표준시) 기준 YYYY-MM-DD 반환
const getStandardDateStr = (ts = Date.now()) => {
  const d = new Date(ts);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// 표준시 기준 24시간(1일) 경과 여부 판정
const hasPassedStandard24h = (adultEnteredAt, adultSeconds = 0, now = Date.now()) => {
  if (!adultEnteredAt) return (adultSeconds || 0) >= 86400;
  const enteredDay = getStandardDateStr(adultEnteredAt);
  const currentDay = getStandardDateStr(now);
  const elapsedMs = Math.max(0, now - adultEnteredAt);
  return currentDay !== enteredDay && elapsedMs >= 12 * 60 * 60 * 1000
    ? true
    : elapsedMs >= 86400 * 1000;
};

const createUserId = () => 'u_' + Math.random().toString(36).slice(2, 10);

const INITIAL_STATE = {
  userId: createUserId(),
  nickname: '뉴페이스',
  plazaAvatarId: 'BABY_MARU',
  hunger: 75,
  happiness: 75,
  cleanliness: 90,
  energy: 100,
  poopCount: 0,
  ageSeconds: 0,
  stageAgeSeconds: 0,
  adultSeconds: 0,
  adultEnteredAt: null,
  gameWins: 0,
  winStreak: 0,
  coins: 50,
  digestUntil: 0,
  snacksToday: 0,
  snackDate: getStandardDateStr(),
  speciesId: 'EGG',
  skin: DEFAULT_SKIN_KEY,
  unlockedSkins: [DEFAULT_SKIN_KEY],
  skinMigrationVersion: SKIN_MIGRATION_VERSION,
  careStats: { sky: 1, land: 1, water: 1 },
  unlockedSpecies: ['EGG'],
  secretHistory: [],
  touchCountToday: 0,
  touchDate: getStandardDateStr(),
};

// 화면 크기에 맞춰 본체 확대 비율 자동 계산 (최대 1.62배까지 확대)
const calcOptimalScale = () => {
  if (typeof window === 'undefined') return 1.55;
  const byWidth = (window.innerWidth - 16) / 252;
  const byHeight = (window.innerHeight - 108) / 322;
  return Math.max(1.25, Math.min(1.62, Number(Math.min(byWidth, byHeight).toFixed(2))));
};

export default function App() {
  const [pet, setPet] = useState(() => {
    LEGACY_STORAGE_KEYS.forEach((oldKey) => {
      if (localStorage.getItem(oldKey)) {
        localStorage.removeItem(oldKey);
      }
    });

    const now = Date.now();
    const today = getStandardDateStr(now);
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return {
        ...INITIAL_STATE,
        userId: createUserId(),
        snackDate: today,
        touchDate: today,
      };
    }

    try {
      const parsed = JSON.parse(saved);
      const normalizedSavedId = normalizeSpeciesId(parsed.speciesId);
      const normalizedUnlocked = migrateUnlockedList(parsed.unlockedSpecies || ['EGG']);
      const normalizedSecretHistory = migrateUnlockedList(parsed.secretHistory || []);
      const elapsed = Math.max(0, Math.floor((now - (parsed.lastUpdated || now)) / 1000));
      const decay = Math.floor(elapsed / 90);
      const energyGain = Math.floor(elapsed / 15);
      const savedSpec = SPECIES[normalizedSavedId] || SPECIES.EGG;
      const isAdult = savedSpec.stage === 'ADULT';
      const nextClean = Math.max(0, (parsed.cleanliness ?? 90) - decay);

      // 무료 시절에 해금된 스킨 내역 1회 초기화 (이후 구매 내역은 유지)
      const needsSkinReset = (parsed.skinMigrationVersion ?? 0) < SKIN_MIGRATION_VERSION;
      const savedUnlockedSkins = needsSkinReset
        ? [DEFAULT_SKIN_KEY]
        : Array.isArray(parsed.unlockedSkins)
        ? parsed.unlockedSkins.filter((k) => Boolean(SHELL_SKINS[k]))
        : [DEFAULT_SKIN_KEY];
      const nextUnlockedSkins = savedUnlockedSkins.includes(DEFAULT_SKIN_KEY)
        ? savedUnlockedSkins
        : [DEFAULT_SKIN_KEY, ...savedUnlockedSkins];
      const savedSkin = needsSkinReset
        ? DEFAULT_SKIN_KEY
        : SHELL_SKINS[parsed.skin]
        ? parsed.skin
        : DEFAULT_SKIN_KEY;

      // 구버전 세이브에 stageAgeSeconds가 없으면 누적 ageSeconds가 임계값을 넘겨 즉시 스킵되는 것을 방지
      const baseStageAge =
        typeof parsed.stageAgeSeconds === 'number'
          ? parsed.stageAgeSeconds
          : savedSpec.stage === 'EGG'
          ? Math.min(parsed.ageSeconds || 0, 299)
          : savedSpec.stage === 'BABY'
          ? Math.min(parsed.ageSeconds || 0, 3599)
          : savedSpec.stage === 'KID'
          ? Math.min(parsed.ageSeconds || 0, 21599)
          : savedSpec.stage === 'TEEN'
          ? Math.min(parsed.ageSeconds || 0, 86399)
          : 0;

      return {
        ...INITIAL_STATE,
        ...parsed,
        userId: parsed.userId || createUserId(),
        nickname: parsed.nickname || '다마친구',
        speciesId: normalizedSavedId,
        plazaAvatarId:
          normalizeSpeciesId(parsed.plazaAvatarId) ||
          (normalizedSavedId !== 'EGG' ? normalizedSavedId : 'BABY_MARU'),
        unlockedSpecies: normalizedUnlocked,
        secretHistory: normalizedSecretHistory,
        skin: savedSkin,
        unlockedSkins: nextUnlockedSkins,
        skinMigrationVersion: SKIN_MIGRATION_VERSION,
        hunger: Math.max(0, (parsed.hunger ?? 75) - decay),
        happiness: Math.max(0, (parsed.happiness ?? 75) - decay),
        cleanliness: nextClean,
        energy: Math.min(100, (parsed.energy ?? 100) + energyGain),
        poopCount:
          savedSpec.stage === 'EGG'
            ? 0
            : Math.min(
                3,
                (parsed.poopCount || 0) +
                  (nextClean < 60
                    ? Math.min(3, Math.floor(elapsed / 1800) + (elapsed >= 900 ? 1 : 0))
                    : Math.floor(elapsed / 3600))
              ),
        ageSeconds: (parsed.ageSeconds || 0) + elapsed,
        stageAgeSeconds: isAdult ? 0 : baseStageAge + elapsed,
        adultSeconds: isAdult ? (parsed.adultSeconds || 0) + elapsed : 0,
        adultEnteredAt: isAdult
          ? parsed.adultEnteredAt || now - ((parsed.adultSeconds || 0) + elapsed) * 1000
          : null,
        snacksToday: parsed.snackDate === today ? parsed.snacksToday || 0 : 0,
        snackDate: today,
        touchCountToday: parsed.touchDate === today ? parsed.touchCountToday || 0 : 0,
        touchDate: today,
      };
    } catch {
      return {
        ...INITIAL_STATE,
        userId: createUserId(),
        snackDate: today,
        touchDate: today,
      };
    }
  });

  const [lcdScreen, setLcdScreen] = useState('PET');
  const [foodPage, setFoodPage] = useState(0);
  const [shopTab, setShopTab] = useState('SKIN');
  const [skinPage, setSkinPage] = useState(0);
  const [selectedMenuIdx, setSelectedMenuIdx] = useState(0);
  const [showDex, setShowDex] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [showPlaza, setShowPlaza] = useState(false);
  const [devUnlocked, setDevUnlocked] = useState(false);
  const [actionState, setActionState] = useState('IDLE');
  const [isMuted, setIsMuted] = useState(false);
  const [nowTs, setNowTs] = useState(() => Date.now());
  const [shellScale, setShellScale] = useState(calcOptimalScale);

  // 표준시 기준 일일 IR 대전 보상 카운트
  const [irBattleMeta, setIrBattleMeta] = useState(() => {
    const today = getStandardDateStr();
    const saved = localStorage.getItem(IR_BATTLE_STORAGE_KEY);
    if (!saved) return { date: today, wins: 0 };
    try {
      const parsed = JSON.parse(saved);
      return parsed.date === today
        ? { date: today, wins: parsed.wins || 0 }
        : { date: today, wins: 0 };
    } catch {
      return { date: today, wins: 0 };
    }
  });

  // 상단 네온 전광판 상태
  const [tickerText, setTickerText] = useState('');
  const [tickerActive, setTickerActive] = useState(false);
  const [tickerHighlight, setTickerHighlight] = useState(false);
  const [tickerRunId, setTickerRunId] = useState(0);

  const [direction, setDirection] = useState(1);
  const [frame, setFrame] = useState(0);
  const [reaction, setReaction] = useState('');

  const [walkX, setWalkX] = useState(0);
  const [heartBursts, setHeartBursts] = useState([]);

  const lastHintAlertRef = useRef(0);
  const devTapRef = useRef({ count: 0, lastTime: 0 });
  const lastMsgKeyRef = useRef(null);
  const highlightTimerRef = useRef(null);
  const lastTouchAtRef = useRef(0);

  useEffect(() => {
    const handleResize = () => setShellScale(calcOptimalScale());
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...pet, lastUpdated: Date.now() }));
  }, [pet]);

  useEffect(() => {
    localStorage.setItem(IR_BATTLE_STORAGE_KEY, JSON.stringify(irBattleMeta));
  }, [irBattleMeta]);

  const triggerSingleTicker = (singleMessage) => {
    setTickerText(singleMessage);
    setTickerActive(true);
    setTickerHighlight(true);
    setTickerRunId((id) => id + 1);

    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = setTimeout(() => {
      setTickerHighlight(false);
    }, 6000);
  };

  useEffect(() => {
    if (!isFirebaseConfigured()) return;

    const fetchLatestTicker = async () => {
      try {
        const res = await fetch(`${FIREBASE_DB_URL}/plaza/messages.json?orderBy="$key"&limitToLast=1`);
        const data = await res.json();
        if (!data) return;

        const keys = Object.keys(data);
        const latestKey = keys[keys.length - 1];
        if (!latestKey || latestKey === lastMsgKeyRef.current) return;

        lastMsgKeyRef.current = latestKey;
        const latestMsg = data[latestKey];
        if (latestMsg) {
          const text = latestMsg.isSystem
            ? latestMsg.text
            : `[${latestMsg.sender}] ${latestMsg.text}`;
          triggerSingleTicker(text);
        }
      } catch {
        // 무시
      }
    };

    fetchLatestTicker();
    const tickerTimer = setInterval(fetchLatestTicker, 3000);
    return () => clearInterval(tickerTimer);
  }, [showPlaza]);

  useEffect(() => {
    if (!isFirebaseConfigured() || !pet.userId) return;

    const checkGifts = async () => {
      try {
        const res = await fetch(`${FIREBASE_DB_URL}/plaza/gifts/${pet.userId}.json`);
        const gifts = await res.json();
        if (!gifts) return;

        await fetch(`${FIREBASE_DB_URL}/plaza/gifts/${pet.userId}.json`, { method: 'DELETE' });

        const list = Object.values(gifts);
        if (list.length > 0) {
          const latest = list[list.length - 1];
          sfx.win();
          triggerAction('HAPPY');
          setPet((p) => {
            let addHappiness = 0;
            let addHunger = 0;
            let addCoins = 0;
            list.forEach((g) => {
              if (g.type === 'HEART') addHappiness += 15;
              if (g.type === 'CAKE') addHunger += 15;
              if (g.type === 'COIN') addCoins += Math.max(1, Number(g.amount) || 20);
            });
            return {
              ...p,
              happiness: Math.min(100, p.happiness + addHappiness),
              hunger: Math.min(100, p.hunger + addHunger),
              coins: (p.coins || 0) + addCoins,
            };
          });
          triggerReaction(`🎁 [${latest.from}]님의 선물 도착!`);
        }
      } catch {
        // 무시
      }
    };

    const giftTimer = setInterval(checkGifts, 5000);
    return () => clearInterval(giftTimer);
  }, [pet.userId]);

  const handleSecretBadgeTap = () => {
    if (devUnlocked) return;
    const now = Date.now();
    if (now - devTapRef.current.lastTime < 600) {
      devTapRef.current.count += 1;
    } else {
      devTapRef.current.count = 1;
    }
    devTapRef.current.lastTime = now;

    if (devTapRef.current.count >= 5) {
      devTapRef.current.count = 0;
      const input = window.prompt('Developer Passcode:');
      if (input === DEV_PASSCODE) {
        sfx.confirm();
        setDevUnlocked(true);
        triggerReaction('DEV 모드 활성화 🛠️');
      }
    }
  };

  const applyEvolvedState = (prev, nextSpeciesId) => {
    const evolvedSpec = SPECIES[nextSpeciesId] || SPECIES.ADULT_MAMETCHI;
    const dexKey = evolvedSpec.isSecretVariant ? 'LEGEND_SECRET' : nextSpeciesId;
    const nextUnlockedSpecies = prev.unlockedSpecies?.includes(dexKey)
      ? prev.unlockedSpecies
      : [...(prev.unlockedSpecies || ['EGG']), dexKey];

    let nextSecretHistory = prev.secretHistory || [];
    if (evolvedSpec.isSecretVariant && !nextSecretHistory.includes(nextSpeciesId)) {
      nextSecretHistory = [...nextSecretHistory, nextSpeciesId];
    }

    let nextSkin = prev.skin;
    let nextUnlockedSkins = prev.unlockedSkins || [DEFAULT_SKIN_KEY];

    if (evolvedSpec.bonusSkin && SHELL_SKINS[evolvedSpec.bonusSkin]) {
      nextSkin = evolvedSpec.bonusSkin;
      if (!nextUnlockedSkins.includes(evolvedSpec.bonusSkin)) {
        nextUnlockedSkins = [...nextUnlockedSkins, evolvedSpec.bonusSkin];
      }
    }

    return {
      speciesId: nextSpeciesId,
      plazaAvatarId: nextSpeciesId,
      unlockedSpecies: nextUnlockedSpecies,
      secretHistory: nextSecretHistory,
      skin: nextSkin,
      unlockedSkins: nextUnlockedSkins,
      stageAgeSeconds: 0,
      adultEnteredAt:
        evolvedSpec.stage === 'ADULT' ? prev.adultEnteredAt || Date.now() : null,
      evolvedSpec,
    };
  };

  useEffect(() => {
    const loop = setInterval(() => {
      const tickNow = Date.now();
      const currentDay = getStandardDateStr(tickNow);
      setNowTs(tickNow);

      setPet((prev) => {
        const nextAge = (prev.ageSeconds || 0) + 1;
        const nextStageAge = (prev.stageAgeSeconds ?? 0) + 1;
        const currentSpec = SPECIES[prev.speciesId] || SPECIES.EGG;
        const isAdult = currentSpec.stage === 'ADULT';
        const nextAdultSec = isAdult ? (prev.adultSeconds || 0) + 1 : 0;
        const nextAdultEnteredAt = isAdult
          ? prev.adultEnteredAt || tickNow - nextAdultSec * 1000
          : null;
        const nextSnacksToday = prev.snackDate === currentDay ? prev.snacksToday || 0 : 0;
        const nextTouchesToday = prev.touchDate === currentDay ? prev.touchCountToday || 0 : 0;

        let evolvedPatch = {
          speciesId: prev.speciesId,
          plazaAvatarId: prev.plazaAvatarId,
          unlockedSpecies: prev.unlockedSpecies || ['EGG'],
          secretHistory: prev.secretHistory || [],
          skin: prev.skin,
          unlockedSkins: prev.unlockedSkins || [DEFAULT_SKIN_KEY],
          stageAgeSeconds: nextStageAge,
          adultEnteredAt: nextAdultEnteredAt,
        };

        const evoStatus = checkEvolutionStatus({
          ...prev,
          ageSeconds: nextAge,
          stageAgeSeconds: nextStageAge,
        });
        if (evoStatus.ready) {
          const nextSpeciesId = evolveCrossRandom(currentSpec.stage, prev.careStats, prev);
          const applied = applyEvolvedState(prev, nextSpeciesId);
          evolvedPatch = {
            speciesId: applied.speciesId,
            plazaAvatarId: applied.plazaAvatarId,
            unlockedSpecies: applied.unlockedSpecies,
            secretHistory: applied.secretHistory,
            skin: applied.skin,
            unlockedSkins: applied.unlockedSkins,
            stageAgeSeconds: 0,
            adultEnteredAt: applied.adultEnteredAt,
          };
          sfx.evolve();
          triggerAction('HAPPY');
          triggerReaction(
            applied.evolvedSpec.bonusSkin
              ? `시크릿! ${applied.evolvedSpec.name} + 전용스킨! 🎁`
              : `${applied.evolvedSpec.name} 진화! ✨`
          );
        } else if (evoStatus.reason && tickNow - lastHintAlertRef.current > 45000) {
          triggerReaction(evoStatus.reason);
          lastHintAlertRef.current = tickNow;
        }

        const nextEnergy =
          nextAge % 15 === 0 ? Math.min(100, (prev.energy ?? 100) + 1) : (prev.energy ?? 100);

        if (nextAge % 90 === 0 && currentSpec.stage !== 'EGG') {
          const nextClean = Math.max(0, prev.cleanliness - 1);
          const poopChance = nextClean < 40 ? 0.35 : nextClean < 65 ? 0.2 : 0.08;
          const addPoop = Math.random() < poopChance ? 1 : 0;

          return {
            ...prev,
            ...evolvedPatch,
            ageSeconds: nextAge,
            adultSeconds: nextAdultSec,
            snacksToday: nextSnacksToday,
            snackDate: currentDay,
            touchCountToday: nextTouchesToday,
            touchDate: currentDay,
            energy: nextEnergy,
            hunger: Math.max(0, prev.hunger - 1),
            happiness: Math.max(0, prev.happiness - 1),
            cleanliness: nextClean,
            poopCount: Math.min(3, prev.poopCount + addPoop),
          };
        }

        return {
          ...prev,
          ...evolvedPatch,
          ageSeconds: nextAge,
          adultSeconds: nextAdultSec,
          snacksToday: nextSnacksToday,
          snackDate: currentDay,
          touchCountToday: nextTouchesToday,
          touchDate: currentDay,
          energy: nextEnergy,
        };
      });
    }, 1000);

    return () => clearInterval(loop);
  }, []);

  useEffect(() => {
    const animTimer = setInterval(() => {
      setFrame((f) => (f === 0 ? 1 : 0));

      if (Math.random() < 0.28) {
        setDirection((d) => {
          const nextDir = -d;
          setWalkX((x) => {
            const step = nextDir * 6;
            return Math.max(-18, Math.min(18, x + step));
          });
          return nextDir;
        });
      }
    }, 520);

    return () => clearInterval(animTimer);
  }, []);

  const triggerReaction = (text) => {
    setReaction(text);
    setTimeout(() => setReaction(''), 2500);
  };

  const triggerAction = (state) => {
    setActionState(state);
    setTimeout(() => setActionState('IDLE'), 1800);
  };

  const applyStatDelta = (prevStats = {}, deltaMap = {}) => {
    const next = {
      sky: prevStats.sky || 1,
      land: prevStats.land || 1,
      water: prevStats.water || 1,
    };
    Object.entries(deltaMap).forEach(([k, v]) => {
      next[k] = (next[k] || 1) + (v || 0);
    });
    return next;
  };

  const handlePetTouch = () => {
    const now = Date.now();
    const today = getStandardDateStr(now);
    const currentTouches = pet.touchDate === today ? pet.touchCountToday || 0 : 0;
    const canGainHappy =
      now - lastTouchAtRef.current >= TOUCH_COOLDOWN_MS && currentTouches < TOUCH_DAILY_LIMIT;

    lastTouchAtRef.current = now;
    sfx.beep();
    triggerAction('HAPPY');

    const id = Date.now() + Math.random();
    setHeartBursts((prev) => [...prev.slice(-2), id]);
    setTimeout(() => {
      setHeartBursts((prev) => prev.filter((item) => item !== id));
    }, 900);

    if (!canGainHappy) {
      if (currentTouches >= TOUCH_DAILY_LIMIT) {
        triggerReaction('오늘 쓰다듬기 보너스 완료 💕');
      }
      return;
    }

    setPet((p) => ({
      ...p,
      happiness: Math.min(100, (p.happiness || 0) + 1),
      touchCountToday: (p.touchDate === today ? p.touchCountToday || 0 : 0) + 1,
      touchDate: today,
    }));
  };

  const toggleMute = () => {
    const nextMuted = !isMuted;
    sfx.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted) sfx.beep();
  };

  const startNextGeneration = (isHardReset = false) => {
    sfx.confirm();
    const today = getStandardDateStr();
    if (isHardReset) {
      setPet((prev) => ({
        ...INITIAL_STATE,
        userId: prev.userId,
        nickname: prev.nickname,
        snackDate: today,
        touchDate: today,
      }));
    } else {
      setPet((prev) => ({
        ...INITIAL_STATE,
        userId: prev.userId,
        nickname: prev.nickname,
        plazaAvatarId: prev.plazaAvatarId,
        snackDate: today,
        touchDate: today,
        coins: prev.coins + 50,
        skin: prev.skin || DEFAULT_SKIN_KEY,
        unlockedSkins: Array.from(new Set([DEFAULT_SKIN_KEY, ...(prev.unlockedSkins || [])])),
        unlockedSpecies: prev.unlockedSpecies,
        secretHistory: prev.secretHistory || [],
      }));
    }
    setLcdScreen('PET');
    setShowDex(false);
    setShowGuide(false);
    triggerReaction(isHardReset ? '처음부터 새 알! 🥚' : '독립 완료! 2세대 알 도착 🥚');
  };

  const feedPet = (foodItem) => {
    const now = Date.now();
    const today = getStandardDateStr(now);
    const currentSnacks = pet.snackDate === today ? pet.snacksToday : 0;
    const cost = foodItem.price || 0;

    if ((pet.coins || 0) < cost) {
      sfx.beep();
      triggerReaction(`코인 부족! (${cost}🪙 필요) 💸`);
      setLcdScreen('PET');
      return;
    }

    if (foodItem.category === 'MEAL') {
      if (pet.hunger >= 92) {
        sfx.beep();
        triggerReaction('배가 꽉 찼어! (포만 92↑) 🙅');
        setLcdScreen('PET');
        return;
      }
      if (now < (pet.digestUntil || 0)) {
        const remainSec = Math.ceil((pet.digestUntil - now) / 1000);
        const min = Math.floor(remainSec / 60);
        const sec = remainSec % 60;
        sfx.beep();
        triggerReaction(`소화 중! ${min > 0 ? `${min}분 ` : ''}${sec}초 뒤 가능 ⏳`);
        setLcdScreen('PET');
        return;
      }

      const nextDigestUntil = now + 3 * 60 * 1000;
      setNowTs(now);
      sfx.eat();
      triggerAction('EAT');
      setPet((p) => ({
        ...p,
        coins: (p.coins || 0) - cost,
        hunger: Math.min(100, p.hunger + foodItem.hunger),
        happiness: Math.min(100, p.happiness + foodItem.happiness),
        energy: Math.min(100, (p.energy ?? 100) + foodItem.energy),
        digestUntil: nextDigestUntil,
        careStats: applyStatDelta(p.careStats, foodItem.stats),
      }));
      triggerReaction(`${foodItem.name} 냠! ${cost > 0 ? `(-${cost}🪙)` : '(무료)'}`);
    } else {
      if (currentSnacks >= 6) {
        sfx.beep();
        triggerReaction('오늘 간식(6/6) 끝! 내일 또 먹자 🦷');
        setLcdScreen('PET');
        return;
      }
      sfx.eat();
      triggerAction('EAT');
      setPet((p) => ({
        ...p,
        coins: (p.coins || 0) - cost,
        hunger: Math.min(100, p.hunger + foodItem.hunger),
        happiness: Math.min(100, p.happiness + foodItem.happiness),
        energy: Math.min(100, (p.energy ?? 100) + foodItem.energy),
        cleanliness: Math.min(100, p.cleanliness + foodItem.clean),
        snacksToday: currentSnacks + 1,
        snackDate: today,
        careStats: applyStatDelta(p.careStats, foodItem.stats),
      }));
      triggerReaction(`${foodItem.name} 냠! -${cost}🪙 (${currentSnacks + 1}/6)`);
    }
    setLcdScreen('PET');
  };

  const buyOrEquipSkin = (skinKey) => {
    const skinInfo = SHELL_SKINS[skinKey];
    if (!skinInfo) return;

    const isDefault = skinKey === DEFAULT_SKIN_KEY;
    const isUnlocked = isDefault || pet.unlockedSkins?.includes(skinKey);

    if (isUnlocked) {
      sfx.confirm();
      setPet((p) => ({
        ...p,
        skin: skinKey,
        unlockedSkins: Array.from(new Set([DEFAULT_SKIN_KEY, ...(p.unlockedSkins || [])])),
      }));
      triggerReaction(`${skinInfo.name} 장착! 🎨`);
      return;
    }

    if ((pet.coins || 0) < STANDARD_SKIN_PRICE) {
      sfx.beep();
      triggerReaction(`코인 부족! (${STANDARD_SKIN_PRICE}🪙 필요)`);
      return;
    }

    sfx.win();
    setPet((p) => ({
      ...p,
      coins: (p.coins || 0) - STANDARD_SKIN_PRICE,
      skin: skinKey,
      unlockedSkins: Array.from(new Set([DEFAULT_SKIN_KEY, ...(p.unlockedSkins || []), skinKey])),
    }));
    triggerReaction(`${skinInfo.name} 해금 완료! 🎉`);
  };

  const buyEnergyDrink = () => {
    if ((pet.energy ?? 100) >= 95) {
      sfx.beep();
      triggerReaction('체력이 충분해요! (95↑) ⚡');
      return;
    }
    if ((pet.coins || 0) < ENERGY_DRINK_PRICE) {
      sfx.beep();
      triggerReaction(`${ENERGY_DRINK_PRICE}🪙가 필요해요!`);
      return;
    }
    sfx.win();
    triggerAction('HAPPY');
    setPet((p) => ({
      ...p,
      coins: (p.coins || 0) - ENERGY_DRINK_PRICE,
      energy: Math.min(100, (p.energy ?? 100) + 40),
    }));
    triggerReaction('파워 충전! 체력 +40 ⚡');
    setLcdScreen('PET');
  };

  const buyAttributeFruit = (biome, label) => {
    if ((pet.coins || 0) < ATTRIBUTE_FRUIT_PRICE) {
      sfx.beep();
      triggerReaction(`${ATTRIBUTE_FRUIT_PRICE}🪙가 필요해요!`);
      return;
    }
    sfx.eat();
    triggerAction('HAPPY');
    setPet((p) => ({
      ...p,
      coins: (p.coins || 0) - ATTRIBUTE_FRUIT_PRICE,
      happiness: Math.min(100, (p.happiness || 0) + 7),
      careStats: applyStatDelta(p.careStats, { [biome]: 5 }),
    }));
    triggerReaction(`${label} 열매 섭취! (+5, 행복+7) 🍎`);
    setLcdScreen('PET');
  };

  const buyReincarnationOrb = () => {
    const currentSpec = SPECIES[pet.speciesId] || SPECIES.EGG;
    if (currentSpec.stage !== 'ADULT') {
      sfx.beep();
      triggerReaction('최종 성체만 사용할 수 있어요! 🔮');
      return;
    }
    if ((pet.coins || 0) < REINCARNATION_ORB_PRICE) {
      sfx.beep();
      triggerReaction(`${REINCARNATION_ORB_PRICE}🪙가 필요해요!`);
      return;
    }

    const nextSpeciesId = reincarnateAdult(
      pet.speciesId,
      pet.careStats,
      pet.unlockedSpecies,
      pet.gameWins || 0
    );
    const applied = applyEvolvedState(pet, nextSpeciesId);

    sfx.evolve();
    triggerAction('HAPPY');
    setPet((p) => ({
      ...p,
      ...applied,
      coins: (p.coins || 0) - REINCARNATION_ORB_PRICE,
    }));
    setLcdScreen('PET');
    triggerReaction(
      applied.evolvedSpec.bonusSkin
        ? `시크릿 환생! ${applied.evolvedSpec.name} + 전용스킨 🎁`
        : `${applied.evolvedSpec.name}(으)로 환생 완료! 🔮✨`
    );
  };

  const executeMenuAction = (type) => {
    sfx.confirm();
    if (type === 'DEX') {
      setShowDex(true);
      return;
    }
    if (type === 'SHOP') {
      setLcdScreen('SHOP');
      return;
    }
    if (type === 'STATUS') {
      setLcdScreen('STATUS');
      return;
    }

    const currentSpec = SPECIES[pet.speciesId] || SPECIES.EGG;
    if (currentSpec.stage === 'EGG') {
      const remainSec = Math.max(0, 300 - (pet.stageAgeSeconds ?? pet.ageSeconds ?? 0));
      triggerReaction(`부화까지 ${Math.ceil(remainSec / 60)}분 남음 🥚`);
      return;
    }

    if (type === 'FEED') {
      setNowTs(Date.now());
      setLcdScreen('FOOD');
    } else if (type === 'PLAY') {
      if ((pet.energy ?? 100) < 12) {
        sfx.beep();
        triggerReaction('체력 부족! 밥이나 간식 필요 ⚡');
        return;
      }
      setLcdScreen('GAME');
    } else if (type === 'CLEAN') {
      if (pet.poopCount === 0 && pet.cleanliness >= 90) {
        sfx.beep();
        triggerReaction('이미 깨끗해요! 🧹');
        setLcdScreen('PET');
        return;
      }
      const earnedCoins = pet.poopCount * 8;
      setPet((p) => ({
        ...p,
        cleanliness: 100,
        poopCount: 0,
        coins: (p.coins || 0) + earnedCoins,
        careStats: {
          ...p.careStats,
          water: (p.careStats?.water || 1) + (p.poopCount > 0 ? 1 : 0),
        },
      }));
      triggerAction('HAPPY');
      setLcdScreen('PET');
      triggerReaction(earnedCoins > 0 ? `청소 완료! +${earnedCoins}🪙 ✨` : '상쾌해졌어! ✨');
    }
  };

  const handlePressA = () => {
    sfx.beep();
    if (lcdScreen === 'FOOD') {
      setFoodPage((prev) => (prev === 0 ? 1 : 0));
      return;
    }
    if (lcdScreen === 'SHOP') {
      setShopTab((prev) => (prev === 'SKIN' ? 'ITEM' : 'SKIN'));
      return;
    }
    setSelectedMenuIdx((prev) => (prev + 1) % MENU_IDS.length);
  };

  const handlePressB = () => {
    if (lcdScreen === 'FOOD') {
      sfx.beep();
      setFoodPage((prev) => (prev === 0 ? 1 : 0));
      return;
    }
    if (lcdScreen === 'SHOP') {
      sfx.beep();
      setShopTab((prev) => (prev === 'SKIN' ? 'ITEM' : 'SKIN'));
      return;
    }
    executeMenuAction(MENU_IDS[selectedMenuIdx]);
  };

  const handlePressC = () => {
    sfx.beep();
    setLcdScreen('PET');
  };

  const currentSpec = SPECIES[pet.speciesId] || SPECIES.EGG;
  const standardToday = getStandardDateStr(nowTs);
  const currentHour = new Date(nowTs).getHours();
  const isSleeping = currentHour >= 23 || currentHour < 6;
  const canGraduate =
    currentSpec.stage === 'ADULT' &&
    hasPassedStandard24h(pet.adultEnteredAt, pet.adultSeconds, nowTs);
  const irWinsToday = irBattleMeta.date === standardToday ? irBattleMeta.wins : 0;

  const availableShopSkins = Object.keys(SHELL_SKINS).filter((k) => {
    const info = SHELL_SKINS[k];
    return info && !info.adminOnly;
  });
  const totalSkinPages = Math.max(1, Math.ceil(availableShopSkins.length / 4));
  const safeSkinPage = skinPage >= totalSkinPages ? 0 : skinPage;
  const pagedSkins = availableShopSkins.slice(safeSkinPage * 4, safeSkinPage * 4 + 4);

  const visibleFoods = FOOD_MENU.filter((f) =>
    foodPage === 0 ? f.category === 'MEAL' : f.category === 'SNACK'
  );
  const todaySnacksUsed = pet.snackDate === standardToday ? pet.snacksToday : 0;

  // 소화 남은 시간 실시간 계산 (MM:SS)
  const digestRemainSec = Math.max(0, Math.ceil(((pet.digestUntil || 0) - nowTs) / 1000));
  const digestMinStr = String(Math.floor(digestRemainSec / 60)).padStart(2, '0');
  const digestSecStr = String(digestRemainSec % 60).padStart(2, '0');
  const mealTabLabel = digestRemainSec > 0 ? `식사(${digestMinStr}:${digestSecStr})` : '식사(가능)';

  const tickerDuration = Math.max(5.5, Math.round(tickerText.length * 0.22));

  return (
    <div
      style={{
        width: '100vw',
        height: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 10px',
        boxSizing: 'border-box',
        position: 'relative',
        background: 'linear-gradient(180deg, #f0f9ff 0%, #e0f2fe 100%)',
        overflow: 'hidden',
      }}
    >
      {/* 네온 LED 전광판 및 LCD 애니메이션 */}
      <style>{`
        @keyframes neonMarqueeLeftToRight {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        @keyframes petBreathe {
          0%, 100% { transform: scale(1, 1); }
          50% { transform: scale(1.04, 0.96); }
        }
        @keyframes petFloatHeart {
          0% { transform: translate(-50%, 0) scale(0.75); opacity: 1; }
          65% { transform: translate(-50%, -12px) scale(1.18); opacity: 1; }
          100% { transform: translate(-50%, -20px) scale(0.95); opacity: 0; }
        }
        @keyframes neonFlashPulse {
          0%, 100% {
            border-color: #facc15;
            box-shadow: 0 0 14px rgba(250, 204, 21, 0.9), inset 0 0 10px rgba(250, 204, 21, 0.45);
          }
          50% {
            border-color: #f43f5e;
            box-shadow: 0 0 18px rgba(244, 63, 94, 0.95), inset 0 0 12px rgba(244, 63, 94, 0.55);
          }
        }
      `}</style>

      {/* 상단 영역 */}
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          zIndex: 10,
        }}
      >
        {/* 1행: 상단 유틸리티 바 */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '5px',
          }}
        >
          <div
            onClick={handleSecretBadgeTap}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              background: '#ffffff',
              border: '2px solid #bae6fd',
              borderRadius: '22px',
              padding: '6px 12px',
              color: '#0f172a',
              fontSize: '13px',
              fontWeight: '900',
              boxShadow: '0 2px 6px rgba(15, 23, 42, 0.08)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              cursor: 'pointer',
            }}
          >
            <span style={{ color: '#0284c7' }}>●</span>
            <span>{currentSpec.name}</span>
          </div>

          <div style={{ display: 'flex', gap: '5px', flexShrink: 0 }}>
            <button
              onClick={() => {
                sfx.confirm();
                setShowPlaza(true);
              }}
              style={{ ...topBtnStyle, background: '#e0f2fe', borderColor: '#38bdf8', color: '#0369a1' }}
              title="실시간 광장 및 1:1 통신 대전"
            >
              📡 광장
            </button>
            <button
              onClick={() => {
                sfx.confirm();
                setShowShare(true);
              }}
              style={topBtnStyle}
              title="인증샷 저장 및 공유"
            >
              📸
            </button>
            <button
              onClick={() => {
                sfx.confirm();
                setShowGuide(true);
              }}
              style={topBtnStyle}
              title="사용 가이드"
            >
              ?
            </button>
            <button onClick={toggleMute} style={topBtnStyle} title="소리 켜기/끄기">
              {isMuted ? '🔇' : '🔊'}
            </button>
            <button
              onClick={() => {
                if (window.confirm('현재 캐릭터와 스킨을 초기화하고 새 알부터 시작할까요?')) {
                  startNextGeneration(true);
                }
              }}
              style={topBtnStyle}
              title="초기화"
            >
              🔄
            </button>
          </div>
        </div>

        {/* 2행: 실시간 광장 네온 LED 전광판 */}
        <div
          onClick={() => {
            sfx.beep();
            setTickerHighlight(false);
            setShowPlaza(true);
          }}
          title="터치하여 광장 채팅 열기"
          style={{
            width: '100%',
            height: '32px',
            background: 'linear-gradient(90deg, #090d16 0%, #111827 50%, #090d16 100%)',
            border: tickerHighlight ? '2px solid #facc15' : '2px solid #38bdf8',
            borderRadius: '14px',
            boxShadow: tickerHighlight
              ? '0 0 14px rgba(250, 204, 21, 0.9)'
              : '0 0 10px rgba(56, 189, 248, 0.3), inset 0 0 8px rgba(14, 165, 233, 0.22)',
            animation: tickerHighlight ? 'neonFlashPulse 0.85s ease-in-out infinite' : 'none',
            display: 'flex',
            alignItems: 'center',
            overflow: 'hidden',
            position: 'relative',
            cursor: 'pointer',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              background: tickerHighlight ? '#f59e0b' : '#0284c7',
              color: tickerHighlight ? '#0f172a' : '#ffffff',
              fontSize: '10.5px',
              fontWeight: '900',
              letterSpacing: '0.5px',
              padding: '0 9px',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              flexShrink: 0,
              zIndex: 2,
              boxShadow: '2px 0 8px rgba(0, 0, 0, 0.6)',
              transition: 'background 0.25s',
            }}
          >
            {tickerHighlight ? 'NEW!' : 'LIVE'}
          </div>

          <div style={{ flex: 1, overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
            {tickerActive && tickerText ? (
              <div
                key={tickerRunId}
                onAnimationEnd={() => {
                  setTickerActive(false);
                  setTickerHighlight(false);
                }}
                style={{
                  display: 'inline-block',
                  whiteSpace: 'nowrap',
                  minWidth: '100%',
                  animation: `neonMarqueeLeftToRight ${tickerDuration}s linear 3`,
                }}
              >
                <span
                  style={{
                    fontSize: '13px',
                    fontWeight: '800',
                    color: tickerHighlight ? '#fef08a' : '#7dd3fc',
                    textShadow: tickerHighlight
                      ? '0 0 7px #facc15, 0 0 14px #f59e0b'
                      : '0 0 6px #38bdf8, 0 0 12px #0284c7',
                  }}
                >
                  {tickerText}
                </span>
              </div>
            ) : (
              <div
                style={{
                  width: '100%',
                  textAlign: 'center',
                  fontSize: '11.5px',
                  fontWeight: '700',
                  color: '#94a3b8',
                  letterSpacing: '0.3px',
                }}
              >
                📡 광장 연결됨 · 터치하여 실시간 채팅 및 선물하기
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 중앙 다마고치 본체 (화면 크기에 맞춰 최대 1.62배까지 확대) */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            transform: `scale(${shellScale})`,
            transformOrigin: 'center center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'transform 0.2s ease',
          }}
        >
          <TamagotchiShell
            skinKey={pet.skin}
            isAdminMode={devUnlocked}
            coins={pet.coins}
            isSleeping={isSleeping}
            selectedMenuIdx={selectedMenuIdx}
            onPressA={handlePressA}
            onPressB={handlePressB}
            onPressC={handlePressC}
            onSelectMenu={(idx) => {
              setSelectedMenuIdx(idx);
              executeMenuAction(MENU_IDS[idx]);
            }}
          >
            {/* LCD 식사 및 간식 화면 */}
            {lcdScreen === 'FOOD' && (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '1.5px',
                  color: '#0f172a',
                  boxSizing: 'border-box',
                  overflow: 'hidden',
                }}
              >
                <div style={{ display: 'flex', gap: '2px', width: '100%', flexShrink: 0 }}>
                  <button
                    onClick={() => { sfx.beep(); setFoodPage(0); }}
                    style={{
                      flex: 1,
                      background: foodPage === 0 ? '#1e293b' : 'rgba(15,23,42,0.08)',
                      color: foodPage === 0 ? '#f8fafc' : '#0f172a',
                      border: '1px solid #1e293b',
                      borderRadius: '2px',
                      fontSize: '7.2px',
                      fontWeight: '800',
                      padding: '1.5px 0',
                      lineHeight: 1.1,
                      cursor: 'pointer',
                    }}
                  >
                    {mealTabLabel}
                  </button>
                  <button
                    onClick={() => { sfx.beep(); setFoodPage(1); }}
                    style={{
                      flex: 1,
                      background: foodPage === 1 ? '#1e293b' : 'rgba(15,23,42,0.08)',
                      color: foodPage === 1 ? '#f8fafc' : '#0f172a',
                      border: '1px solid #1e293b',
                      borderRadius: '2px',
                      fontSize: '7.2px',
                      fontWeight: '800',
                      padding: '1.5px 0',
                      lineHeight: 1.1,
                      cursor: 'pointer',
                    }}
                  >
                    간식({todaySnacksUsed}/6)
                  </button>
                </div>

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5px' }}>
                  {visibleFoods.map((item) => {
                    const canAfford = (pet.coins || 0) >= (item.price || 0);
                    const isMealCooling = item.category === 'MEAL' && digestRemainSec > 0;
                    const isReady = canAfford && !isMealCooling;

                    return (
                      <button
                        key={item.id}
                        onClick={() => feedPet(item)}
                        style={{
                          ...lcdBtnStyle,
                          flex: 1,
                          padding: '1px 3px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'center',
                          alignItems: 'stretch',
                          gap: '0.5px',
                          textAlign: 'left',
                          lineHeight: 1.05,
                          overflow: 'hidden',
                          background: isReady ? 'rgba(255, 255, 255, 0.55)' : 'rgba(100, 116, 139, 0.22)',
                          border: isReady ? '1px solid #334155' : '1px dashed #64748b',
                          opacity: isReady ? 1 : 0.48,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '7.8px', fontWeight: '900' }}>
                          <span style={{ color: isReady ? '#0f172a' : '#475569' }}>{item.name}</span>
                          <span
                            style={{
                              background:
                                item.price === 0
                                  ? 'rgba(22, 163, 74, 0.2)'
                                  : canAfford
                                  ? 'rgba(15, 23, 42, 0.12)'
                                  : 'rgba(239, 68, 68, 0.22)',
                              color: !canAfford ? '#991b1b' : '#0f172a',
                              padding: '0 3px',
                              borderRadius: '2px',
                              fontSize: '7.2px',
                            }}
                          >
                            {item.price === 0 ? '무료' : `${item.price}🪙`}
                          </span>
                        </div>
                        <div
                          style={{
                            fontSize: '6.5px',
                            fontWeight: '700',
                            color: isReady ? '#1e293b' : '#475569',
                            letterSpacing: '-0.3px',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {item.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {lcdScreen === 'GAME' && (
              <MiniGame
                winStreak={pet.winStreak || 0}
                onFinish={(bonus, msg, customCoins, bonusWins, isWin, gameTypeOrBonus) => {
                  const isBonusObj = gameTypeOrBonus && typeof gameTypeOrBonus === 'object';
                  const gameType = isBonusObj ? gameTypeOrBonus.type : gameTypeOrBonus || 'SKY';

                  const fallbackDelta = isBonusObj
                    ? gameTypeOrBonus.stats || {}
                    : gameType === 'LAND'
                    ? isWin
                      ? { land: 2, water: 1 }
                      : { land: 1 }
                    : gameType === 'WATER'
                    ? isWin
                      ? { water: 2, sky: 1 }
                      : { water: 1 }
                    : isWin
                    ? { sky: 2, land: 1 }
                    : { sky: 1 };

                  setPet((p) => ({
                    ...p,
                    energy: Math.max(0, (p.energy ?? 100) - 12),
                    happiness: Math.min(100, p.happiness + bonus),
                    coins: (p.coins || 0) + customCoins,
                    gameWins: (p.gameWins || 0) + bonusWins,
                    winStreak: isWin ? (p.winStreak || 0) + 1 : 0,
                    careStats: applyStatDelta(p.careStats, fallbackDelta),
                  }));
                  triggerAction('HAPPY');
                  setLcdScreen('PET');
                  triggerReaction(`${msg} +${customCoins}🪙`);
                }}
                onClose={() => setLcdScreen('PET')}
              />
            )}

            {lcdScreen === 'SHOP' && (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '2px',
                  color: '#0f172a',
                  boxSizing: 'border-box',
                  overflow: 'hidden',
                }}
              >
                <div style={{ display: 'flex', gap: '3px', width: '100%', flexShrink: 0 }}>
                  <button
                    onClick={() => { sfx.beep(); setShopTab('SKIN'); }}
                    style={{
                      flex: 1,
                      background: shopTab === 'SKIN' ? '#1e293b' : 'rgba(15,23,42,0.08)',
                      color: shopTab === 'SKIN' ? '#f8fafc' : '#0f172a',
                      border: '1px solid #1e293b',
                      borderRadius: '3px',
                      fontSize: '8.2px',
                      fontWeight: '800',
                      padding: '1.5px 0',
                      cursor: 'pointer',
                    }}
                  >
                    스킨({availableShopSkins.length})
                  </button>
                  <button
                    onClick={() => { sfx.beep(); setShopTab('ITEM'); }}
                    style={{
                      flex: 1,
                      background: shopTab === 'ITEM' ? '#1e293b' : 'rgba(15,23,42,0.08)',
                      color: shopTab === 'ITEM' ? '#f8fafc' : '#0f172a',
                      border: '1px solid #1e293b',
                      borderRadius: '3px',
                      fontSize: '8.2px',
                      fontWeight: '800',
                      padding: '1.5px 0',
                      cursor: 'pointer',
                    }}
                  >
                    아이템(5)
                  </button>
                </div>

                {shopTab === 'SKIN' ? (
                  <div style={{ flex: 1, width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '2px' }}>
                    <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2px', width: '100%' }}>
                      {pagedSkins.map((key) => {
                        const info = SHELL_SKINS[key];
                        const isDefault = key === DEFAULT_SKIN_KEY;
                        const unlocked = isDefault || pet.unlockedSkins?.includes(key);
                        const equipped = pet.skin === key;
                        const price = isDefault ? 0 : STANDARD_SKIN_PRICE;
                        const canAfford = unlocked || (pet.coins || 0) >= price;

                        return (
                          <button
                            key={key}
                            onClick={() => buyOrEquipSkin(key)}
                            style={{
                              background: equipped
                                ? '#1e293b'
                                : canAfford
                                ? 'rgba(255,255,255,0.55)'
                                : 'rgba(100, 116, 139, 0.22)',
                              color: equipped ? '#f8fafc' : canAfford ? '#0f172a' : '#475569',
                              border: canAfford ? '1px solid #334155' : '1px dashed #64748b',
                              borderRadius: '3px',
                              fontSize: '7.8px',
                              fontWeight: '800',
                              padding: '2px 2px',
                              cursor: 'pointer',
                              opacity: canAfford ? 1 : 0.48,
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center',
                              lineHeight: 1.12,
                            }}
                          >
                            <span>{info.name.slice(0, 5)}</span>
                            <span style={{ fontSize: '7px', color: equipped ? '#bae6fd' : !canAfford ? '#991b1b' : '#334155' }}>
                              {unlocked ? (equipped ? '✓ 장착중' : '착용하기') : `${price}🪙`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <button
                      onClick={() => { sfx.beep(); setSkinPage((p) => (p + 1) % totalSkinPages); }}
                      style={{
                        width: '100%',
                        background: 'rgba(15,23,42,0.14)',
                        border: '1px solid #334155',
                        borderRadius: '3px',
                        fontSize: '7.8px',
                        fontWeight: '800',
                        padding: '1.5px',
                        cursor: 'pointer',
                        color: '#0f172a',
                        flexShrink: 0,
                      }}
                    >
                      다음 스킨 ▶ ({safeSkinPage + 1}/{totalSkinPages})
                    </button>
                  </div>
                ) : (
                  <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2px', width: '100%' }}>
                    {[
                      { id: 'DRINK', label: '⚡드링크', price: ENERGY_DRINK_PRICE, desc: '체력+40', action: buyEnergyDrink },
                      { id: 'SKY', label: '🍑하늘열매', price: ATTRIBUTE_FRUIT_PRICE, desc: '하늘+5 행복+7', action: () => buyAttributeFruit('sky', '하늘') },
                      { id: 'LAND', label: '🍏대지열매', price: ATTRIBUTE_FRUIT_PRICE, desc: '대지+5 행복+7', action: () => buyAttributeFruit('land', '대지') },
                      { id: 'WATER', label: '🫐바다열매', price: ATTRIBUTE_FRUIT_PRICE, desc: '바다+5 행복+7', action: () => buyAttributeFruit('water', '바다') },
                    ].map((it) => {
                      const canAfford = (pet.coins || 0) >= it.price;
                      return (
                        <button
                          key={it.id}
                          onClick={it.action}
                          style={{
                            ...shopGridItemStyle,
                            padding: '1.5px 2px',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'center',
                            lineHeight: 1.1,
                            background: canAfford ? 'rgba(255,255,255,0.55)' : 'rgba(100, 116, 139, 0.22)',
                            border: canAfford ? '1px solid #334155' : '1px dashed #64748b',
                            opacity: canAfford ? 1 : 0.48,
                          }}
                        >
                          <div style={{ fontSize: '7.5px', fontWeight: '900', color: canAfford ? '#0f172a' : '#475569' }}>
                            {it.label} <span style={{ color: !canAfford ? '#991b1b' : '#0369a1' }}>{it.price}🪙</span>
                          </div>
                          <div style={{ fontSize: '6.7px', fontWeight: '700', color: canAfford ? '#1e293b' : '#475569' }}>
                            {it.desc}
                          </div>
                        </button>
                      );
                    })}

                    {(() => {
                      const canUseOrb = currentSpec.stage === 'ADULT' && (pet.coins || 0) >= REINCARNATION_ORB_PRICE;
                      return (
                        <button
                          onClick={buyReincarnationOrb}
                          style={{
                            ...shopGridItemStyle,
                            gridColumn: '1 / -1',
                            padding: '2px 4px',
                            background: canUseOrb ? 'rgba(254, 240, 138, 0.8)' : 'rgba(100, 116, 139, 0.22)',
                            border: canUseOrb ? '1px solid #854d0e' : '1px dashed #64748b',
                            opacity: canUseOrb ? 1 : 0.48,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            lineHeight: 1.1,
                          }}
                        >
                          <span style={{ fontSize: '7.6px', fontWeight: '900', color: canUseOrb ? '#0f172a' : '#475569' }}>
                            🔮 환생구슬 <span style={{ fontSize: '6.5px', fontWeight: '700' }}>(다른 성체 변신)</span>
                          </span>
                          <span style={{ fontSize: '7.3px', fontWeight: '900', color: !canUseOrb ? '#991b1b' : '#854d0e' }}>
                            {REINCARNATION_ORB_PRICE}🪙
                          </span>
                        </button>
                      );
                    })()}
                  </div>
                )}
              </div>
            )}

            {/* LCD 상태 화면 */}
            {lcdScreen === 'STATUS' && (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  fontSize: '7.8px',
                  color: '#0f172a',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '1px',
                  padding: '1px 2px',
                  background: 'rgba(255, 255, 255, 0.52)',
                  borderRadius: '5px',
                  boxSizing: 'border-box',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    textAlign: 'center',
                    borderBottom: '1px solid rgba(51,65,85,0.45)',
                    paddingBottom: '1px',
                    fontWeight: '900',
                    fontSize: '7.8px',
                    lineHeight: 1.1,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {currentSpec.name} (단계 {Math.floor((pet.stageAgeSeconds ?? 0) / 60)}분 · 총 {Math.floor((pet.ageSeconds ?? 0) / 60)}분)
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5px' }}>
                  <StatGauge label="포만" value={pet.hunger} color="#f97316" track="rgba(255,237,213,0.9)" />
                  <StatGauge label="행복" value={pet.happiness} color="#ec4899" track="rgba(252,231,243,0.9)" />
                  <StatGauge label="체력" value={pet.energy ?? 100} color="#10b981" track="rgba(209,250,229,0.9)" />
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '1.5px',
                    width: '100%',
                  }}
                >
                  <div style={biomeBadgeStyle}>
                    <span>☁️하늘</span>
                    <strong>{pet.careStats?.sky ?? 1}</strong>
                  </div>
                  <div style={biomeBadgeStyle}>
                    <span>🌱대지</span>
                    <strong>{pet.careStats?.land ?? 1}</strong>
                  </div>
                  <div style={biomeBadgeStyle}>
                    <span>💧바다</span>
                    <strong>{pet.careStats?.water ?? 1}</strong>
                  </div>
                </div>

                {canGraduate ? (
                  <button
                    onClick={() => startNextGeneration(false)}
                    style={{
                      background: '#1e293b',
                      color: '#f8fafc',
                      border: 'none',
                      borderRadius: '3px',
                      fontSize: '7.4px',
                      fontWeight: '800',
                      padding: '1.5px',
                      lineHeight: 1.1,
                      cursor: 'pointer',
                    }}
                  >
                    🥚 2세대 알 물려받기
                  </button>
                ) : (
                  <div
                    style={{
                      fontSize: '7.2px',
                      fontWeight: '900',
                      textAlign: 'center',
                      lineHeight: 1.1,
                      paddingBottom: '1px',
                      color: '#0f172a',
                    }}
                  >
                    승리 {pet.gameWins || 0}회 · 도감 {pet.unlockedSpecies?.length || 1}/35
                  </div>
                )}
              </div>
            )}

            {lcdScreen === 'PET' && (
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  overflow: 'hidden',
                  boxSizing: 'border-box',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {/* 상단 반응 말풍선 */}
                {reaction && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '3px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      zIndex: 10,
                      fontSize: '8.5px',
                      fontWeight: '800',
                      color: '#0f172a',
                      background: 'rgba(255,255,255,0.92)',
                      border: '1px solid rgba(15,23,42,0.2)',
                      padding: '1.5px 6px',
                      borderRadius: '6px',
                      maxWidth: '92%',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {reaction}
                  </div>
                )}

                {/* 캐릭터 + 그림자 (LCD 중앙에서 살짝 아래로 고정) */}
                <div
                  onClick={handlePetTouch}
                  style={{
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transform: `translate(${walkX}px, -3.5px)`,
                    transition: 'transform 0.55s ease-in-out',
                    cursor: 'pointer',
                    maxHeight: '100%',
                  }}
                >
                  {heartBursts.map((id, idx) => {
                    const offsetX = idx % 2 === 0 ? -12 : 12;
                    return (
                      <span
                        key={id}
                        style={{
                          position: 'absolute',
                          top: '30%',
                          left: `calc(50% + ${offsetX}px)`,
                          fontSize: '13px',
                          lineHeight: 1,
                          pointerEvents: 'none',
                          zIndex: 12,
                          textShadow: '0 1px 4px rgba(15, 23, 42, 0.35)',
                          animation: 'petFloatHeart 0.9s ease-out forwards',
                        }}
                      >
                        💕
                      </span>
                    );
                  })}
                  <div
                    style={{
                      animation: isSleeping ? 'none' : 'petBreathe 2.4s ease-in-out infinite',
                      transformOrigin: 'bottom center',
                      lineHeight: 0,
                    }}
                  >
                    <PetSprite
                      speciesId={pet.speciesId}
                      direction={direction}
                      frame={frame}
                      actionState={actionState}
                      isSleeping={isSleeping}
                      isDirty={pet.cleanliness < 35}
                      lcdMode={false}
                      customSize={76}
                      style={{ maxHeight: '76px', objectFit: 'contain' }}
                    />
                  </div>

                  {/* 발밑 접지 그림자 */}
                  <div
                    style={{
                      width: '56px',
                      height: '10px',
                      marginTop: '-4px',
                      borderRadius: '999px',
                      background:
                        'radial-gradient(ellipse at center, rgba(15, 23, 42, 0.65) 0%, rgba(15, 23, 42, 0.2) 55%, rgba(15, 23, 42, 0) 78%)',
                      transform:
                        actionState === 'HAPPY' && frame === 0
                          ? 'scaleX(0.72)'
                          : frame === 1
                          ? 'scaleX(0.88)'
                          : 'scaleX(1)',
                      opacity:
                        actionState === 'HAPPY' && frame === 0
                          ? 0.4
                          : frame === 1
                          ? 0.65
                          : 0.85,
                      transition: 'transform 0.18s ease, opacity 0.18s ease',
                      pointerEvents: 'none',
                    }}
                  />
                </div>

                {/* 똥 표시: 하단 테두리 안쪽으로 고정 */}
                {pet.poopCount > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      right: '8px',
                      bottom: '10px',
                      fontSize: '12px',
                      lineHeight: 1,
                      pointerEvents: 'none',
                    }}
                  >
                    {'💩'.repeat(Math.min(pet.poopCount, 2))}
                  </span>
                )}
              </div>
            )}
          </TamagotchiShell>
        </div>
      </div>

      {/* 개발자 전용 숨겨진 테스트 바 */}
      {devUnlocked && (
        <div
          style={{
            display: 'flex',
            gap: '6px',
            flexWrap: 'wrap',
            justifyContent: 'center',
            background: 'rgba(15, 23, 42, 0.92)',
            padding: '7px 12px',
            borderRadius: '14px',
            zIndex: 20,
          }}
        >
          <button
            type="button"
            onClick={() => {
              sfx.win();
              setPet((p) => ({ ...p, coins: (p.coins || 0) + 1000, energy: 100 }));
              triggerReaction('+1000🪙 & 풀충전');
            }}
            style={devBtnStyle}
          >
            +1000🪙
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.win();
              setPet((p) => ({
                ...p,
                gameWins: Math.max(50, (p.gameWins || 0) + 50),
                careStats: { sky: 50, land: 50, water: 50 },
              }));
              triggerReaction('올스탯50 & 50승 세팅');
            }}
            style={devBtnStyle}
          >
            전설조건
          </button>
          <button
            type="button"
            onClick={() => {
              const nextId = evolveCrossRandom(currentSpec.stage, pet.careStats, pet);
              const applied = applyEvolvedState(pet, nextId);
              sfx.evolve();
              setPet((p) => ({ ...p, ...applied, hunger: 100, happiness: 100, energy: 100 }));
              triggerReaction(`진화: ${applied.evolvedSpec.name}`);
            }}
            style={devBtnStyle}
          >
            즉시진화
          </button>
          <button
            type="button"
            onClick={() => {
              const nextSec = resolveSecretVariant(pet.speciesId);
              const applied = applyEvolvedState(pet, nextSec);
              sfx.evolve();
              setPet((p) => ({ ...p, ...applied, hunger: 100, happiness: 100, energy: 100 }));
              triggerReaction(`시크릿: ${applied.evolvedSpec.name}`);
            }}
            style={devBtnStyle}
          >
            시크릿5종
          </button>
          <button
            type="button"
            onClick={async () => {
              if (!isFirebaseConfigured()) {
                alert('Firebase DB가 연결되어 있지 않습니다.');
                return;
              }
              if (!window.confirm('서버의 광장 채팅·접속자·방 기록을 모두 초기화할까요?')) return;
              try {
                await fetch(`${FIREBASE_DB_URL}/plaza.json`, { method: 'DELETE' });
                lastMsgKeyRef.current = null;
                setTickerText('');
                setTickerActive(false);
                sfx.confirm();
                triggerReaction('광장 서버 DB 초기화 완료 🧹');
              } catch {
                alert('광장 초기화 중 오류가 발생했습니다.');
              }
            }}
            style={{ ...devBtnStyle, background: '#d97706' }}
          >
            광장초기화
          </button>
          <button
            type="button"
            onClick={() => setDevUnlocked(false)}
            style={{ ...devBtnStyle, background: '#ef4444' }}
          >
            닫기
          </button>
        </div>
      )}

      {/* 통합 통신 광장 모달 */}
      {showPlaza && (
        <PlazaModal
          userId={pet.userId}
          nickname={pet.nickname}
          avatarId={pet.plazaAvatarId || 'BABY_MARU'}
          petCoins={pet.coins}
          irBattleWinsToday={irWinsToday}
          irBattleDailyLimit={5}
          onUpdateProfile={(newNick, newAvatar) => {
            setPet((p) => ({ ...p, nickname: newNick, plazaAvatarId: newAvatar }));
          }}
          onSendGiftCoin={(cost) => {
            setPet((p) => ({ ...p, coins: Math.max(0, (p.coins || 0) - cost) }));
          }}
          onWinBattleCoin={(reward) => {
            const today = getStandardDateStr();
            const currentWins = irBattleMeta.date === today ? irBattleMeta.wins : 0;
            if (currentWins >= 5) {
              sfx.beep();
              triggerReaction('오늘 IR 대전 보상(5/5) 완료! 🤝');
              return;
            }
            sfx.win();
            setIrBattleMeta({ date: today, wins: currentWins + 1 });
            setPet((p) => ({ ...p, coins: (p.coins || 0) + reward }));
            triggerReaction(`IR 대전 승리! +${reward}🪙 (${currentWins + 1}/5)`);
          }}
          onClose={() => {
            sfx.beep();
            setShowPlaza(false);
          }}
        />
      )}

      {/* 인증샷 카드 모달 */}
      {showShare && (
        <ShareCardModal
          pet={pet}
          onClose={() => {
            sfx.beep();
            setShowShare(false);
          }}
        />
      )}

      {/* 사용 가이드 모달 */}
      {showGuide && (
        <GuideModal
          onClose={() => {
            sfx.beep();
            setShowGuide(false);
          }}
        />
      )}

      {/* 진화 도감 전체화면 오버레이 모달 */}
      {showDex && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.72)',
            backdropFilter: 'blur(4px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '14px',
            boxSizing: 'border-box',
          }}
        >
          <EvolutionDexModal
            unlockedSpecies={pet.unlockedSpecies}
            secretHistory={pet.secretHistory || []}
            currentSpeciesId={pet.speciesId}
            careStats={pet.careStats}
            onClose={() => {
              sfx.beep();
              setShowDex(false);
            }}
          />
        </div>
      )}
    </div>
  );
}

function StatGauge({ label, value, color = '#1e293b', track = 'rgba(255,255,255,0.45)' }) {
  const safeVal = Math.max(0, Math.min(100, value));
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '3px', width: '100%' }}>
      <span style={{ width: '23px', fontSize: '7.6px', fontWeight: '800', lineHeight: 1 }}>{label}</span>
      <div
        style={{
          flex: 1,
          height: '7.5px',
          border: '1px solid rgba(30,41,59,0.55)',
          borderRadius: '999px',
          background: track,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${safeVal}%`,
            height: '100%',
            background: color,
            borderRadius: '999px',
            transition: 'width 0.2s ease',
          }}
        />
      </div>
      <span style={{ width: '20px', textAlign: 'right', fontSize: '7.4px', fontWeight: '800', lineHeight: 1 }}>
        {safeVal}
      </span>
    </div>
  );
}

const topBtnStyle = {
  background: '#ffffff',
  border: '1.5px solid #cbd5e1',
  borderRadius: '11px',
  color: '#0f172a',
  fontSize: '12.5px',
  fontWeight: '800',
  padding: '6px 9px',
  cursor: 'pointer',
  boxShadow: '0 2px 5px rgba(15, 23, 42, 0.08)',
};

const devBtnStyle = {
  background: '#0284c7',
  color: '#ffffff',
  border: 'none',
  borderRadius: '8px',
  fontSize: '11px',
  fontWeight: '800',
  padding: '6px 9px',
  cursor: 'pointer',
};

const lcdBtnStyle = {
  width: '100%',
  background: 'rgba(255,255,255,0.45)',
  border: '1px solid #334155',
  borderRadius: '4px',
  padding: '3px 4px',
  fontSize: '8.5px',
  color: '#0f172a',
  cursor: 'pointer',
};

const shopGridItemStyle = {
  width: '100%',
  background: 'rgba(255,255,255,0.5)',
  border: '1px solid #334155',
  borderRadius: '3px',
  padding: '2px 2px',
  fontSize: '7.5px',
  color: '#0f172a',
  cursor: 'pointer',
  textAlign: 'center',
};

const biomeBadgeStyle = {
  background: 'rgba(255, 255, 255, 0.5)',
  border: '1px solid #475569',
  borderRadius: '3px',
  padding: '1.5px 2.5px',
  fontSize: '7.1px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  color: '#0f172a',
};