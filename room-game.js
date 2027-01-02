(function () {
  'use strict';

  // =========================================================================
  // 1. Pure Game Engine (no DOM access; exported for Node testing)
  // =========================================================================
  function createRng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const ASSET_VER = '1.18.0';

  function makeItem(id, emoji, label, size) {
    return {
      id: id,
      emoji: emoji,
      label: label,
      size: size,
      img: 'images/roomgame/items/' + id + '.webp?v=' + ASSET_VER
    };
  }

  const LEVELS = [
    {
      id: 0,
      name: '신생아방',
      label: '레벨 1',
      bg: '#FFF5EE',
      bgImage: 'images/roomgame/rooms/stage0.webp?v=' + ASSET_VER,
      accent: '#F6D7C3',
      decor: ['🛏️', '🧺', '🌙'],
      items: [
        makeItem('diaper', '🩲', '기저귀', 58),
        makeItem('bottle', '🍼', '젖병', 52),
        makeItem('sock', '🧦', '양말', 46),
        makeItem('shirt', '👕', '배냇저고리', 68),
        makeItem('wipe', '🧻', '물티슈', 56),
        makeItem('pacifier', '👶', '쪽쪽이', 46),
        makeItem('rattle', '🪇', '딸랑이', 52),
        makeItem('blanket', '🧣', '속싸개', 66)
      ]
    },
    {
      id: 1,
      name: '영아방',
      label: '레벨 2',
      bg: '#FFF8EE',
      bgImage: 'images/roomgame/rooms/stage1.webp?v=' + ASSET_VER,
      accent: '#F2DFC4',
      decor: ['🧸', '🪟', '🌼'],
      items: [
        makeItem('sock', '🧦', '양말', 46),
        makeItem('hat', '🧢', '모자', 56),
        makeItem('duck', '🦆', '고무오리', 50),
        makeItem('spoon', '🥄', '숟가락', 46),
        makeItem('cracker', '🍪', '쌀과자', 46),
        makeItem('bear', '🧸', '곰인형', 70),
        makeItem('bib', '👕', '턱받이', 56),
        makeItem('sippy', '🧃', '빨대컵', 52),
        makeItem('teether', '⭐', '치발기', 48)
      ]
    },
    {
      id: 2,
      name: '유아방',
      label: '레벨 3',
      bg: '#F4F9FF',
      bgImage: 'images/roomgame/rooms/stage2.webp?v=' + ASSET_VER,
      accent: '#CFE2F7',
      decor: ['🏠', '🌈', '🪁'],
      items: [
        makeItem('block', '🧱', '블록', 50),
        makeItem('car', '🚗', '자동차', 58),
        makeItem('crayon', '🖍️', '크레파스', 48),
        makeItem('candy', '🍭', '사탕', 46),
        makeItem('balloon', '🎈', '풍선', 68),
        makeItem('dino', '🦖', '공룡', 64),
        makeItem('train', '🚂', '기차장난감', 60),
        makeItem('doll', '🐰', '토끼인형', 66),
        makeItem('xylophone', '🎹', '실로폰', 62)
      ]
    },
    {
      id: 3,
      name: '어린이방',
      label: '레벨 4',
      bg: '#F2FAF5',
      bgImage: 'images/roomgame/rooms/stage3.webp?v=' + ASSET_VER,
      accent: '#C9E7D4',
      decor: ['🖼️', '🪴', '⭐'],
      items: [
        makeItem('book', '📕', '동화책', 62),
        makeItem('ball', '⚽', '공', 58),
        makeItem('robot', '🤖', '로봇', 66),
        makeItem('paint', '🎨', '물감', 56),
        makeItem('milk', '🥛', '우유', 50),
        makeItem('puzzle', '🧩', '퍼즐', 48),
        makeItem('riceball', '🍙', '주먹밥', 48),
        makeItem('backpack', '🎒', '책가방', 68),
        makeItem('scissors', '✂️', '가위', 50),
        makeItem('sketchbook', '📒', '스케치북', 64)
      ]
    },
    {
      id: 4,
      name: '학생방',
      label: '레벨 5',
      bg: '#F6F3FF',
      bgImage: 'images/roomgame/rooms/stage4.webp?v=' + ASSET_VER,
      accent: '#DBD1F7',
      decor: ['🖥️', '📅', '🪴'],
      items: [
        makeItem('text', '📚', '교과서', 64),
        makeItem('pencil', '✏️', '연필', 48),
        makeItem('console', '🎮', '게임기', 56),
        makeItem('ramen', '🍜', '컵라면', 56),
        makeItem('tissue', '🧻', '휴지', 54),
        makeItem('headset', '🎧', '헤드폰', 62),
        makeItem('phone', '📱', '휴대폰', 48),
        makeItem('drink', '🥤', '음료수', 52),
        makeItem('laptop', '💻', '노트북', 68),
        makeItem('clock', '⏰', '알람시계', 54),
        makeItem('snack', '🍿', '과자봉지', 58)
      ]
    },
    {
      id: 5,
      name: '대학생방',
      label: '레벨 6',
      bg: '#FFF7F2',
      bgImage: 'images/roomgame/rooms/stage5.webp?v=' + ASSET_VER,
      accent: '#FDE8D7',
      decor: ['☕', '💻', '📷'],
      items: [
        makeItem('coffee', '☕', '아이스커피', 52),
        makeItem('tablet', '📱', '태블릿', 62),
        makeItem('hoodie', '🧥', '후드티', 68),
        makeItem('sneaker', '👟', '운동화', 60),
        makeItem('camera', '📷', '필름카메라', 54),
        makeItem('tumbler', '🧋', '텀블러', 52),
        makeItem('laptop', '💻', '노트북', 68),
        makeItem('headset', '🎧', '헤드폰', 62),
        makeItem('backpack', '🎒', '책가방', 68),
        makeItem('ramen', '🍜', '컵라면', 56),
        makeItem('snack', '🍿', '과자봉지', 58),
        makeItem('phone', '📱', '휴대폰', 48)
      ]
    },
    {
      id: 6,
      name: '기숙사방',
      label: '레벨 7',
      bg: '#F4F7FF',
      bgImage: 'images/roomgame/rooms/stage6.webp?v=' + ASSET_VER,
      accent: '#D9E4FB',
      decor: ['🛏️', '🧺', '🔌'],
      items: [
        makeItem('laundry', '🧺', '빨래바구니', 64),
        makeItem('kettle', '🫖', '커피포트', 58),
        makeItem('powerstrip', '🔌', '멀티탭', 60),
        makeItem('shampoo', '🧴', '샴푸', 56),
        makeItem('toothcup', '🪥', '양치컵', 52),
        makeItem('eye_mask', '😴', '수면안대', 52),
        makeItem('towel', '🧺', '수건', 60),
        makeItem('slipper', '🩴', '실내화', 56),
        makeItem('ramen', '🍜', '컵라면', 56),
        makeItem('laptop', '💻', '노트북', 68),
        makeItem('headset', '🎧', '헤드폰', 62),
        makeItem('tumbler', '🧋', '텀블러', 52),
        makeItem('clock', '⏰', '알람시계', 54)
      ]
    },
    {
      id: 7,
      name: '자취방',
      label: '레벨 8',
      bg: '#F3F9FB',
      bgImage: 'images/roomgame/rooms/stage7.webp?v=' + ASSET_VER,
      accent: '#D7EAEF',
      decor: ['📦', '🍳', '🍚'],
      items: [
        makeItem('parcel', '📦', '택배상자', 64),
        makeItem('pan', '🍳', '프라이팬', 64),
        makeItem('ricecooker', '🍚', '전기밥솥', 62),
        makeItem('vacuum', '🧹', '미니청소기', 64),
        makeItem('trashbin', '🗑️', '휴지통', 58),
        makeItem('detergent', '🧴', '세제', 58),
        makeItem('dryer', '💨', '드라이기', 56),
        makeItem('slipper', '🩴', '실내화', 56),
        makeItem('umbrella', '☂️', '우산', 62),
        makeItem('mug', '☕', '머그컵', 50),
        makeItem('towel', '🧺', '수건', 60),
        makeItem('pot', '🍲', '냄비', 64),
        makeItem('ramen', '🍜', '컵라면', 56),
        makeItem('tissue', '🧻', '휴지', 54)
      ]
    },
    {
      id: 8,
      name: '1.5룸',
      label: '레벨 9',
      bg: '#F4F8F4',
      bgImage: 'images/roomgame/rooms/stage8.webp?v=' + ASSET_VER,
      accent: '#D5E8DA',
      decor: ['🛋️', '🪴', '☕'],
      items: [
        makeItem('cushion', '🛋️', '쿠션', 60),
        makeItem('toaster', '🍞', '토스터', 60),
        makeItem('coffeemaker', '☕', '커피머신', 64),
        makeItem('diffuser', '🌿', '디퓨저', 54),
        makeItem('plant', '🪴', '미니화분', 62),
        makeItem('remote', '📺', '리모컨', 50),
        makeItem('speaker', '📻', '스피커', 58),
        makeItem('vacuum', '🧹', '미니청소기', 64),
        makeItem('laundry', '🧺', '빨래바구니', 64),
        makeItem('parcel', '📦', '택배상자', 64),
        makeItem('pan', '🍳', '프라이팬', 64),
        makeItem('ricecooker', '🍚', '전기밥솥', 62),
        makeItem('dryer', '💨', '드라이기', 56),
        makeItem('umbrella', '☂️', '우산', 62),
        makeItem('mug', '☕', '머그컵', 50)
      ]
    }
  ];

  function buildStageOrders(itemIds, totalCount, seed) {
    const rng = createRng(seed);
    const reqs = [];
    let left = totalCount;
    let lastItem = null;
    const pool = itemIds.slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    let poolIdx = 0;
    while (left > 0) {
      let item;
      if (poolIdx < pool.length) {
        item = pool[poolIdx++];
      } else {
        do {
          item = itemIds[Math.floor(rng() * itemIds.length)];
        } while (item === lastItem && itemIds.length > 1);
      }
      let count;
      if (left <= 4) {
        count = left;
      } else if (left === 5) {
        count = 2;
      } else {
        count = 2 + Math.floor(rng() * 3); // 2..4
      }
      if (left - count === 1) {
        count = Math.max(2, count - 1);
      }
      reqs.push({ item: item, count: count });
      lastItem = item;
      left -= count;
    }
    const orders = [];
    for (let i = 0; i < reqs.length; i += 2) {
      orders.push(reqs.slice(i, i + 2));
    }
    return orders;
  }

  // [levelId, stageIdxInLevel, total, types, slots, overlap, ox, oy, zStep, zNoise, minTempMoves, preview, timeLimit]
  const STAGE_SPECS = [
    // Level 1 (신생아방, 8 items)
    [0, 0, 15, 5, 4, false, 6, 5, 10, 15, 0, false, null],
    [0, 1, 18, 6, 4, true, 6, 5, 9, 20, 0, false, null],
    [0, 2, 21, 7, 4, true, 6.5, 5.5, 8, 24, 1, false, null],
    [0, 3, 24, 8, 4, true, 7, 6, 7, 28, 1, false, null],
    [0, 4, 27, 8, 4, true, 7.5, 6.5, 6, 32, 2, false, null],
    // Level 2 (영아방, 9 items)
    [1, 0, 24, 6, 4, true, 6.5, 5.5, 8, 24, 1, false, null],
    [1, 1, 27, 7, 4, true, 7, 6, 7, 28, 1, false, null],
    [1, 2, 30, 8, 4, true, 7.5, 6.5, 6, 32, 2, false, null],
    [1, 3, 33, 9, 4, true, 7.5, 6.5, 5, 34, 2, true, 150],
    [1, 4, 36, 9, 4, true, 8, 7, 5, 38, 3, true, 140],
    // Level 3 (유아방, 9 items)
    [2, 0, 30, 7, 4, true, 7, 6, 6, 32, 2, true, null],
    [2, 1, 33, 8, 4, true, 7.5, 6.5, 6, 34, 2, true, null],
    [2, 2, 36, 8, 4, true, 8, 7, 5, 38, 3, true, 150],
    [2, 3, 39, 9, 3, true, 8, 7, 5, 40, 3, true, 145],
    [2, 4, 42, 9, 3, true, 8.5, 7.5, 4, 44, 4, true, 140],
    // Level 4 (어린이방, 10 items)
    [3, 0, 36, 8, 4, true, 7.5, 6.5, 6, 34, 2, true, 160],
    [3, 1, 39, 9, 4, true, 8, 7, 5, 38, 3, true, 155],
    [3, 2, 42, 9, 3, true, 8, 7, 5, 42, 3, true, 150],
    [3, 3, 45, 10, 3, true, 8.5, 7.5, 4, 46, 4, true, 145],
    [3, 4, 48, 10, 3, true, 8.5, 7.5, 4, 50, 4, true, 140],
    // Level 5 (학생방, 11 items)
    [4, 0, 42, 9, 3, true, 8, 7, 5, 40, 3, true, 155],
    [4, 1, 45, 10, 3, true, 8, 7, 4, 44, 4, true, 150],
    [4, 2, 48, 10, 3, true, 8.5, 7.5, 4, 48, 4, true, 140],
    [4, 3, 51, 11, 3, true, 8.5, 7.5, 3, 52, 5, true, 135],
    [4, 4, 54, 11, 3, true, 9, 8, 3, 56, 5, true, 125],
    // Level 6 (대학생방, 12 items)
    [5, 0, 48, 10, 3, true, 8.5, 7.5, 4, 46, 4, true, 145],
    [5, 1, 51, 10, 3, true, 8.5, 7.5, 4, 48, 5, true, 140],
    [5, 2, 54, 11, 3, true, 9, 8, 4, 50, 5, true, 135],
    [5, 3, 57, 11, 3, true, 9, 8, 4, 52, 6, true, 130],
    [5, 4, 60, 12, 3, true, 9, 8, 5, 56, 6, true, 125],
    // Level 7 (기숙사방, 13 items)
    [6, 0, 54, 11, 3, true, 9, 8, 4, 50, 5, true, 135],
    [6, 1, 57, 11, 3, true, 9, 8, 5, 56, 6, true, 130],
    [6, 2, 60, 12, 3, true, 9.5, 8.5, 5, 58, 6, true, 125],
    [6, 3, 63, 12, 3, true, 9.5, 8.5, 5, 60, 7, true, 120],
    [6, 4, 66, 13, 3, true, 9.5, 8.5, 5, 62, 7, true, 115],
    // Level 8 (자취방, 14 items)
    [7, 0, 60, 12, 3, true, 9.5, 8.5, 5, 58, 7, true, 125],
    [7, 1, 63, 12, 3, true, 9.5, 8.5, 5, 60, 7, true, 120],
    [7, 2, 66, 13, 3, true, 9.5, 8.5, 6, 68, 8, true, 115],
    [7, 3, 69, 13, 3, true, 9.5, 8.5, 6, 66, 8, true, 110],
    [7, 4, 72, 14, 3, true, 9.5, 8.5, 6, 66, 9, true, 105],
    // Level 9 (1.5룸, 15 items)
    [8, 0, 66, 13, 3, true, 9.5, 8.5, 7, 62, 8, true, 120],
    [8, 1, 69, 13, 3, true, 9.5, 8.5, 7, 62, 8, true, 115],
    [8, 2, 72, 14, 3, true, 10, 9, 8, 58, 9, true, 110],
    [8, 3, 75, 14, 3, true, 10, 9, 9, 54, 9, true, 105],
    [8, 4, 78, 15, 3, true, 10, 9, 10, 50, 10, true, 100]
  ];

  const STAGES = STAGE_SPECS.map(function (spec, flatIdx) {
    const levelId = spec[0];
    const subIdx = spec[1];
    const total = spec[2];
    const typeCount = spec[3];
    const lv = LEVELS[levelId];
    const activeItems = lv.items.slice(0, typeCount);
    const activeItemIds = activeItems.map(function (it) { return it.id; });
    const stageNum = subIdx + 1;
    return {
      id: flatIdx,
      levelId: levelId,
      stageNum: stageNum,
      name: lv.name,
      label: 'Lv.' + (levelId + 1) + '-' + stageNum,
      slots: spec[4],
      activeSlots: 2,
      overlap: spec[5],
      overlapX: spec[6],
      overlapY: spec[7],
      zStep: spec[8],
      zNoise: spec[9],
      minTempMoves: spec[10],
      preview: spec[11],
      timeLimit: spec[12],
      typeCount: typeCount,
      bg: lv.bg,
      bgImage: lv.bgImage,
      accent: lv.accent,
      decor: lv.decor,
      items: lv.items,
      orders: buildStageOrders(activeItemIds, total, (flatIdx + 1) * 777)
    };
  });

  function getItemMeta(stage, itemId) {
    return stage.items.find(function (it) { return it.id === itemId; }) || { id: itemId, emoji: '❓', label: itemId, size: 52 };
  }

  function getOrderTotals(stage) {
    const totals = {};
    for (let i = 0; i < stage.orders.length; i++) {
      const order = stage.orders[i];
      for (let j = 0; j < order.length; j++) {
        const req = order[j];
        totals[req.item] = (totals[req.item] || 0) + req.count;
      }
    }
    return totals;
  }

  function getStageTotalCount(stage) {
    const totals = getOrderTotals(stage);
    let sum = 0;
    const keys = Object.keys(totals);
    for (let i = 0; i < keys.length; i++) sum += totals[keys[i]];
    return sum;
  }

  function getStageQueue(stage) {
    const queue = [];
    for (let i = 0; i < stage.orders.length; i++) {
      const order = stage.orders[i];
      for (let j = 0; j < order.length; j++) {
        queue.push({ item: order[j].item, count: order[j].count });
      }
    }
    return queue;
  }

  function buildLayout(stageIdx, seed) {
    const stage = STAGES[stageIdx];
    const rng = createRng(seed);
    const numOrders = stage.orders.length;
    const zStep = stage.zStep || 10;
    const zNoise = stage.zNoise || 15;
    const objects = [];
    let oid = 1;

    for (let orderIdx = 0; orderIdx < numOrders; orderIdx++) {
      const order = stage.orders[orderIdx];
      for (let j = 0; j < order.length; j++) {
        const req = order[j];
        for (let c = 0; c < req.count; c++) {
          let x = 12 + rng() * 76; // 12..88%
          let y = 38 + rng() * 46; // 38..84%
          if (!stage.overlap) {
            for (let attempt = 0; attempt < 60; attempt++) {
              const tx = 12 + rng() * 76;
              const ty = 38 + rng() * 46;
              let tooClose = false;
              for (let p = 0; p < objects.length; p++) {
                if (Math.abs(objects[p].x - tx) < 13 && Math.abs(objects[p].y - ty) < 9) {
                  tooClose = true;
                  break;
                }
              }
              x = tx;
              y = ty;
              if (!tooClose) break;
            }
          }
          const rot = rng() * 50 - 25; // -25..25 deg
          const z = stage.overlap
            ? (numOrders - orderIdx) * zStep + rng() * zNoise
            : rng() * 100;
          objects.push({
            oid: oid++,
            item: req.item,
            x: Math.round(x * 100) / 100,
            y: Math.round(y * 100) / 100,
            rot: Math.round(rot * 10) / 10,
            z: Math.round(z * 100) / 100
          });
        }
      }
    }
    return objects;
  }

  function isAbove(b, a) {
    return b.z > a.z || (b.z === a.z && b.oid > a.oid);
  }

  function isFree(obj, remainingObjects, stage) {
    if (!stage || !stage.overlap) return true;
    const dxLimit = stage.overlapX || 7;
    const dyLimit = stage.overlapY || 6;
    for (let i = 0; i < remainingObjects.length; i++) {
      const b = remainingObjects[i];
      if (b.oid === obj.oid) continue;
      if (isAbove(b, obj) && Math.abs(b.x - obj.x) < dxLimit && Math.abs(b.y - obj.y) < dyLimit) {
        return false;
      }
    }
    return true;
  }

  function findMatchingActiveSlot(activeReqs, itemId) {
    let bestIdx = -1;
    let bestReqIndex = Infinity;
    for (let i = 0; i < activeReqs.length; i++) {
      const slot = activeReqs[i];
      if (slot && slot.item === itemId && slot.have < slot.count && slot.reqIndex < bestReqIndex) {
        bestReqIndex = slot.reqIndex;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function advanceIfComplete(state) {
    const stage = STAGES[state.stageIdx];
    const queue = getStageQueue(stage);
    const autoFilled = [];

    let progressed = true;
    while (state.status === 'playing' && progressed) {
      progressed = false;
      for (let s = 0; s < state.activeReqs.length; s++) {
        const slot = state.activeReqs[s];
        if (!slot || slot.have < slot.count) continue;

        progressed = true;
        state.completedReqs += 1;

        if (state.nextQueueIdx < queue.length) {
          const nextReq = queue[state.nextQueueIdx];
          const newSlot = {
            reqIndex: state.nextQueueIdx,
            item: nextReq.item,
            count: nextReq.count,
            have: 0
          };
          state.nextQueueIdx += 1;
          state.activeReqs[s] = newSlot;

          // Auto-fill this newly opened slot from temp in order
          const nextTemp = [];
          for (let i = 0; i < state.temp.length; i++) {
            const itemId = state.temp[i];
            if (itemId === newSlot.item && newSlot.have < newSlot.count) {
              newSlot.have += 1;
              autoFilled.push(itemId);
            } else {
              nextTemp.push(itemId);
            }
          }
          state.temp = nextTemp;
        } else {
          state.activeReqs[s] = null;
        }
      }
    }

    if (state.status === 'playing' && state.activeReqs.every(function (slot) { return slot === null; })) {
      state.status = 'cleared';
    }
    return autoFilled;
  }

  function getRemainingObjects(state) {
    return state.layout.filter(function (o) { return state.remaining.has(o.oid); });
  }

  function createStateFromLayout(stageIdx, layout, startedAt) {
    const stage = STAGES[stageIdx];
    const queue = getStageQueue(stage);
    const slotCount = stage.activeSlots || 2;
    const activeReqs = [];
    for (let i = 0; i < slotCount; i++) {
      if (i < queue.length) {
        activeReqs.push({
          reqIndex: i,
          item: queue[i].item,
          count: queue[i].count,
          have: 0
        });
      } else {
        activeReqs.push(null);
      }
    }
    const clonedLayout = layout.map(function (o) { return Object.assign({}, o); });
    const remaining = new Set();
    for (let i = 0; i < clonedLayout.length; i++) remaining.add(clonedLayout[i].oid);
    return {
      stageIdx: stageIdx,
      layout: clonedLayout,
      remaining: remaining,
      activeReqs: activeReqs,
      nextQueueIdx: Math.min(slotCount, queue.length),
      completedReqs: 0,
      totalReqs: queue.length,
      temp: [],
      status: 'playing',
      failReason: null,
      helpLeft: 1,
      nextOid: clonedLayout.reduce(function (m, o) { return Math.max(m, o.oid); }, 0) + 1,
      startedAt: typeof startedAt === 'number' ? startedAt : Date.now()
    };
  }

  function tap(state, oid) {
    if (state.status !== 'playing') {
      return { ok: false, reason: 'ended', autoFilled: [] };
    }
    if (!state.remaining.has(oid)) {
      return { ok: false, reason: 'missing', autoFilled: [] };
    }
    const stage = STAGES[state.stageIdx];
    const obj = state.layout.find(function (o) { return o.oid === oid; });
    if (!obj) {
      return { ok: false, reason: 'missing', autoFilled: [] };
    }
    const remainingObjects = getRemainingObjects(state);
    if (!isFree(obj, remainingObjects, stage)) {
      return { ok: false, reason: 'blocked', autoFilled: [] };
    }

    state.remaining.delete(oid);

    const slotIdx = findMatchingActiveSlot(state.activeReqs, obj.item);
    if (slotIdx >= 0) {
      state.activeReqs[slotIdx].have += 1;
      const autoFilled = advanceIfComplete(state);
      return { ok: true, dest: 'order', item: obj.item, autoFilled: autoFilled };
    }

    state.temp.push(obj.item);
    if (state.temp.length > stage.slots) {
      state.status = 'failed';
      state.failReason = 'full';
    }
    return { ok: true, dest: 'temp', item: obj.item, autoFilled: [] };
  }

  function useHelp(state) {
    if (state.status !== 'playing' || state.helpLeft <= 0 || state.temp.length === 0) {
      return { ok: false, moved: [] };
    }
    const takeCount = Math.min(3, state.temp.length);
    const items = state.temp.splice(0, takeCount);
    let maxZ = 0;
    for (let i = 0; i < state.layout.length; i++) {
      if (state.layout[i].z > maxZ) maxZ = state.layout[i].z;
    }
    const moved = [];
    for (let i = 0; i < items.length; i++) {
      const obj = {
        oid: state.nextOid++,
        item: items[i],
        x: Math.round((14 + Math.random() * 72) * 100) / 100,
        y: Math.round((42 + Math.random() * 40) * 100) / 100,
        rot: Math.round((Math.random() * 50 - 25) * 10) / 10,
        z: Math.round((maxZ + 1 + i) * 100) / 100
      };
      state.layout.push(obj);
      state.remaining.add(obj.oid);
      moved.push(obj);
    }
    state.helpLeft -= 1;
    return { ok: true, moved: moved };
  }

  function timeUp(state) {
    if (state.status === 'playing') {
      state.status = 'failed';
      state.failReason = 'time';
    }
    return state;
  }

  function soonestFutureQueueIdx(itemId, queue, nextQueueIdx) {
    for (let i = nextQueueIdx; i < queue.length; i++) {
      if (queue[i].item === itemId) {
        return i;
      }
    }
    return Infinity;
  }

  function findGreedyMoves(layout, stage) {
    const stageIdx = STAGES.indexOf(stage);
    const queue = getStageQueue(stage);
    const sim = createStateFromLayout(stageIdx >= 0 ? stageIdx : 0, layout, 0);
    const moves = [];
    const maxSteps = layout.length + 10;
    const dxLimit = stage.overlapX || 7;
    const dyLimit = stage.overlapY || 6;
    let tempMoves = 0;
    let maxTemp = 0;

    for (let step = 0; step < maxSteps && sim.status === 'playing'; step++) {
      const remainingObjects = getRemainingObjects(sim);
      const freeObjs = remainingObjects.filter(function (o) { return isFree(o, remainingObjects, stage); });
      if (freeObjs.length === 0) break;

      let chosen = null;

      // 1. Prefer a free object matching an active requirement slot
      for (let i = 0; i < freeObjs.length; i++) {
        const obj = freeObjs[i];
        if (findMatchingActiveSlot(sim.activeReqs, obj.item) >= 0) {
          chosen = obj;
          break;
        }
      }

      // 2. Prefer a free object directly covering a blocked active-requirement target
      if (!chosen) {
        const blockedTargets = remainingObjects.filter(function (o) {
          return findMatchingActiveSlot(sim.activeReqs, o.item) >= 0 && !isFree(o, remainingObjects, stage);
        });
        let bestIdx = Infinity;
        for (let i = 0; i < freeObjs.length; i++) {
          const f = freeObjs[i];
          const coversTarget = blockedTargets.some(function (t) {
            return isAbove(f, t) && Math.abs(f.x - t.x) < dxLimit && Math.abs(f.y - t.y) < dyLimit;
          });
          if (!coversTarget) continue;
          const idx = soonestFutureQueueIdx(f.item, queue, sim.nextQueueIdx);
          if (idx < bestIdx) {
            bestIdx = idx;
            chosen = f;
          }
        }
      }

      // 3. Fallback: pick free object appearing soonest in the upcoming queue
      if (!chosen) {
        let bestIdx = Infinity;
        for (let i = 0; i < freeObjs.length; i++) {
          const obj = freeObjs[i];
          const idx = soonestFutureQueueIdx(obj.item, queue, sim.nextQueueIdx);
          if (idx < bestIdx) {
            bestIdx = idx;
            chosen = obj;
          }
        }
        if (!chosen) chosen = freeObjs[0];
      }

      const res = tap(sim, chosen.oid);
      if (!res.ok) break;
      if (res.dest === 'temp') {
        tempMoves += 1;
        if (sim.temp.length > maxTemp) maxTemp = sim.temp.length;
      }
      moves.push(chosen.oid);
    }

    return {
      solved: sim.status === 'cleared',
      moves: moves,
      finalStatus: sim.status,
      remainingTemp: sim.temp.length,
      tempMoves: tempMoves,
      maxTemp: maxTemp
    };
  }

  function greedySolve(layout, stage) {
    return findGreedyMoves(layout, stage).solved;
  }

  const layoutCache = {};

  function getLayout(stageIdx) {
    if (layoutCache[stageIdx]) {
      return layoutCache[stageIdx].map(function (o) { return Object.assign({}, o); });
    }
    const stage = STAGES[stageIdx];
    const minTemp = stage.minTempMoves || 0;
    let fallback = null;
    for (let k = 0; k < 400; k++) {
      const seed = stageIdx * 1000 + k;
      const layout = buildLayout(stageIdx, seed);
      const res = findGreedyMoves(layout, stage);
      if (res.solved) {
        if (!fallback) fallback = layout;
        if (res.tempMoves >= minTemp) {
          layoutCache[stageIdx] = layout;
          return layout.map(function (o) { return Object.assign({}, o); });
        }
      }
    }
    if (fallback) {
      layoutCache[stageIdx] = fallback;
      return fallback.map(function (o) { return Object.assign({}, o); });
    }
    throw new Error('Could not find solvable layout for stage ' + stageIdx);
  }

  function createState(stageIdx) {
    return createStateFromLayout(stageIdx, getLayout(stageIdx), Date.now());
  }

  const engine = {
    LEVELS: LEVELS,
    STAGES: STAGES,
    createRng: createRng,
    getItemMeta: getItemMeta,
    getOrderTotals: getOrderTotals,
    getStageTotalCount: getStageTotalCount,
    getStageQueue: getStageQueue,
    buildLayout: buildLayout,
    getLayout: getLayout,
    isAbove: isAbove,
    isFree: isFree,
    getRemainingObjects: getRemainingObjects,
    createState: createState,
    createStateFromLayout: createStateFromLayout,
    tap: tap,
    useHelp: useHelp,
    timeUp: timeUp,
    advanceIfComplete: advanceIfComplete,
    findGreedyMoves: findGreedyMoves,
    greedySolve: greedySolve
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = engine;
  }

  // =========================================================================
  // 2. Browser UI Overlay
  // =========================================================================
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return;
  }

  const RECORDS_KEY = 'babylog_roomgame_v2';

  function loadRecords() {
    try {
      const raw = window.localStorage.getItem(RECORDS_KEY);
      if (!raw) return { maxCleared: -1, best: {} };
      const parsed = JSON.parse(raw);
      return {
        maxCleared: typeof parsed.maxCleared === 'number' ? parsed.maxCleared : -1,
        best: parsed.best && typeof parsed.best === 'object' ? parsed.best : {}
      };
    } catch (_) {
      return { maxCleared: -1, best: {} };
    }
  }

  function saveRecords(records) {
    try {
      window.localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
    } catch (_) {
      // ignore storage errors
    }
  }

  function formatSec(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  // =========================================================================
  // 2.5 Web Audio Sound Engine (calm lullaby BGM + gentle pastel SFX)
  // =========================================================================
  const SOUND_KEY = 'babylog_roomgame_sound_v1';

  const sound = (function () {
    let ctx = null;
    let bgmBus = null;
    let bgmFilter = null;
    let sfxBus = null;
    let sfxFilter = null;
    let muted = loadMuted();
    let bgmTimer = null;
    let bgmPlaying = false;
    let nextBarTime = 0;
    let currentBar = 0;

    // Note frequencies (Hz)
    const N = {
      F2: 87.31, G2: 98.00, A2: 110.00, Bb2: 116.54, C3: 130.81, D3: 146.83, E3: 164.81,
      F3: 174.61, G3: 196.00, A3: 220.00, Bb3: 233.08, B3: 246.94, C4: 261.63, D4: 293.66, E4: 329.63,
      F4: 349.23, G4: 392.00, A4: 440.00, Bb4: 466.16, C5: 523.25, D5: 587.33, E5: 659.25,
      F5: 698.46, G5: 783.99, A5: 880.00, Bb5: 932.33, C6: 1046.50
    };

    // 16-bar calm F-major music-box / lullaby loop (76 BPM, 4/4)
    const BPM = 76;
    const BEAT = 60 / BPM;
    const BAR_DUR = BEAT * 4;
    const BGM_TARGET_GAIN = 0.42;
    const SFX_TARGET_GAIN = 0.55;

    const BGM_BARS = [
      // Fmaj7 -> Em7 -> Dm7 -> Cmaj7
      { bass: N.F2,  chord: [N.F3, N.A3, N.C4, N.E4],  mel: [[0, N.A4, 1.4], [1.5, N.C5, 1.0], [2.5, N.E5, 1.4]] },
      { bass: N.E3,  chord: [N.G3, N.B3, N.D4, N.E4],  mel: [[0, N.D5, 1.8], [2.0, N.C5, 1.0], [3.0, N.A4, 0.9]] },
      { bass: N.D3,  chord: [N.F3, N.A3, N.C4, N.E4],  mel: [[0, N.A4, 1.2], [1.5, N.G4, 0.9], [2.5, N.F4, 1.5]] },
      { bass: N.C3,  chord: [N.E3, N.G3, N.C4, N.E4],  mel: [[0, N.G4, 2.2], [2.5, N.A4, 1.2]] },
      // Bbmaj7 -> Am7 -> Gm7 -> C9sus4
      { bass: N.Bb2, chord: [N.F3, N.A3, N.D4, N.F4],  mel: [[0, N.D5, 1.4], [1.5, N.C5, 0.9], [2.5, N.A4, 1.4]] },
      { bass: N.A2,  chord: [N.E3, N.G3, N.C4, N.E4],  mel: [[0, N.C5, 1.8], [2.0, N.A4, 1.0], [3.0, N.G4, 0.9]] },
      { bass: N.G2,  chord: [N.F3, N.Bb3, N.D4],       mel: [[0, N.Bb4, 1.2], [1.5, N.A4, 0.9], [2.5, N.G4, 1.4]] },
      { bass: N.C3,  chord: [N.F3, N.G3, N.Bb3, N.D4], mel: [[0, N.A4, 1.8], [2.5, N.G4, 1.2]] },
      // Bbmaj7 -> C6 -> Am7 -> Dm7
      { bass: N.Bb2, chord: [N.F3, N.A3, N.D4],        mel: [[0, N.F5, 1.2], [1.5, N.E5, 0.9], [2.5, N.D5, 1.4]] },
      { bass: N.C3,  chord: [N.E3, N.G3, N.A3, N.C4],  mel: [[0, N.E5, 1.6], [2.0, N.C5, 1.6]] },
      { bass: N.A2,  chord: [N.E3, N.G3, N.C4],        mel: [[0, N.D5, 1.2], [1.5, N.C5, 0.9], [2.5, N.A4, 1.4]] },
      { bass: N.D3,  chord: [N.F3, N.A3, N.C4],        mel: [[0, N.A4, 1.0], [1.0, N.C5, 1.0], [2.5, N.D5, 1.3]] },
      // Gm7 -> C7 -> Fmaj7 -> Fmaj9
      { bass: N.G2,  chord: [N.F3, N.Bb3, N.D4],       mel: [[0, N.C5, 1.2], [1.5, N.Bb4, 0.9], [2.5, N.A4, 1.3]] },
      { bass: N.C3,  chord: [N.E3, N.Bb3, N.D4],       mel: [[0, N.G4, 1.4], [1.5, N.A4, 0.9], [2.5, N.C5, 1.3]] },
      { bass: N.F2,  chord: [N.F3, N.A3, N.C4, N.E4],  mel: [[0, N.A4, 1.8], [2.0, N.G4, 1.0], [3.0, N.F4, 1.0]] },
      { bass: N.F2,  chord: [N.F3, N.A3, N.C4, N.G4],  mel: [[0, N.F4, 2.8]] }
    ];

    function loadMuted() {
      try {
        const raw = window.localStorage.getItem(SOUND_KEY);
        if (!raw) return false;
        const parsed = JSON.parse(raw);
        return Boolean(parsed && parsed.muted);
      } catch (_) {
        return false;
      }
    }

    function saveMuted(val) {
      try {
        window.localStorage.setItem(SOUND_KEY, JSON.stringify({ muted: Boolean(val) }));
      } catch (_) {
        // ignore storage errors
      }
    }

    function ensureContext() {
      if (ctx) return ctx;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        ctx = new AudioCtx();
        bgmFilter = ctx.createBiquadFilter();
        bgmFilter.type = 'lowpass';
        bgmFilter.frequency.value = 1600;
        bgmFilter.Q.value = 0.6;

        bgmBus = ctx.createGain();
        bgmBus.gain.value = muted ? 0 : BGM_TARGET_GAIN;
        bgmBus.connect(bgmFilter);
        bgmFilter.connect(ctx.destination);

        sfxFilter = ctx.createBiquadFilter();
        sfxFilter.type = 'lowpass';
        sfxFilter.frequency.value = 3600;
        sfxFilter.Q.value = 0.5;

        sfxBus = ctx.createGain();
        sfxBus.gain.value = muted ? 0 : SFX_TARGET_GAIN;
        sfxBus.connect(sfxFilter);
        sfxFilter.connect(ctx.destination);
      } catch (_) {
        ctx = null;
        return null;
      }
      return ctx;
    }

    function unlock() {
      const c = ensureContext();
      if (!c) return null;
      if (c.state === 'suspended' && typeof c.resume === 'function') {
        try { c.resume().catch(function () {}); } catch (_) {}
      }
      return c;
    }

    function scheduleTone(bus, freq, startTime, duration, type, peakGain, endFreq, attack) {
      if (!ctx || !bus) return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq, startTime);
        if (endFreq && endFreq !== freq) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
        }
        const atk = typeof attack === 'number' ? attack : 0.015;
        const safeEnd = startTime + Math.max(atk + 0.02, duration);
        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.linearRampToValueAtTime(peakGain, startTime + atk);
        gain.gain.exponentialRampToValueAtTime(0.0001, safeEnd);

        osc.connect(gain);
        gain.connect(bus);
        osc.start(startTime);
        osc.stop(safeEnd + 0.03);
      } catch (_) {
        // ignore audio scheduling errors
      }
    }

    function scheduleBar(barIdx, t0) {
      const bar = BGM_BARS[barIdx % BGM_BARS.length];
      // Soft warm bass root
      scheduleTone(bgmBus, bar.bass, t0, BAR_DUR * 0.92, 'sine', 0.048, null, 0.14);
      // Warm breathing pad chord
      for (let i = 0; i < bar.chord.length; i++) {
        scheduleTone(bgmBus, bar.chord[i], t0, BAR_DUR * 0.96, 'sine', 0.022, null, 0.28);
      }
      // Gentle music-box / celesta melody
      for (let i = 0; i < bar.mel.length; i++) {
        const ev = bar.mel[i];
        const nt = t0 + ev[0] * BEAT;
        const dur = ev[2] * BEAT;
        scheduleTone(bgmBus, ev[1], nt, dur, 'triangle', 0.042, null, 0.02);
        scheduleTone(bgmBus, ev[1] * 2, nt, dur * 0.65, 'sine', 0.01, null, 0.015);
      }
    }

    function schedulerTick() {
      if (!bgmPlaying || muted || !ctx || ctx.state !== 'running') return;
      const horizon = ctx.currentTime + 0.28;
      if (nextBarTime < ctx.currentTime - 0.1) {
        nextBarTime = ctx.currentTime + 0.04;
      }
      while (nextBarTime < horizon) {
        scheduleBar(currentBar, nextBarTime);
        currentBar = (currentBar + 1) % BGM_BARS.length;
        nextBarTime += BAR_DUR;
      }
    }

    function startBgm() {
      if (muted) return;
      const c = unlock();
      if (!c) return;
      if (bgmBus) {
        const now = c.currentTime;
        bgmBus.gain.cancelScheduledValues(now);
        bgmBus.gain.setValueAtTime(bgmBus.gain.value, now);
        bgmBus.gain.linearRampToValueAtTime(BGM_TARGET_GAIN, now + 0.18);
      }
      if (!bgmPlaying) {
        bgmPlaying = true;
        currentBar = 0;
        nextBarTime = c.currentTime + 0.06;
      }
      if (bgmTimer === null) {
        bgmTimer = window.setInterval(schedulerTick, 120);
      }
      schedulerTick();
    }

    function stopBgm() {
      bgmPlaying = false;
      if (bgmTimer !== null) {
        window.clearInterval(bgmTimer);
        bgmTimer = null;
      }
      if (ctx && bgmBus) {
        try {
          const now = ctx.currentTime;
          bgmBus.gain.cancelScheduledValues(now);
          bgmBus.gain.setValueAtTime(bgmBus.gain.value, now);
          bgmBus.gain.linearRampToValueAtTime(0.0001, now + 0.12);
        } catch (_) {}
      }
    }

    function pauseBgmTemp() {
      if (bgmTimer !== null) {
        window.clearInterval(bgmTimer);
        bgmTimer = null;
      }
      if (ctx && bgmBus) {
        try {
          const now = ctx.currentTime;
          bgmBus.gain.cancelScheduledValues(now);
          bgmBus.gain.setValueAtTime(bgmBus.gain.value, now);
          bgmBus.gain.linearRampToValueAtTime(0.0001, now + 0.1);
        } catch (_) {}
      }
    }

    function resumeBgmIfActive() {
      if (muted || !bgmPlaying || document.hidden) return;
      const c = unlock();
      if (!c) return;
      if (bgmBus) {
        const now = c.currentTime;
        bgmBus.gain.cancelScheduledValues(now);
        bgmBus.gain.setValueAtTime(bgmBus.gain.value, now);
        bgmBus.gain.linearRampToValueAtTime(BGM_TARGET_GAIN, now + 0.16);
      }
      nextBarTime = c.currentTime + 0.06;
      if (bgmTimer === null) {
        bgmTimer = window.setInterval(schedulerTick, 120);
      }
      schedulerTick();
    }

    function canPlaySfx() {
      if (muted) return false;
      const c = unlock();
      return Boolean(c && sfxBus);
    }

    function playClick() {
      if (!canPlaySfx()) return;
      const t = ctx.currentTime;
      scheduleTone(sfxBus, 520, t, 0.05, 'sine', 0.16, 640, 0.006);
    }

    function playMatch() {
      if (!canPlaySfx()) return;
      const t = ctx.currentTime;
      scheduleTone(sfxBus, N.C5, t, 0.095, 'triangle', 0.22, N.G5, 0.008);
      scheduleTone(sfxBus, N.C6, t + 0.015, 0.08, 'sine', 0.07, null, 0.006);
    }

    function playSlotComplete() {
      if (!canPlaySfx()) return;
      const t = ctx.currentTime;
      scheduleTone(sfxBus, N.C5, t, 0.16, 'triangle', 0.2, null, 0.008);
      scheduleTone(sfxBus, N.G5, t + 0.07, 0.24, 'triangle', 0.22, null, 0.008);
      scheduleTone(sfxBus, N.C6, t + 0.09, 0.22, 'sine', 0.09, null, 0.01);
    }

    function playAutoFill() {
      if (!canPlaySfx()) return;
      const t = ctx.currentTime;
      scheduleTone(sfxBus, N.E5, t, 0.15, 'sine', 0.19, null, 0.008);
      scheduleTone(sfxBus, N.G5, t + 0.065, 0.16, 'sine', 0.2, null, 0.008);
      scheduleTone(sfxBus, N.C6, t + 0.13, 0.28, 'triangle', 0.18, null, 0.008);
    }

    function playTemp() {
      if (!canPlaySfx()) return;
      const t = ctx.currentTime;
      scheduleTone(sfxBus, 330, t, 0.085, 'triangle', 0.2, 255, 0.005);
    }

    function playBlocked() {
      if (!canPlaySfx()) return;
      const t = ctx.currentTime;
      scheduleTone(sfxBus, 195, t, 0.055, 'sine', 0.18, 150, 0.005);
      scheduleTone(sfxBus, 175, t + 0.065, 0.06, 'sine', 0.15, 135, 0.005);
    }

    function playHelp() {
      if (!canPlaySfx()) return;
      const t = ctx.currentTime;
      scheduleTone(sfxBus, 350, t, 0.08, 'triangle', 0.18, 460, 0.006);
      scheduleTone(sfxBus, 580, t + 0.06, 0.09, 'triangle', 0.18, 690, 0.006);
      scheduleTone(sfxBus, 740, t + 0.12, 0.14, 'sine', 0.16, null, 0.008);
    }

    function playWarn() {
      if (!canPlaySfx()) return;
      const t = ctx.currentTime;
      scheduleTone(sfxBus, N.A4, t, 0.18, 'sine', 0.17, null, 0.01);
      scheduleTone(sfxBus, N.A4, t + 0.22, 0.22, 'sine', 0.14, null, 0.01);
    }

    function playClear(isLevelClear, isFinal) {
      if (!canPlaySfx()) return;
      const t = ctx.currentTime;
      const notes = (isLevelClear || isFinal)
        ? [N.F4, N.A4, N.C5, N.F5, N.E5, N.F5, N.A5]
        : [N.F4, N.A4, N.C5, N.F5];
      for (let i = 0; i < notes.length; i++) {
        const dur = (i === notes.length - 1) ? 0.55 : 0.18;
        scheduleTone(sfxBus, notes[i], t + i * 0.085, dur, 'triangle', 0.2, null, 0.01);
        scheduleTone(sfxBus, notes[i] * 2, t + i * 0.085, dur * 0.7, 'sine', 0.06, null, 0.01);
      }
    }

    function playFail() {
      if (!canPlaySfx()) return;
      const t = ctx.currentTime;
      scheduleTone(sfxBus, N.E4, t, 0.18, 'triangle', 0.18, null, 0.01);
      scheduleTone(sfxBus, N.D4, t + 0.13, 0.18, 'triangle', 0.16, null, 0.01);
      scheduleTone(sfxBus, N.C4, t + 0.26, 0.34, 'sine', 0.16, null, 0.012);
    }

    function toggleMute() {
      muted = !muted;
      saveMuted(muted);
      if (ctx) {
        const now = ctx.currentTime;
        if (sfxBus) {
          sfxBus.gain.cancelScheduledValues(now);
          sfxBus.gain.setValueAtTime(sfxBus.gain.value, now);
          sfxBus.gain.linearRampToValueAtTime(muted ? 0 : SFX_TARGET_GAIN, now + 0.05);
        }
        if (bgmBus) {
          bgmBus.gain.cancelScheduledValues(now);
          bgmBus.gain.setValueAtTime(bgmBus.gain.value, now);
          bgmBus.gain.linearRampToValueAtTime(muted ? 0 : BGM_TARGET_GAIN, now + 0.12);
        }
      }
      if (muted) {
        pauseBgmTemp();
      } else {
        bgmPlaying = true;
        resumeBgmIfActive();
        playClick();
      }
      return muted;
    }

    return {
      isMuted: function () { return muted; },
      toggleMute: toggleMute,
      unlock: unlock,
      startBgm: startBgm,
      stopBgm: stopBgm,
      pauseBgmTemp: pauseBgmTemp,
      resumeBgmIfActive: resumeBgmIfActive,
      playClick: playClick,
      playMatch: playMatch,
      playSlotComplete: playSlotComplete,
      playAutoFill: playAutoFill,
      playTemp: playTemp,
      playBlocked: playBlocked,
      playHelp: playHelp,
      playWarn: playWarn,
      playClear: playClear,
      playFail: playFail
    };
  })();

  function injectStyles() {
    if (document.getElementById('roomGameStyles')) return;
    const style = document.createElement('style');
    style.id = 'roomGameStyles';
    style.textContent = `
      @keyframes rg-shake {
        0%, 100% { transform: translate(-50%, -50%) rotate(var(--rg-rot, 0deg)) translateX(0); }
        20% { transform: translate(-50%, -50%) rotate(var(--rg-rot, 0deg)) translateX(-5px); }
        40% { transform: translate(-50%, -50%) rotate(var(--rg-rot, 0deg)) translateX(5px); }
        60% { transform: translate(-50%, -50%) rotate(var(--rg-rot, 0deg)) translateX(-3px); }
        80% { transform: translate(-50%, -50%) rotate(var(--rg-rot, 0deg)) translateX(3px); }
      }
      @keyframes rg-pop-in {
        0% { transform: scale(0.7); opacity: 0; }
        70% { transform: scale(1.08); opacity: 1; }
        100% { transform: scale(1); opacity: 1; }
      }
      @keyframes rg-toast-in {
        0% { transform: translateX(-50%) translateY(-6px) scale(0.92); opacity: 0; }
        100% { transform: translateX(-50%) translateY(0) scale(1); opacity: 1; }
      }
      @keyframes rg-bounce {
        0% { transform: scale(0.8); }
        55% { transform: scale(1.16); }
        100% { transform: scale(1); }
      }
      @keyframes rg-fade-up {
        0% { opacity: 0; transform: translateY(10px); }
        100% { opacity: 1; transform: translateY(0); }
      }
      @keyframes rg-sparkle {
        0%, 100% { transform: scale(1) rotate(0deg); }
        50% { transform: scale(1.18) rotate(8deg); }
      }
      .rg-overlay {
        position: fixed;
        inset: 0;
        z-index: 100;
        background: #FFFBF7;
        color: #4B3A32;
        font-family: "Noto Sans KR", Inter, system-ui, -apple-system, sans-serif;
        display: flex;
        justify-content: center;
        overflow: hidden;
        padding-top: env(safe-area-inset-top, 0px);
        padding-bottom: env(safe-area-inset-bottom, 0px);
        padding-left: env(safe-area-inset-left, 0px);
        padding-right: env(safe-area-inset-right, 0px);
        user-select: none;
        -webkit-user-select: none;
        touch-action: manipulation;
      }
      .rg-shell {
        width: 100%;
        max-width: 480px;
        height: 100%;
        display: flex;
        flex-direction: column;
        padding: 12px 14px 14px;
        box-sizing: border-box;
        position: relative;
        overflow: hidden;
      }
      .rg-topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 10px;
        flex-shrink: 0;
      }
      .rg-icon-btn {
        width: 38px;
        height: 38px;
        border-radius: 14px;
        border: 1px solid #EAE0D8;
        background: #FFFFFF;
        color: #5C473E;
        font-size: 16px;
        font-weight: 700;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 1px 2px rgba(75, 58, 50, 0.06);
        transition: transform 0.12s ease, background 0.12s ease;
        flex-shrink: 0;
      }
      .rg-icon-btn:active { transform: scale(0.92); }
      .rg-icon-btn.muted {
        opacity: 0.62;
        color: #9E8D84;
      }
      .rg-topbar-actions {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }
      .rg-stage-pill {
        font-size: 14px;
        font-weight: 700;
        color: #4B3A32;
        background: #FFF3F2;
        border: 1px solid #FFE3E0;
        padding: 6px 12px;
        border-radius: 999px;
        white-space: nowrap;
      }
      .rg-timer {
        font-size: 13px;
        font-weight: 700;
        color: #E2655A;
        background: #FFFFFF;
        border: 1px solid #FFE3E0;
        padding: 5px 10px;
        border-radius: 999px;
        font-variant-numeric: tabular-nums;
      }
      .rg-timer.urgent {
        background: #E2655A;
        color: #FFFFFF;
        border-color: #E2655A;
        animation: rg-bounce 0.6s ease infinite alternate;
      }
      .rg-title-wrap {
        flex: 1;
        display: flex;
        flex-direction: column;
        overflow-y: auto;
        padding-bottom: 8px;
      }
      .rg-hero {
        text-align: center;
        padding: 10px 8px 16px;
        animation: rg-fade-up 0.25s ease;
      }
      .rg-hero-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: #FFF3F2;
        border: 1px solid #FFE3E0;
        color: #E2655A;
        font-size: 12px;
        font-weight: 700;
        padding: 4px 12px;
        border-radius: 999px;
        margin-bottom: 10px;
      }
      .rg-hero-title {
        font-size: 28px;
        font-weight: 800;
        color: #4B3A32;
        margin: 0 0 8px;
        letter-spacing: -0.02em;
        line-height: 1.25;
        word-break: keep-all;
      }
      .rg-hero-rules {
        font-size: 13px;
        color: #7A675D;
        line-height: 1.55;
        margin: 0 auto;
        max-width: 340px;
        word-break: keep-all;
      }
      .rg-stage-grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: 10px;
        padding: 2px 2px 10px;
      }
      .rg-stage-card {
        width: 100%;
        border: 1.5px solid #EAE0D8;
        border-radius: 20px;
        background: #FFFFFF;
        padding: 14px 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        text-align: left;
        cursor: pointer;
        box-shadow: 0 2px 8px rgba(75, 58, 50, 0.05);
        transition: transform 0.12s ease, border-color 0.12s ease, box-shadow 0.12s ease;
      }
      .rg-stage-card:not(:disabled):active {
        transform: scale(0.98);
      }
      .rg-stage-card:not(:disabled):hover {
        border-color: #FA9F96;
      }
      .rg-stage-card:disabled {
        opacity: 0.58;
        background: #F6EFEA;
        cursor: not-allowed;
        box-shadow: none;
      }
      .rg-stage-left {
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
      }
      .rg-stage-icon {
        width: 44px;
        height: 44px;
        border-radius: 15px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 22px;
        flex-shrink: 0;
        border: 1px solid rgba(75, 58, 50, 0.06);
      }
      .rg-stage-name {
        font-size: 15px;
        font-weight: 700;
        color: #4B3A32;
        margin: 0;
      }
      .rg-stage-meta {
        font-size: 12px;
        color: #8A776D;
        margin: 2px 0 0;
      }
      .rg-stage-right {
        text-align: right;
        flex-shrink: 0;
      }
      .rg-stage-best {
        font-size: 12px;
        font-weight: 700;
        color: #E2655A;
        font-variant-numeric: tabular-nums;
      }
      .rg-stage-sub {
        font-size: 11px;
        color: #9E8D84;
        margin-top: 2px;
      }
      .rg-level-card {
        width: 100%;
        border: 1.5px solid #EAE0D8;
        border-radius: 20px;
        background: #FFFFFF;
        padding: 13px 14px;
        box-shadow: 0 2px 8px rgba(75, 58, 50, 0.05);
        box-sizing: border-box;
      }
      .rg-level-card.locked {
        opacity: 0.58;
        background: #F6EFEA;
        box-shadow: none;
      }
      .rg-level-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .rg-substage-grid {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 6px;
        margin-top: 11px;
        padding-top: 10px;
        border-top: 1px dashed #EAE0D8;
      }
      .rg-substage-btn {
        border: 1.5px solid #EAE0D8;
        border-radius: 13px;
        background: #FFFBF7;
        color: #4B3A32;
        padding: 7px 2px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        cursor: pointer;
        transition: transform 0.12s ease, border-color 0.12s ease, background 0.12s ease;
        min-height: 48px;
        box-sizing: border-box;
      }
      .rg-substage-btn:not(:disabled):active {
        transform: scale(0.94);
      }
      .rg-substage-btn.current {
        background: linear-gradient(135deg, #FFF3F2, #FFE8E5);
        border-color: #FA9F96;
        color: #C94E43;
        box-shadow: 0 2px 6px rgba(226, 101, 90, 0.16);
      }
      .rg-substage-btn.cleared {
        background: #EFFAF3;
        border-color: #B6E3C6;
        color: #2E7D4F;
      }
      .rg-substage-btn:disabled {
        background: #F4ECE6;
        border-color: #E6DBD2;
        color: #9E8D84;
        cursor: not-allowed;
        opacity: 0.72;
      }
      .rg-substage-num {
        font-size: 13px;
        font-weight: 800;
        line-height: 1.1;
      }
      .rg-substage-meta {
        font-size: 10px;
        font-weight: 700;
        line-height: 1.1;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .rg-order-card {
        background: #FFFFFF;
        border: 1.5px solid #FFE3E0;
        border-radius: 18px;
        padding: 10px 12px;
        margin-bottom: 10px;
        box-shadow: 0 2px 6px rgba(226, 101, 90, 0.06);
        flex-shrink: 0;
      }
      .rg-order-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 11px;
        font-weight: 700;
        color: #9E8D84;
        margin-bottom: 7px;
      }
      .rg-order-chips {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px;
      }
      .rg-chip {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        min-width: 0;
        padding: 5px 8px;
        border-radius: 999px;
        background: #FFF3F2;
        border: 1.5px solid #FFC7C1;
        font-size: 13px;
        font-weight: 700;
        color: #4B3A32;
        white-space: nowrap;
        transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease, opacity 0.15s ease;
      }
      .rg-chip-label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        min-width: 0;
      }
      .rg-chip.done {
        background: #EFFAF3;
        border-color: #B6E3C6;
        color: #2E7D4F;
        text-decoration: line-through;
        opacity: 0.78;
      }
      .rg-chip-count {
        font-variant-numeric: tabular-nums;
        color: #E2655A;
      }
      .rg-chip.done .rg-chip-count {
        color: #2E7D4F;
      }
      .rg-preview {
        margin-top: 7px;
        padding-top: 6px;
        border-top: 1px dashed #EAE0D8;
        font-size: 12px;
        color: #9E8D84;
        font-weight: 600;
        display: flex;
        align-items: center;
        flex-wrap: nowrap;
        overflow: hidden;
        min-height: 20px;
        gap: 6px;
      }
      .rg-preview-item {
        display: inline-flex;
        align-items: center;
        gap: 2px;
      }
      .rg-icon-img {
        display: block;
        object-fit: contain;
        pointer-events: none;
        user-select: none;
        -webkit-user-drag: none;
      }
      .rg-toast {
        position: absolute;
        top: 10px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 150;
        pointer-events: none;
        white-space: nowrap;
        font-size: 12px;
        font-weight: 700;
        color: #2E7D4F;
        background: rgba(239, 250, 243, 0.96);
        border: 1px solid #B6E3C6;
        border-radius: 999px;
        padding: 4px 12px;
        box-shadow: 0 4px 12px rgba(46, 125, 79, 0.16);
        animation: rg-toast-in 0.2s ease;
      }
      .rg-room {
        flex: 1;
        min-height: 220px;
        position: relative;
        isolation: isolate;
        overflow: hidden;
        border-radius: 24px;
        border: 2px solid #EAE0D8;
        box-shadow: inset 0 2px 12px rgba(75, 58, 50, 0.06);
        margin-bottom: 10px;
        background-color: #FFFBF7;
        background-size: contain;
        background-position: center center;
        background-repeat: no-repeat;
      }
      .rg-item {
        position: absolute;
        min-width: 44px;
        min-height: 44px;
        width: auto;
        height: auto;
        padding: 0;
        border: none;
        border-radius: 12px;
        background: transparent;
        box-shadow: none;
        font-size: 32px;
        line-height: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transform: translate(-50%, -50%) rotate(var(--rg-rot, 0deg));
        transition: transform 0.1s ease, opacity 0.15s ease, filter 0.15s ease;
        -webkit-tap-highlight-color: transparent;
      }
      .rg-item img {
        display: block;
        width: auto;
        height: auto;
        pointer-events: none;
        user-select: none;
        -webkit-user-drag: none;
        filter: drop-shadow(0 4px 5px rgba(75, 58, 50, 0.28));
        transition: opacity 0.15s ease, filter 0.15s ease;
      }
      .rg-item:not(.blocked):active {
        transform: translate(-50%, -50%) rotate(var(--rg-rot, 0deg)) scale(0.9);
      }
      .rg-item.blocked img {
        opacity: 0.85;
        filter: brightness(0.78) saturate(0.72) drop-shadow(0 2px 3px rgba(75, 58, 50, 0.16));
      }
      .rg-item.blocked span {
        opacity: 0.5;
        filter: grayscale(0.5);
      }
      .rg-item.shake {
        animation: rg-shake 0.32s ease;
      }
      .rg-tray-bar {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }
      .rg-tray {
        flex: 1;
        display: flex;
        align-items: center;
        gap: 6px;
        background: #FFFFFF;
        border: 1.5px solid #EAE0D8;
        border-radius: 18px;
        padding: 7px 8px;
        min-height: 58px;
        box-sizing: border-box;
      }
      .rg-slot {
        flex: 1;
        height: 44px;
        border-radius: 12px;
        border: 1.5px dashed #D8CBC2;
        background: #FFFBF7;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        min-width: 0;
      }
      .rg-slot.filled {
        border-style: solid;
        border-color: #FFC7C1;
        background: #FFF3F2;
      }
      .rg-slot.filled.latest {
        animation: rg-bounce 0.25s ease;
      }
      .rg-slot.danger {
        border-color: #E2655A;
        background: #FFE3E0;
      }
      .rg-help-btn {
        height: 58px;
        padding: 0 12px;
        border-radius: 18px;
        border: none;
        background: linear-gradient(135deg, #F07D72, #E2655A);
        color: #FFFFFF;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        box-shadow: 0 3px 10px rgba(226, 101, 90, 0.28);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        line-height: 1.25;
        flex-shrink: 0;
        min-width: 68px;
        transition: transform 0.12s ease, opacity 0.12s ease;
      }
      .rg-help-btn:active:not(:disabled) {
        transform: scale(0.94);
      }
      .rg-help-btn:disabled {
        background: #E2D6CD;
        color: #8A776D;
        box-shadow: none;
        cursor: not-allowed;
      }
      .rg-tray-caption {
        display: flex;
        justify-content: space-between;
        font-size: 11px;
        color: #9E8D84;
        margin-top: 5px;
        padding: 0 4px;
        flex-shrink: 0;
      }
      .rg-modal-backdrop {
        position: absolute;
        inset: 0;
        background: rgba(75, 58, 50, 0.42);
        backdrop-filter: blur(3px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        z-index: 200;
      }
      .rg-modal {
        width: 100%;
        max-width: 320px;
        background: #FFFFFF;
        border-radius: 26px;
        padding: 24px 20px 20px;
        text-align: center;
        box-shadow: 0 16px 36px rgba(75, 58, 50, 0.22);
        animation: rg-pop-in 0.22s ease;
      }
      .rg-modal-emoji {
        font-size: 46px;
        line-height: 1.1;
        margin-bottom: 8px;
        display: inline-block;
        animation: rg-sparkle 1.4s ease-in-out infinite;
      }
      .rg-modal-title {
        font-size: 20px;
        font-weight: 800;
        color: #4B3A32;
        margin: 0 0 6px;
        word-break: keep-all;
      }
      .rg-modal-desc {
        font-size: 13px;
        color: #7A675D;
        margin: 0 0 16px;
        line-height: 1.5;
        word-break: keep-all;
      }
      .rg-modal-time {
        display: inline-block;
        background: #FFF3F2;
        border: 1px solid #FFE3E0;
        color: #E2655A;
        font-size: 14px;
        font-weight: 700;
        padding: 6px 14px;
        border-radius: 999px;
        margin-bottom: 16px;
        font-variant-numeric: tabular-nums;
      }
      .rg-modal-actions {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .rg-btn-primary {
        width: 100%;
        border: none;
        border-radius: 16px;
        background: linear-gradient(135deg, #F07D72, #E2655A);
        color: #FFFFFF;
        font-size: 14px;
        font-weight: 700;
        padding: 12px 16px;
        cursor: pointer;
        box-shadow: 0 3px 10px rgba(226, 101, 90, 0.25);
      }
      .rg-btn-secondary {
        width: 100%;
        border: 1.5px solid #EAE0D8;
        border-radius: 16px;
        background: #FFFFFF;
        color: #5C473E;
        font-size: 14px;
        font-weight: 700;
        padding: 11px 16px;
        cursor: pointer;
      }
      @media (max-width: 360px) {
        .rg-shell { padding: 10px 10px 12px; }
        .rg-icon-btn { width: 34px; height: 34px; font-size: 15px; border-radius: 12px; }
        .rg-topbar-actions { gap: 4px; }
        .rg-stage-pill { font-size: 13px; padding: 5px 10px; }
        .rg-timer { font-size: 12px; padding: 4px 8px; }
        .rg-chip { font-size: 12px; padding: 4px 7px; gap: 4px; }
      }
      @media (max-height: 580px) {
        .rg-shell { padding: 6px 10px 8px; }
        .rg-topbar { margin-bottom: 6px; }
        .rg-icon-btn { width: 32px; height: 32px; font-size: 14px; border-radius: 11px; }
        .rg-stage-pill { font-size: 12px; padding: 4px 10px; }
        .rg-timer { font-size: 12px; padding: 4px 8px; }
        .rg-order-card { padding: 6px 10px; margin-bottom: 6px; border-radius: 14px; }
        .rg-order-head { margin-bottom: 4px; }
        .rg-chip { padding: 3px 7px; font-size: 12px; }
        .rg-preview { margin-top: 4px; padding-top: 4px; font-size: 11px; }
        .rg-room { min-height: 120px; margin-bottom: 6px; border-radius: 18px; }
        .rg-tray { min-height: 46px; padding: 5px 6px; border-radius: 14px; }
        .rg-slot { height: 34px; border-radius: 10px; }
        .rg-help-btn { height: 46px; min-width: 60px; border-radius: 14px; font-size: 11px; }
        .rg-tray-caption { margin-top: 3px; font-size: 10px; }
      }
    `;
    document.head.appendChild(style);
  }

  let overlayEl = null;
  let shellEl = null;
  let currentNickname = '아기';
  let currentScreen = 'title'; // 'title' | 'play'
  let gameState = null;
  let timerId = null;
  let remainingSeconds = null;
  let warnedLowTime = false;
  let lastAutoFillMsg = '';
  let justAddedTemp = false;
  let prevBodyOverflow = '';

  function handleVisibilityChange() {
    if (!overlayEl) return;
    if (document.hidden) {
      sound.pauseBgmTemp();
    } else {
      sound.resumeBgmIfActive();
    }
  }

  function createSoundToggleBtn() {
    const btn = document.createElement('button');
    btn.id = 'rgSoundBtn';
    btn.type = 'button';
    function syncBtn() {
      const m = sound.isMuted();
      btn.className = 'rg-icon-btn' + (m ? ' muted' : '');
      btn.textContent = m ? '🔇' : '🔊';
      btn.setAttribute('aria-label', m ? '소리 켜기' : '소리 끄기');
      btn.setAttribute('aria-pressed', m ? 'true' : 'false');
    }
    syncBtn();
    btn.addEventListener('click', function () {
      sound.toggleMute();
      syncBtn();
    });
    return btn;
  }

  function clearTimer() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function startTimerIfNeeded() {
    clearTimer();
    if (!gameState || gameState.status !== 'playing') return;
    const stage = STAGES[gameState.stageIdx];
    if (!stage.timeLimit) {
      remainingSeconds = null;
      return;
    }
    remainingSeconds = stage.timeLimit;
    timerId = window.setInterval(function () {
      if (!gameState || gameState.status !== 'playing') {
        clearTimer();
        return;
      }
      const elapsed = Math.floor((Date.now() - gameState.startedAt) / 1000);
      remainingSeconds = Math.max(0, stage.timeLimit - elapsed);
      const timerEl = shellEl ? shellEl.querySelector('#rgTimer') : null;
      if (timerEl) {
        timerEl.textContent = '⏱ ' + formatSec(remainingSeconds);
        if (remainingSeconds <= 20) timerEl.classList.add('urgent');
      }
      if (remainingSeconds <= 10 && remainingSeconds > 0 && !warnedLowTime) {
        warnedLowTime = true;
        sound.playWarn();
      }
      if (remainingSeconds <= 0) {
        clearTimer();
        timeUp(gameState);
        sound.playFail();
        renderPlay();
      }
    }, 250);
  }

  function createItemIconEl(meta, sizePx, extraClass, preserveAspect) {
    if (meta && meta.img) {
      const img = document.createElement('img');
      img.src = meta.img;
      img.alt = meta.label || meta.id || '';
      img.draggable = false;
      img.className = 'rg-icon-img' + (extraClass ? ' ' + extraClass : '');
      if (preserveAspect) {
        img.style.maxWidth = sizePx + 'px';
        img.style.maxHeight = sizePx + 'px';
        img.style.width = 'auto';
        img.style.height = 'auto';
      } else {
        img.style.width = sizePx + 'px';
        img.style.height = sizePx + 'px';
      }
      img.addEventListener('error', function () {
        const fb = document.createElement('span');
        fb.textContent = (meta && meta.emoji) ? meta.emoji : '❓';
        fb.style.fontSize = Math.round(sizePx * 0.85) + 'px';
        fb.style.lineHeight = '1';
        if (img.parentNode) img.parentNode.replaceChild(fb, img);
      });
      return img;
    }
    const span = document.createElement('span');
    span.textContent = (meta && meta.emoji) ? meta.emoji : '❓';
    span.style.fontSize = Math.round(sizePx * 0.85) + 'px';
    span.style.lineHeight = '1';
    return span;
  }

  function renderTitle() {
    clearTimer();
    currentScreen = 'title';
    gameState = null;
    lastAutoFillMsg = '';
    const records = loadRecords();

    shellEl.innerHTML = '';

    // Top bar
    const top = document.createElement('div');
    top.className = 'rg-topbar';
    const soundBtn = createSoundToggleBtn();
    const badge = document.createElement('span');
    badge.className = 'rg-stage-pill';
    badge.textContent = '숨겨진 미니게임 ✨';
    const closeBtn = document.createElement('button');
    closeBtn.className = 'rg-icon-btn';
    closeBtn.setAttribute('aria-label', '닫기');
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', close);
    top.appendChild(soundBtn);
    top.appendChild(badge);
    top.appendChild(closeBtn);
    shellEl.appendChild(top);

    const wrap = document.createElement('div');
    wrap.className = 'rg-title-wrap';

    // Hero
    const hero = document.createElement('div');
    hero.className = 'rg-hero';
    const hBadge = document.createElement('div');
    hBadge.className = 'rg-hero-badge';
    hBadge.textContent = '🧹 ' + LEVELS.length + '레벨 · ' + STAGES.length + '스테이지 정리 퍼즐';
    const title = document.createElement('h2');
    title.className = 'rg-hero-title';
    title.id = 'rgTitle';
    title.textContent = currentNickname + '방 치우기!';
    const rules = document.createElement('p');
    rules.className = 'rg-hero-rules';
    rules.textContent = '가려진 물건은 위 물건부터 치워야 해요. 요구 물건을 치우면 해당 칸만 바로 다음 물건으로 바뀌고, 다른 물건은 임시 칸에 들어가며 칸이 넘치면 실패!';
    hero.appendChild(hBadge);
    hero.appendChild(title);
    hero.appendChild(rules);
    wrap.appendChild(hero);

    // Level cards (each containing 5 stages)
    const grid = document.createElement('div');
    grid.className = 'rg-stage-grid';

    LEVELS.forEach(function (lv, levelIdx) {
      const levelStart = levelIdx * 5;
      const levelStages = STAGES.slice(levelStart, levelStart + 5);
      const levelUnlocked = levelStart <= records.maxCleared + 1;
      const clearedInLevel = Math.max(0, Math.min(5, records.maxCleared - levelStart + 1));
      const levelCleared = clearedInLevel >= 5;

      const card = document.createElement('div');
      card.className = 'rg-level-card' + (levelUnlocked ? '' : ' locked');
      card.dataset.levelIdx = String(levelIdx);

      const head = document.createElement('div');
      head.className = 'rg-level-head';

      const left = document.createElement('div');
      left.className = 'rg-stage-left';

      const icon = document.createElement('div');
      icon.className = 'rg-stage-icon';
      icon.style.background = lv.bg;
      if (levelUnlocked) {
        icon.appendChild(createItemIconEl(lv.items[0], 34));
      } else {
        icon.textContent = '🔒';
      }

      const info = document.createElement('div');
      const name = document.createElement('p');
      name.className = 'rg-stage-name';
      name.textContent = lv.label + ' ' + lv.name;

      const minTotal = getStageTotalCount(levelStages[0]);
      const maxTotal = getStageTotalCount(levelStages[levelStages.length - 1]);
      const hasOverlap = levelStages.some(function (s) { return s.overlap; });
      const hasTimer = levelStages.some(function (s) { return !!s.timeLimit; });
      const metaParts = [lv.items.length + '종', minTotal + '~' + maxTotal + '개'];
      if (hasOverlap) metaParts.push('겹침');
      if (hasTimer) metaParts.push('제한시간');
      const meta = document.createElement('p');
      meta.className = 'rg-stage-meta';
      meta.textContent = metaParts.join(' · ');

      info.appendChild(name);
      info.appendChild(meta);
      left.appendChild(icon);
      left.appendChild(info);

      const right = document.createElement('div');
      right.className = 'rg-stage-right';
      const bestEl = document.createElement('div');
      bestEl.className = 'rg-stage-best';
      if (levelCleared) {
        bestEl.style.color = '#2E7D4F';
        bestEl.textContent = '완료 ✓';
      } else if (levelUnlocked) {
        bestEl.textContent = clearedInLevel + ' / 5';
      } else {
        bestEl.style.color = '#9E8D84';
        bestEl.textContent = '잠김';
      }
      const sub = document.createElement('div');
      sub.className = 'rg-stage-sub';
      const minSlots = Math.min.apply(null, levelStages.map(function (s) { return s.slots; }));
      const maxSlots = Math.max.apply(null, levelStages.map(function (s) { return s.slots; }));
      sub.textContent = minSlots === maxSlots ? ('임시 ' + minSlots + '칸') : ('임시 ' + maxSlots + '~' + minSlots + '칸');
      right.appendChild(bestEl);
      right.appendChild(sub);

      head.appendChild(left);
      head.appendChild(right);
      card.appendChild(head);

      if (levelUnlocked) {
        const subGrid = document.createElement('div');
        subGrid.className = 'rg-substage-grid';

        levelStages.forEach(function (stage) {
          const idx = stage.id;
          const unlocked = idx <= records.maxCleared + 1;
          const cleared = idx <= records.maxCleared;
          const isCurrent = idx === records.maxCleared + 1;
          const best = records.best[idx];

          const btn = document.createElement('button');
          btn.className = 'rg-substage-btn' + (cleared ? ' cleared' : (isCurrent ? ' current' : ''));
          btn.dataset.stageIdx = String(idx);
          btn.disabled = !unlocked;
          btn.setAttribute('aria-label', stage.label + ' ' + stage.name + (cleared ? ' 완료' : unlocked ? ' 도전' : ' 잠김'));

          const numEl = document.createElement('span');
          numEl.className = 'rg-substage-num';
          numEl.textContent = String(stage.stageNum);

          const mEl = document.createElement('span');
          mEl.className = 'rg-substage-meta';
          if (cleared && typeof best === 'number') {
            mEl.textContent = formatSec(best);
          } else if (cleared) {
            mEl.textContent = '✓';
          } else if (isCurrent) {
            mEl.textContent = '도전';
          } else {
            mEl.textContent = '🔒';
          }

          btn.appendChild(numEl);
          btn.appendChild(mEl);

          if (unlocked) {
            btn.addEventListener('click', function () {
              startStage(idx);
            });
          }
          subGrid.appendChild(btn);
        });

        card.appendChild(subGrid);
      }

      grid.appendChild(card);
    });

    wrap.appendChild(grid);
    shellEl.appendChild(wrap);
  }

  function startStage(stageIdx) {
    gameState = createState(stageIdx);
    currentScreen = 'play';
    lastAutoFillMsg = '';
    justAddedTemp = false;
    warnedLowTime = false;
    sound.unlock();
    sound.startBgm();
    sound.playClick();
    startTimerIfNeeded();
    renderPlay();
  }

  function recordClear(stageIdx, elapsedSec) {
    const records = loadRecords();
    if (stageIdx > records.maxCleared) {
      records.maxCleared = stageIdx;
    }
    if (typeof records.best[stageIdx] !== 'number' || elapsedSec < records.best[stageIdx]) {
      records.best[stageIdx] = elapsedSec;
    }
    saveRecords(records);
  }

  function renderPlay() {
    if (!gameState || !shellEl) return;
    const stage = STAGES[gameState.stageIdx];
    const queue = getStageQueue(stage);
    const remainingObjects = getRemainingObjects(gameState);
    const totalRemaining = remainingObjects.length;

    shellEl.innerHTML = '';

    // Top bar
    const top = document.createElement('div');
    top.className = 'rg-topbar';

    const backBtn = document.createElement('button');
    backBtn.className = 'rg-icon-btn';
    backBtn.setAttribute('aria-label', '레벨 선택으로');
    backBtn.textContent = '✕';
    backBtn.addEventListener('click', renderTitle);

    const center = document.createElement('div');
    center.style.display = 'flex';
    center.style.alignItems = 'center';
    center.style.gap = '6px';

    const pill = document.createElement('span');
    pill.className = 'rg-stage-pill';
    pill.textContent = stage.label + ' ' + stage.name;
    center.appendChild(pill);

    if (stage.timeLimit) {
      const elapsed = Math.floor((Date.now() - gameState.startedAt) / 1000);
      const secLeft = remainingSeconds !== null ? remainingSeconds : Math.max(0, stage.timeLimit - elapsed);
      const timer = document.createElement('span');
      timer.className = 'rg-timer' + (secLeft <= 20 ? ' urgent' : '');
      timer.id = 'rgTimer';
      timer.textContent = '⏱ ' + formatSec(secLeft);
      center.appendChild(timer);
    }

    const restartBtn = document.createElement('button');
    restartBtn.className = 'rg-icon-btn';
    restartBtn.setAttribute('aria-label', '다시 시작');
    restartBtn.textContent = '↻';
    restartBtn.addEventListener('click', function () {
      startStage(gameState.stageIdx);
    });

    const actionsWrap = document.createElement('div');
    actionsWrap.className = 'rg-topbar-actions';
    actionsWrap.appendChild(createSoundToggleBtn());
    actionsWrap.appendChild(restartBtn);

    top.appendChild(backBtn);
    top.appendChild(center);
    top.appendChild(actionsWrap);
    shellEl.appendChild(top);

    // Order card
    const orderCard = document.createElement('div');
    orderCard.className = 'rg-order-card';

    const head = document.createElement('div');
    head.className = 'rg-order-head';
    const stepText = document.createElement('span');
    stepText.textContent = '완료 목록 ' + gameState.completedReqs + ' / ' + gameState.totalReqs;
    const remText = document.createElement('span');
    remText.textContent = '남은 ' + totalRemaining + '개';
    head.appendChild(stepText);
    head.appendChild(remText);
    orderCard.appendChild(head);

    const chips = document.createElement('div');
    chips.className = 'rg-order-chips';
    gameState.activeReqs.forEach(function (slot, slotIdx) {
      if (!slot) {
        const doneChip = document.createElement('span');
        doneChip.className = 'rg-chip done';
        doneChip.dataset.slotIdx = String(slotIdx);
        doneChip.textContent = '정리 끝 ✓';
        chips.appendChild(doneChip);
        return;
      }
      const meta = getItemMeta(stage, slot.item);
      const chip = document.createElement('span');
      chip.className = 'rg-chip' + (slot.have >= slot.count ? ' done' : '');
      chip.dataset.slotIdx = String(slotIdx);
      chip.dataset.reqItem = slot.item;
      chip.appendChild(createItemIconEl(meta, 20));
      const lbl = document.createElement('span');
      lbl.className = 'rg-chip-label';
      lbl.textContent = meta.label;
      chip.appendChild(lbl);
      const cnt = document.createElement('span');
      cnt.className = 'rg-chip-count';
      cnt.textContent = slot.have + '/' + slot.count;
      chip.appendChild(cnt);
      chips.appendChild(chip);
    });
    orderCard.appendChild(chips);

    if (stage.preview) {
      const prev = document.createElement('div');
      prev.className = 'rg-preview';
      const upcoming = queue.slice(gameState.nextQueueIdx, gameState.nextQueueIdx + 2);
      if (gameState.status === 'cleared') {
        prev.textContent = '정리 완료! ✓';
      } else if (upcoming.length > 0) {
        const pLbl = document.createElement('span');
        pLbl.textContent = '다음:';
        prev.appendChild(pLbl);
        upcoming.forEach(function (req) {
          const itemWrap = document.createElement('span');
          itemWrap.className = 'rg-preview-item';
          itemWrap.appendChild(createItemIconEl(getItemMeta(stage, req.item), 18));
          const xCnt = document.createElement('span');
          xCnt.textContent = '×' + req.count;
          itemWrap.appendChild(xCnt);
          prev.appendChild(itemWrap);
        });
      } else {
        prev.textContent = '마지막 정리!';
      }
      orderCard.appendChild(prev);
    }

    shellEl.appendChild(orderCard);

    // Room playfield
    const room = document.createElement('div');
    room.className = 'rg-room';
    room.style.backgroundColor = stage.bgImage ? '#FFFBF7' : stage.bg;
    if (stage.bgImage) {
      room.style.backgroundImage = 'url("' + stage.bgImage + '")';
    }

    if (lastAutoFillMsg) {
      const toast = document.createElement('div');
      toast.className = 'rg-toast';
      toast.textContent = lastAutoFillMsg;
      room.appendChild(toast);
    }

    const orderedObjects = remainingObjects.slice().sort(function (a, b) {
      return (a.z - b.z) || (a.oid - b.oid);
    });

    orderedObjects.forEach(function (obj, stackIdx) {
      const free = isFree(obj, remainingObjects, stage);
      const meta = getItemMeta(stage, obj.item);
      const btn = document.createElement('button');
      btn.className = 'rg-item' + (free ? '' : ' blocked');
      btn.dataset.oid = String(obj.oid);
      btn.dataset.item = obj.item;
      btn.setAttribute('aria-label', meta.label + (free ? '' : ' (가려짐)'));
      btn.style.left = obj.x + '%';
      btn.style.top = obj.y + '%';
      btn.style.zIndex = String(stackIdx + 1);
      btn.style.setProperty('--rg-rot', obj.rot + 'deg');
      btn.appendChild(createItemIconEl(meta, meta.size || 52, '', true));

      btn.addEventListener('click', function () {
        if (!gameState || gameState.status !== 'playing') return;
        const prevCompleted = gameState.completedReqs;
        const res = tap(gameState, obj.oid);
        if (!res.ok) {
          if (res.reason === 'blocked') {
            sound.playBlocked();
            btn.classList.remove('shake');
            void btn.offsetWidth;
            btn.classList.add('shake');
          }
          return;
        }
        if (res.autoFilled && res.autoFilled.length > 0) {
          lastAutoFillMsg = '✨ 임시 칸에서 ' + res.autoFilled.length + '개 자동 정리!';
        } else {
          lastAutoFillMsg = '';
        }
        justAddedTemp = (res.dest === 'temp');

        if (gameState.status === 'cleared') {
          clearTimer();
          const elapsed = Math.max(1, Math.floor((Date.now() - gameState.startedAt) / 1000));
          recordClear(gameState.stageIdx, elapsed);
          sound.playClear(stage.stageNum === 5, gameState.stageIdx === STAGES.length - 1);
        } else if (gameState.status === 'failed') {
          clearTimer();
          sound.playFail();
        } else if (res.autoFilled && res.autoFilled.length > 0) {
          sound.playAutoFill();
        } else if (gameState.completedReqs > prevCompleted) {
          sound.playSlotComplete();
        } else if (res.dest === 'order') {
          sound.playMatch();
        } else if (res.dest === 'temp') {
          sound.playTemp();
        }
        renderPlay();
      });

      room.appendChild(btn);
    });

    shellEl.appendChild(room);

    // Temp tray + help button
    const trayBar = document.createElement('div');
    trayBar.className = 'rg-tray-bar';

    const tray = document.createElement('div');
    tray.className = 'rg-tray';
    tray.id = 'rgTray';
    const isNearFull = gameState.temp.length >= stage.slots;

    for (let i = 0; i < stage.slots; i++) {
      const slot = document.createElement('div');
      const itemId = gameState.temp[i];
      if (itemId) {
        const classes = ['rg-slot', 'filled'];
        if (justAddedTemp && i === gameState.temp.length - 1) {
          classes.push('latest');
        }
        if (isNearFull) classes.push('danger');
        slot.className = classes.join(' ');
        slot.appendChild(createItemIconEl(getItemMeta(stage, itemId), 32));
      } else {
        slot.className = 'rg-slot';
      }
      tray.appendChild(slot);
    }

    const helpBtn = document.createElement('button');
    helpBtn.className = 'rg-help-btn';
    helpBtn.id = 'rgHelpBtn';
    helpBtn.disabled = gameState.helpLeft <= 0 || gameState.temp.length === 0 || gameState.status !== 'playing';
    const hLine1 = document.createElement('span');
    hLine1.textContent = '꺼내기';
    const hLine2 = document.createElement('span');
    hLine2.textContent = '(' + gameState.helpLeft + ')';
    helpBtn.appendChild(hLine1);
    helpBtn.appendChild(hLine2);
    helpBtn.addEventListener('click', function () {
      if (!gameState) return;
      const res = useHelp(gameState);
      if (res.ok) {
        sound.playHelp();
        lastAutoFillMsg = '↩ ' + res.moved.length + '개를 다시 방에 꺼냈어요!';
        justAddedTemp = false;
        renderPlay();
      }
    });

    trayBar.appendChild(tray);
    trayBar.appendChild(helpBtn);
    shellEl.appendChild(trayBar);

    const caption = document.createElement('div');
    caption.className = 'rg-tray-caption';
    const cLeft = document.createElement('span');
    cLeft.textContent = '임시 칸 ' + gameState.temp.length + '/' + stage.slots;
    const cRight = document.createElement('span');
    cRight.textContent = stage.overlap ? '어두운 물건은 위 물건부터 치워요' : '순서대로 물건을 눌러 치워요';
    caption.appendChild(cLeft);
    caption.appendChild(cRight);
    shellEl.appendChild(caption);

    // Result modal
    if (gameState.status === 'cleared' || gameState.status === 'failed') {
      const backdrop = document.createElement('div');
      backdrop.className = 'rg-modal-backdrop';
      backdrop.id = 'rgResultModal';

      const modal = document.createElement('div');
      modal.className = 'rg-modal';

      if (gameState.status === 'cleared') {
        const elapsed = Math.max(1, Math.floor((Date.now() - gameState.startedAt) / 1000));
        const isFinal = gameState.stageIdx === STAGES.length - 1;
        const isLevelClear = stage.stageNum === 5;
        const nextStage = !isFinal ? STAGES[gameState.stageIdx + 1] : null;

        const emoji = document.createElement('div');
        emoji.className = 'rg-modal-emoji';
        emoji.textContent = isFinal ? '🎉' : (isLevelClear ? '🏆' : '✨');

        const mTitle = document.createElement('h3');
        mTitle.className = 'rg-modal-title';
        mTitle.textContent = isFinal
          ? currentNickname + '방이 반짝반짝해졌어요! ✨'
          : isLevelClear
            ? '레벨 ' + (stage.levelId + 1) + ' ' + stage.name + ' 정복!'
            : stage.label + ' 정리 완료!';

        const mDesc = document.createElement('p');
        mDesc.className = 'rg-modal-desc';
        mDesc.textContent = isFinal
          ? LEVELS.length + '개 레벨 ' + STAGES.length + '개 스테이지를 모두 완벽하게 치웠어요!'
          : isLevelClear
            ? '다음 레벨 ' + nextStage.name + '이 열렸어요! 도전해 볼까요?'
            : '조금 더 어려워진 다음 스테이지도 치워 볼까요?';

        const mTime = document.createElement('div');
        mTime.className = 'rg-modal-time';
        mTime.textContent = '걸린 시간 ' + formatSec(elapsed);

        const actions = document.createElement('div');
        actions.className = 'rg-modal-actions';

        if (!isFinal) {
          const nextBtn = document.createElement('button');
          nextBtn.className = 'rg-btn-primary';
          nextBtn.textContent = isLevelClear
            ? '레벨 ' + (nextStage.levelId + 1) + ' 도전!'
            : '다음 스테이지 (' + nextStage.label.replace('Lv.', '') + ')';
          nextBtn.addEventListener('click', function () {
            startStage(gameState.stageIdx + 1);
          });
          actions.appendChild(nextBtn);
        }

        const listBtn = document.createElement('button');
        listBtn.className = isFinal ? 'rg-btn-primary' : 'rg-btn-secondary';
        listBtn.textContent = '레벨 선택';
        listBtn.addEventListener('click', renderTitle);
        actions.appendChild(listBtn);

        modal.appendChild(emoji);
        modal.appendChild(mTitle);
        modal.appendChild(mDesc);
        modal.appendChild(mTime);
        modal.appendChild(actions);
      } else {
        const emoji = document.createElement('div');
        emoji.className = 'rg-modal-emoji';
        emoji.style.animation = 'none';
        emoji.textContent = gameState.failReason === 'time' ? '⏰' : '🧺';

        const mTitle = document.createElement('h3');
        mTitle.className = 'rg-modal-title';
        mTitle.textContent = gameState.failReason === 'time' ? '시간 초과!' : '임시 칸이 넘쳤어요!';

        const mDesc = document.createElement('p');
        mDesc.className = 'rg-modal-desc';
        mDesc.textContent = '같은 배치로 다시 도전해서 정리 순서를 익혀보세요.';

        const actions = document.createElement('div');
        actions.className = 'rg-modal-actions';

        const retryBtn = document.createElement('button');
        retryBtn.className = 'rg-btn-primary';
        retryBtn.textContent = '다시 하기';
        retryBtn.addEventListener('click', function () {
          startStage(gameState.stageIdx);
        });

        const listBtn = document.createElement('button');
        listBtn.className = 'rg-btn-secondary';
        listBtn.textContent = '레벨 선택';
        listBtn.addEventListener('click', renderTitle);

        actions.appendChild(retryBtn);
        actions.appendChild(listBtn);

        modal.appendChild(emoji);
        modal.appendChild(mTitle);
        modal.appendChild(mDesc);
        modal.appendChild(actions);
      }

      backdrop.appendChild(modal);
      shellEl.appendChild(backdrop);
    }
  }

  function open(nickname) {
    injectStyles();
    const trimmed = typeof nickname === 'string' ? nickname.trim() : '';
    currentNickname = trimmed || '아기';

    if (!overlayEl) {
      prevBodyOverflow = document.body.style.overflow || '';
      document.body.style.overflow = 'hidden';

      overlayEl = document.createElement('div');
      overlayEl.className = 'rg-overlay';
      overlayEl.id = 'roomGameOverlay';

      shellEl = document.createElement('div');
      shellEl.className = 'rg-shell';
      overlayEl.appendChild(shellEl);
      document.body.appendChild(overlayEl);
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }

    sound.unlock();
    sound.startBgm();
    renderTitle();
  }

  function close() {
    clearTimer();
    sound.stopBgm();
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    if (overlayEl && overlayEl.parentNode) {
      overlayEl.parentNode.removeChild(overlayEl);
    }
    overlayEl = null;
    shellEl = null;
    gameState = null;
    currentScreen = 'title';
    document.body.style.overflow = prevBodyOverflow;
  }

  window.RoomGame = {
    open: open,
    close: close,
    engine: engine,
    sound: sound
  };
})();
