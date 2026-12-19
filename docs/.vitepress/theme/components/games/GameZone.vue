<template>
  <div class="gz">
    <div class="gz__bg" aria-hidden="true">
      <span class="gz__glow gz__glow--a"></span>
      <span class="gz__glow gz__glow--b"></span>
      <span class="gz__grid"></span>
    </div>

    <div class="gz__shell">
      <header class="gz__hero">
        <span class="gz__eyebrow">
          <span class="gz__eyebrow-dot" aria-hidden="true"></span>
          MINI GAME ZONE
        </span>
        <h1 class="gz__title">小游戏<span>专区</span></h1>
        <p class="gz__lead">手机也能玩的小游戏。开一局，喘口气。</p>
        <div class="gz__badges" aria-label="专区特色">
          <span>无需下载</span>
          <span>单指操作</span>
          <span>题库随机抽</span>
        </div>
      </header>

      <section class="gz__section" aria-labelledby="gz-now-title">
        <div class="gz__section-head">
          <div>
            <span class="gz__kicker">NOW SERVING</span>
            <h2 id="gz-now-title" class="gz__heading">本期招牌</h2>
          </div>
          <span class="gz__count"><b>01</b> / 01</span>
        </div>

        <article class="game-card">
          <div class="game-card__art" aria-hidden="true">
            <div class="preview">
              <span class="preview__spot"></span>
              <span class="preview__floor"></span>
              <span class="preview__tag">GAME 01</span>

              <div class="preview__door preview__door--men">
                <span class="preview__leaf">
                  <span class="preview__sign">
                    <RestroomIcon name="male" />
                    <b>MEN</b>
                  </span>
                  <i class="preview__panel preview__panel--top"></i>
                  <i class="preview__panel preview__panel--bottom"></i>
                  <em class="preview__handle"></em>
                </span>
              </div>

              <div class="preview__door preview__door--women">
                <span class="preview__leaf">
                  <span class="preview__sign preview__sign--hot">
                    <RestroomIcon name="female" />
                    <b>WOMEN</b>
                  </span>
                  <i class="preview__panel preview__panel--top"></i>
                  <i class="preview__panel preview__panel--bottom"></i>
                  <em class="preview__handle"></em>
                </span>
              </div>

              <span class="preview__toilet"><ToiletTrophy /></span>
              <span class="preview__floor-label">32 DOORS · 1 TOILET</span>
            </div>

            <div class="game-card__art-foot">
              <span><i></i>跑酷认门</span>
              <span><i></i>选错撞不开</span>
              <span><i></i>终点领马桶</span>
            </div>
          </div>

          <div class="game-card__body">
            <div class="game-card__meta">
              <span class="game-card__num">01</span>
              <span class="game-card__tag">跑酷认门</span>
              <span class="game-card__new">NEW</span>
            </div>
            <h3 class="game-card__title">找到女厕所</h3>
            <p class="game-card__desc">
              每局从 46 道真实厕所门牌里随机抽 32 道，最后一题是日常认门题。小人跑步撞门，选错弹回，终点带走女厕所马桶。
            </p>
            <div class="game-card__chips">
              <span>跑酷认门</span>
              <span>随机 32 题</span>
              <span>终点马桶</span>
            </div>
            <div class="game-card__action">
              <a class="gz-cta" :href="withBase('/games/toilet.html')">
                <span>开始找厕所</span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M5 12h14m-6-6 6 6-6 6"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </a>
              <span class="game-card__hint">约 3 分钟</span>
            </div>
            <p class="game-card__record">
              <template v-if="best">本机最佳：{{ recordSummary(best) }}</template>
              <template v-else>还没有纪录，来当第一个。</template>
            </p>
          </div>
        </article>
      </section>

      <section class="gz__soon" aria-labelledby="gz-soon-title">
        <div class="gz__section-head">
          <div>
            <span class="gz__kicker">COMING SOON</span>
            <h2 id="gz-soon-title" class="gz__heading gz__heading--small">还有新游戏在装修</h2>
          </div>
        </div>
        <div class="gz__soon-grid">
          <div class="soon-card">
            <span class="soon-card__num">02</span>
            <span class="soon-card__mark">?</span>
            <span class="soon-card__name">敬请期待</span>
          </div>
          <div class="soon-card">
            <span class="soon-card__num">03</span>
            <span class="soon-card__mark">?</span>
            <span class="soon-card__name">敬请期待</span>
          </div>
          <div class="soon-card soon-card--more">
            <span class="soon-card__num">MORE</span>
            <span class="soon-card__mark">✦</span>
            <span class="soon-card__name">正在赶来的路上</span>
          </div>
        </div>
      </section>

      <footer class="gz__foot">
        <span>GAME ZONE · 选错门不会扣体力</span>
        <a :href="withBase('/')">回到博客首页</a>
      </footer>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import RestroomIcon from './RestroomIcon.vue'
import ToiletTrophy from './ToiletTrophy.vue'
import { loadToiletBest, recordSummary } from './toiletRecord.js'

const best = ref(null)

onMounted(() => {
  best.value = loadToiletBest()
})
</script>

<style scoped>
.gz,
.gz *,
.gz *::before,
.gz *::after {
  box-sizing: border-box;
}

.gz {
  --gz-ink: #fff8ee;
  --gz-muted: #b8bdd6;
  --gz-faint: #8d93b0;
  --gz-pink: #ff8fb6;
  --gz-pink-strong: #ff5c8a;
  --gz-teal: #4fe0cf;
  --gz-gold: #ffd166;
  --gz-line: rgba(255, 255, 255, 0.12);
  position: relative;
  isolation: isolate;
  min-height: calc(100vh - var(--vp-nav-height, 64px));
  min-height: calc(100svh - var(--vp-nav-height, 64px));
  overflow: hidden;
  padding: clamp(28px, 5vw, 56px) clamp(14px, 3vw, 24px) 44px;
  color: var(--gz-ink);
  background:
    radial-gradient(1000px 560px at 4% -6%, rgba(255, 92, 138, 0.2), transparent 61%),
    radial-gradient(820px 600px at 98% 20%, rgba(79, 224, 207, 0.14), transparent 58%),
    radial-gradient(900px 600px at 48% 100%, rgba(129, 95, 255, 0.19), transparent 59%),
    #080b1a;
}

.gz__bg {
  position: absolute;
  z-index: -1;
  inset: 0;
  pointer-events: none;
}

.gz__glow {
  position: absolute;
  width: 480px;
  height: 480px;
  border-radius: 50%;
  filter: blur(100px);
  opacity: 0.36;
}

.gz__glow--a {
  top: -240px;
  left: -200px;
  background: #ff4f86;
}

.gz__glow--b {
  right: -230px;
  bottom: -240px;
  background: #3ecfbf;
}

.gz__grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.045) 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: radial-gradient(ellipse at 50% 12%, #000 0%, transparent 72%);
}

.gz__shell {
  width: 100%;
  max-width: 900px;
  margin: 0 auto;
}

.gz__hero {
  position: relative;
  padding: 4px 0 6px;
}

.gz__hero::after {
  position: absolute;
  right: -30px;
  bottom: -58px;
  z-index: -1;
  color: transparent;
  font-size: clamp(110px, 19vw, 188px);
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.1em;
  content: 'PLAY';
  opacity: 0.7;
  pointer-events: none;
  -webkit-text-stroke: 1px rgba(255, 255, 255, 0.1);
}

.gz__eyebrow {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  color: var(--gz-teal);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.2em;
}

.gz__eyebrow-dot {
  width: 6px;
  height: 6px;
  background: var(--gz-teal);
  border-radius: 50%;
  box-shadow: 0 0 12px rgba(79, 224, 207, 0.9);
}

.gz__title {
  margin: 14px 0 0;
  color: var(--gz-ink);
  font-size: clamp(46px, 8.2vw, 78px);
  font-weight: 900;
  line-height: 0.98;
  letter-spacing: -0.075em;
}

.gz__title span {
  color: transparent;
  background: linear-gradient(120deg, #ffe2b5 0%, #ffabc7 42%, #ff7fa9 72%, #b7a4ff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  filter: drop-shadow(0 10px 28px rgba(255, 127, 169, 0.26));
}

.gz__lead {
  max-width: 28em;
  margin: 16px 0 0;
  color: var(--gz-muted);
  font-size: clamp(13px, 2vw, 15px);
  line-height: 1.75;
}

.gz__badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 18px;
}

.gz__badges span {
  padding: 6px 12px;
  color: #e8e4f6;
  font-size: 11px;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.055);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 999px;
}

.gz__section {
  margin-top: clamp(34px, 6vw, 52px);
}

.gz__section-head {
  display: flex;
  gap: 16px;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 14px;
}

.gz__kicker {
  display: block;
  color: var(--gz-teal);
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.18em;
}

.gz__heading {
  margin: 4px 0 0;
  color: var(--gz-ink);
  font-size: clamp(23px, 3.2vw, 30px);
  font-weight: 900;
  line-height: 1.15;
  letter-spacing: -0.035em;
}

.gz__heading--small {
  font-size: clamp(19px, 2.8vw, 24px);
}

.gz__count {
  flex: none;
  color: var(--gz-faint);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.gz__count b {
  color: var(--gz-gold);
  font-size: 19px;
  font-weight: 900;
}

/* 招牌游戏卡 */
.game-card {
  display: grid;
  grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
  overflow: hidden;
  color: #242b3f;
  background:
    radial-gradient(440px 230px at 100% 0%, rgba(255, 199, 214, 0.56), transparent 67%),
    #fff7ed;
  border: 1px solid rgba(255, 255, 255, 0.56);
  border-radius: 28px;
  box-shadow:
    0 30px 80px rgba(0, 0, 0, 0.44),
    inset 0 1px 0 rgba(255, 255, 255, 0.84);
}

.game-card__art {
  display: flex;
  flex-direction: column;
  gap: 12px;
  justify-content: space-between;
  padding: 18px;
  background:
    radial-gradient(340px 260px at 50% 38%, rgba(255, 143, 182, 0.25), transparent 68%),
    linear-gradient(155deg, #202747, #0d1128 68%);
  border-radius: 28px 0 0 28px;
}

.preview {
  position: relative;
  flex: none;
  height: clamp(230px, 31vw, 306px);
  overflow: hidden;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.035), transparent 44%),
    linear-gradient(180deg, #1b2246, #0b1026);
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 19px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

.preview__spot {
  position: absolute;
  top: -65%;
  left: 50%;
  width: 110%;
  height: 150%;
  background: conic-gradient(
    from 202deg at 50% 0%,
    transparent 0deg,
    rgba(255, 214, 149, 0.17) 18deg,
    transparent 41deg
  );
  transform: translateX(-50%);
  pointer-events: none;
}

.preview__floor {
  position: absolute;
  right: -10%;
  bottom: -24%;
  left: -10%;
  height: 48%;
  background: radial-gradient(ellipse at 50% 0%, rgba(255, 196, 213, 0.18), transparent 64%);
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 50% 50% 0 0;
}

.preview__tag {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 4;
  padding: 4px 7px;
  color: #ffd58a;
  font-size: 8px;
  font-weight: 800;
  letter-spacing: 0.16em;
  background: rgba(8, 12, 30, 0.56);
  border: 1px solid rgba(255, 213, 138, 0.25);
  border-radius: 999px;
}

.preview__floor-label {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 4;
  color: rgba(255, 255, 255, 0.4);
  font-size: 7px;
  font-weight: 800;
  letter-spacing: 0.12em;
}

.preview__door {
  position: absolute;
  bottom: 16px;
  z-index: 2;
  width: clamp(64px, 26%, 78px);
}

.preview__door--men {
  left: 8px;
}

.preview__door--women {
  right: 8px;
}

.preview__sign {
  position: absolute;
  top: 9px;
  right: 6px;
  left: 6px;
  z-index: 3;
  display: flex;
  gap: 3px;
  align-items: center;
  justify-content: center;
  height: 26px;
  overflow: hidden;
  color: #204773;
  background: linear-gradient(135deg, #e4f2ff, #bddcff);
  border: 1.5px solid #94c3f3;
  border-radius: 8px;
  box-shadow:
    0 3px 0 rgba(0, 0, 0, 0.22),
    0 6px 10px rgba(0, 0, 0, 0.23);
}

.preview__sign--hot {
  color: #7e2c49;
  background: linear-gradient(135deg, #ffe5ee, #ffc0d4);
  border-color: #ef9bb4;
}

.preview__sign :deep(.restroom-icon) {
  width: 14px;
  height: 14px;
}

.preview__sign b {
  font-size: 5.5px;
  font-weight: 900;
  letter-spacing: 0.02em;
}

.preview__leaf {
  position: relative;
  display: block;
  width: 100%;
  height: clamp(100px, 16vw, 126px);
  overflow: hidden;
  background:
    linear-gradient(90deg, rgba(255, 255, 255, 0.09), transparent 26% 78%, rgba(0, 0, 0, 0.18)),
    linear-gradient(160deg, #2d5d60, #183b3e);
  border: 2.5px solid #ead5bd;
  border-radius: 34px 34px 6px 6px;
  box-shadow:
    0 10px 16px rgba(0, 0, 0, 0.3),
    inset 0 12px 16px rgba(0, 0, 0, 0.16);
}

.preview__panel {
  position: absolute;
  right: 15%;
  left: 15%;
  display: block;
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 4px;
  box-shadow: inset 0 6px 10px rgba(0, 0, 0, 0.14);
}

.preview__panel--top {
  top: 38%;
  height: 22%;
}

.preview__panel--bottom {
  top: 65%;
  height: 22%;
}

.preview__handle {
  position: absolute;
  top: 52%;
  right: 9%;
  display: block;
  width: 8px;
  height: 8px;
  background: radial-gradient(circle at 34% 28%, #fff3c6, #d6a34b 55%, #8c5c20);
  border: 1px solid #6d4919;
  border-radius: 50%;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
}

.preview__toilet {
  position: absolute;
  bottom: 20px;
  left: 50%;
  z-index: 3;
  display: block;
  width: clamp(94px, 42%, 134px);
  transform: translateX(-50%);
}

.preview__toilet :deep(.toilet-trophy) {
  animation-duration: 4.4s;
  filter: drop-shadow(0 14px 16px rgba(0, 0, 0, 0.35));
}

.game-card__art-foot {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 11px;
  justify-content: space-between;
  padding: 0 2px;
  color: #bdc2dc;
  font-size: 9px;
  font-weight: 600;
}

.game-card__art-foot span {
  display: inline-flex;
  gap: 4px;
  align-items: center;
  white-space: nowrap;
}

.game-card__art-foot i {
  width: 4px;
  height: 4px;
  background: var(--gz-teal);
  border-radius: 50%;
  box-shadow: 0 0 7px rgba(79, 224, 207, 0.8);
}

.game-card__body {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: clamp(20px, 3vw, 30px);
}

.game-card__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.game-card__num {
  color: #b47a5f;
  font-size: 11px;
  font-weight: 900;
  letter-spacing: 0.1em;
}

.game-card__tag {
  padding: 4px 9px;
  color: #963b59;
  font-size: 10px;
  font-weight: 800;
  background: #ffe4ed;
  border: 1px solid #f3bfd0;
  border-radius: 999px;
}

.game-card__new {
  padding: 4px 8px;
  color: #513312;
  font-size: 9px;
  font-weight: 900;
  letter-spacing: 0.08em;
  background: linear-gradient(135deg, #ffe3a9, #ffbf83);
  border-radius: 999px;
}

.game-card__title {
  margin: 12px 0 0;
  color: #20263b;
  font-size: clamp(32px, 4.4vw, 44px);
  font-weight: 900;
  line-height: 1.04;
  letter-spacing: -0.06em;
}

.game-card__desc {
  max-width: 28em;
  margin: 12px 0 0;
  color: #5b5870;
  font-size: clamp(12px, 1.7vw, 13.5px);
  line-height: 1.75;
}

.game-card__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 14px;
}

.game-card__chips span {
  padding: 4px 9px;
  color: #6c5a73;
  font-size: 10px;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.66);
  border: 1px solid rgba(36, 48, 75, 0.1);
  border-radius: 8px;
}

.game-card__action {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  margin-top: 18px;
}

.gz-cta {
  display: inline-flex;
  gap: 11px;
  align-items: center;
  min-height: 46px;
  padding: 0 9px 0 20px;
  color: #351225;
  font-size: 14px;
  font-weight: 900;
  text-decoration: none;
  background: linear-gradient(135deg, #ffd7a9 0%, #ffa4c2 43%, #ff6e99 100%);
  border-radius: 999px;
  box-shadow:
    0 10px 22px rgba(255, 92, 138, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.55);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.gz-cta svg {
  width: 30px;
  height: 30px;
  padding: 7px;
  color: #fff6e8;
  background: #2a1935;
  border-radius: 50%;
  transition: transform 0.2s ease;
}

.gz-cta:hover {
  transform: translateY(-2px);
  box-shadow:
    0 14px 28px rgba(255, 92, 138, 0.4),
    inset 0 1px 0 rgba(255, 255, 255, 0.6);
}

.gz-cta:hover svg {
  transform: translateX(2px);
}

.gz-cta:active {
  transform: translateY(0) scale(0.985);
}

.gz-cta:focus-visible,
.gz__foot a:focus-visible {
  outline: 3px solid #ffe08a;
  outline-offset: 3px;
}

.game-card__hint {
  color: #8a7f96;
  font-size: 10px;
  font-weight: 600;
}

.game-card__record {
  margin: 12px 0 0;
  color: #8a7f96;
  font-size: 10.5px;
  line-height: 1.5;
  font-variant-numeric: tabular-nums;
}

/* 敬请期待 */
.gz__soon {
  margin-top: clamp(30px, 5vw, 44px);
}

.gz__soon-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.soon-card {
  display: flex;
  gap: 4px;
  align-items: center;
  justify-content: center;
  min-height: 112px;
  padding: 13px;
  color: var(--gz-muted);
  background: rgba(255, 255, 255, 0.035);
  border: 1px dashed rgba(255, 255, 255, 0.16);
  border-radius: 18px;
}

.soon-card__num {
  align-self: flex-start;
  margin-right: auto;
  color: var(--gz-faint);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.soon-card__mark {
  color: rgba(255, 255, 255, 0.28);
  font-size: 31px;
  font-weight: 900;
  line-height: 1;
}

.soon-card__name {
  margin-left: auto;
  color: var(--gz-faint);
  font-size: 10px;
  font-weight: 600;
}

.soon-card--more .soon-card__mark {
  color: var(--gz-gold);
  font-size: 23px;
  text-shadow: 0 0 18px rgba(255, 209, 102, 0.4);
}

.gz__foot {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  align-items: center;
  justify-content: space-between;
  padding-top: 22px;
  margin-top: 34px;
  color: var(--gz-faint);
  font-size: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.09);
}

.gz__foot a {
  color: #d9d5eb;
  font-weight: 600;
  text-decoration: none;
  transition: color 0.2s ease;
}

.gz__foot a:hover {
  color: var(--gz-ink);
}

@media (max-width: 720px) {
  .game-card {
    grid-template-columns: 1fr;
  }

  .game-card__art {
    padding: 14px;
    border-radius: 28px 28px 0 0;
  }

  .preview {
    height: clamp(220px, 56vw, 260px);
  }

  .gz__hero::after {
    display: none;
  }

  .game-card__body {
    padding: 20px;
  }

  .game-card__title {
    font-size: clamp(34px, 9vw, 42px);
  }
}

@media (max-width: 520px) {
  .gz {
    padding-right: 12px;
    padding-left: 12px;
  }

  .gz__title {
    font-size: clamp(44px, 13vw, 58px);
  }

  .gz__hero::after {
    right: -8px;
    bottom: -30px;
    font-size: 100px;
  }

  .gz__lead {
    font-size: 13px;
  }

  .game-card {
    border-radius: 24px;
  }

  .game-card__art {
    border-radius: 24px 24px 0 0;
  }

  .gz-cta {
    flex: 1 1 100%;
    justify-content: space-between;
  }

  .game-card__action {
    align-items: stretch;
  }

  .game-card__hint {
    text-align: center;
  }

  .gz__soon-grid {
    gap: 7px;
  }

  .soon-card {
    min-height: 96px;
    padding: 10px;
    border-radius: 14px;
  }

  .soon-card__num {
    font-size: 8px;
  }

  .soon-card__mark {
    font-size: 25px;
  }

  .soon-card__name {
    font-size: 8px;
  }

  .soon-card--more .soon-card__mark {
    font-size: 19px;
  }
}

@media (max-width: 360px) {
  .preview__floor-label {
    display: none;
  }

  .game-card__art-foot {
    font-size: 8px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .gz *,
  .gz *::before,
  .gz *::after {
    scroll-behavior: auto !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
</style>
