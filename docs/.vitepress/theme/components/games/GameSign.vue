<template>
  <span
    class="sign"
    :class="[
      `sign--${sign.style}`,
      `sign--${sign.tone}`,
      { 'sign--icon-only': !sign.label, 'sign--with-arrow': arrow },
    ]"
    aria-hidden="true"
  >
    <span v-if="sign.style === 'brass'" class="sign__screw sign__screw--tl"></span>
    <span v-if="sign.style === 'brass'" class="sign__screw sign__screw--tr"></span>
    <span v-if="sign.style === 'brass'" class="sign__screw sign__screw--bl"></span>
    <span v-if="sign.style === 'brass'" class="sign__screw sign__screw--br"></span>

    <span v-if="sign.icon" class="sign__icon">
      <RestroomIcon :name="sign.icon" />
    </span>

    <span v-if="sign.label || sign.caption" class="sign__copy">
      <span class="sign__label-row">
        <strong class="sign__label">{{ sign.label }}</strong>
        <svg
          v-if="arrow"
          class="sign__arrow"
          :class="`sign__arrow--${arrow}`"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            d="M4 12h15m-6-6 6 6-6 6"
            fill="none"
            stroke="currentColor"
            stroke-width="2.4"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </span>
      <small v-if="sign.caption" class="sign__caption">{{ sign.caption }}</small>
    </span>
  </span>
</template>

<script setup>
import RestroomIcon from './RestroomIcon.vue'

defineProps({
  sign: {
    type: Object,
    required: true,
  },
  arrow: {
    type: String,
    default: null,
    validator: (value) => !value || ['left', 'right'].includes(value),
  },
})
</script>

<style scoped>
.sign {
  --sign-bg: #ffffff;
  --sign-bg-2: #f2f2f2;
  --sign-ink: #1c2233;
  --sign-sub: #55607a;
  --sign-line: #cfd5df;
  --sign-icon-bg: rgba(255, 255, 255, 0.6);
  position: relative;
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  min-height: 68px;
  padding: 9px 10px;
  overflow: hidden;
  color: var(--sign-ink);
  text-align: left;
  background: linear-gradient(135deg, var(--sign-bg), var(--sign-bg-2));
  border: 1.5px solid var(--sign-line);
  border-radius: 14px;
  container-type: inline-size;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.45),
    0 5px 0 rgba(8, 11, 28, 0.2),
    0 12px 18px rgba(4, 6, 20, 0.24);
}

.sign__icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 38px;
  height: 38px;
  color: var(--sign-ink);
  background: var(--sign-icon-bg);
  border-radius: 12px;
}

.sign__icon :deep(.restroom-icon) {
  width: 28px;
  height: 28px;
}

.sign__copy {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  align-items: flex-start;
  min-width: 0;
  line-height: 1.1;
}

.sign__label-row {
  display: flex;
  gap: 4px;
  align-items: center;
  max-width: 100%;
  min-width: 0;
}

.sign__label {
  min-width: 0;
  overflow: hidden;
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 0.01em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sign__arrow {
  flex: none;
  width: 18px;
  height: 18px;
  color: var(--sign-sub);
}

.sign__arrow--left {
  transform: scaleX(-1);
}

.sign--icon-only {
  justify-content: center;
}

.sign--flip.sign--icon-only .sign__icon {
  width: 50px;
  height: 50px;
  background: transparent;
}

.sign--flip.sign--icon-only .sign__icon :deep(.restroom-icon) {
  width: 44px;
  height: 44px;
}

.sign__caption {
  overflow: hidden;
  color: var(--sign-sub);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.13em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 经典牌 */
.sign--classic {
  border-radius: 14px;
}

.sign--classic::after {
  position: absolute;
  top: -22px;
  right: -20px;
  width: 64px;
  height: 64px;
  content: '';
  background: rgba(255, 255, 255, 0.22);
  border-radius: 50%;
}

/* 符号牌：把 ♀ / ♂ 放大 */
.sign--symbol {
  justify-content: center;
  min-height: 74px;
  padding: 8px 9px;
  border-radius: 50% 50% 16px 16px / 28% 28% 16px 16px;
}

.sign--symbol .sign__icon {
  width: 48px;
  height: 48px;
  background: transparent;
}

.sign--symbol .sign__icon :deep(.restroom-icon) {
  width: 44px;
  height: 44px;
}

.sign--symbol .sign__label {
  font-size: 13px;
  letter-spacing: 0.12em;
}

.sign--symbol .sign__caption {
  display: none;
}

/* 日常文字门牌：文字居中 */
.sign--text {
  justify-content: center;
  min-height: 74px;
  padding: 10px 8px;
  text-align: center;
}

.sign--text .sign__copy {
  align-items: center;
}

.sign--text .sign__label {
  font-size: 20px;
  font-weight: 900;
  letter-spacing: 0.03em;
}

.sign--text-small {
  justify-content: center;
  min-height: 74px;
  padding: 10px 6px;
  text-align: center;
}

.sign--text-small .sign__copy {
  align-items: center;
}

.sign--text-small .sign__label {
  font-size: 18px;
  font-weight: 900;
  letter-spacing: 0;
}

/* 门上的字牌：比列表里更大，小人也更容易看清。 */
.door__sign .sign {
  min-height: 84px;
  padding: 11px 6px;
}

.door__sign .sign__copy {
  align-items: center;
}

.door__sign .sign__label {
  font-size: clamp(15px, 26cqw, 26px);
  font-weight: 900;
  letter-spacing: -0.01em;
}

.door__sign .sign--text-small .sign__label {
  font-size: clamp(12px, 18cqw, 19px);
  letter-spacing: -0.02em;
}

/* 日式暖帘：布料质感 + 中缝 */
.sign--noren {
  justify-content: center;
  min-height: 72px;
  padding: 10px 8px;
  border-style: dashed;
  border-width: 2px;
  border-radius: 10px 10px 18px 18px;
  background-image:
    repeating-linear-gradient(90deg, transparent 0 17px, rgba(255, 255, 255, 0.07) 17px 18px),
    linear-gradient(180deg, var(--sign-bg), var(--sign-bg-2));
  box-shadow:
    inset 0 0 0 3px rgba(255, 255, 255, 0.06),
    0 7px 0 rgba(8, 11, 28, 0.25),
    0 14px 18px rgba(4, 6, 20, 0.26);
}

.sign--noren .sign__icon {
  width: 33px;
  height: 33px;
  color: var(--sign-ink);
  background: rgba(255, 255, 255, 0.13);
  border-radius: 50%;
}

.sign--noren .sign__icon :deep(.restroom-icon) {
  width: 24px;
  height: 24px;
}

.sign--noren .sign__label {
  font-family: 'Noto Serif SC', 'Songti SC', 'SimSun', serif;
  font-size: 19px;
  font-weight: 700;
}

/* 镜像牌：把字和图标左右翻过来 */
.sign--mirror {
  background:
    linear-gradient(112deg, transparent 32%, rgba(255, 255, 255, 0.34) 45%, transparent 58%),
    linear-gradient(135deg, var(--sign-bg), var(--sign-bg-2));
  border-radius: 10px;
}

.sign--mirror .sign__icon,
.sign--mirror .sign__copy {
  transform: scaleX(-1);
}

/* 倒挂牌：整块内容旋转 180° */
.sign--flip .sign__icon,
.sign--flip .sign__copy {
  transform: rotate(180deg);
}

/* 胶带补丁：残缺字 + 封箱胶带 */
.sign--taped {
  justify-content: center;
  border-style: dashed;
  border-radius: 7px;
  background-image:
    repeating-linear-gradient(0deg, transparent 0 10px, rgba(255, 255, 255, 0.09) 10px 11px),
    linear-gradient(135deg, var(--sign-bg), var(--sign-bg-2));
}

.sign--taped::before,
.sign--taped::after {
  position: absolute;
  z-index: 2;
  width: 42px;
  height: 13px;
  pointer-events: none;
  content: '';
  background: rgba(255, 225, 145, 0.68);
  border: 1px solid rgba(255, 244, 197, 0.55);
  box-shadow: 0 2px 4px rgba(57, 33, 8, 0.22);
}

.sign--taped::before {
  top: 5px;
  left: -14px;
  transform: rotate(-26deg);
}

.sign--taped::after {
  right: -14px;
  bottom: 5px;
  transform: rotate(-26deg);
}

.sign--taped .sign__copy {
  align-items: center;
  text-align: center;
}

.sign--taped .sign__label {
  font-family: ui-monospace, 'SFMono-Regular', Consolas, 'Courier New', monospace;
  font-size: 16px;
  letter-spacing: 0.02em;
}

/* 数字门牌：单双号 */
.sign--number {
  justify-content: center;
  border-radius: 9px;
}

.sign--number .sign__copy {
  align-items: center;
  text-align: center;
}

.sign--number .sign__label {
  font-family: ui-monospace, 'SFMono-Regular', Consolas, 'Courier New', monospace;
  font-size: 22px;
  font-weight: 900;
  letter-spacing: 0.08em;
}

/* 大字 WC：小字才是答案 */
.sign--wc {
  justify-content: center;
}

.sign--wc .sign__copy {
  gap: 1px;
  align-items: center;
  text-align: center;
}

.sign--wc .sign__label {
  font-size: 17px;
  letter-spacing: 0.14em;
}

.sign--wc .sign__caption {
  color: var(--sign-ink);
  font-size: 11px;
  font-weight: 900;
  letter-spacing: 0.12em;
  opacity: 0.9;
}

/* 老宅印章：乾坤 */
.sign--seal {
  justify-content: center;
  border-radius: 8px;
  background:
    radial-gradient(circle at 28% 18%, rgba(255, 228, 178, 0.17), transparent 43%),
    linear-gradient(135deg, var(--sign-bg), var(--sign-bg-2));
}

.sign--seal::before {
  position: absolute;
  inset: 5px;
  z-index: 0;
  pointer-events: none;
  content: '';
  border: 1px solid rgba(255, 231, 184, 0.35);
  border-radius: 4px;
}

.sign--seal .sign__copy {
  position: relative;
  z-index: 1;
  align-items: center;
  text-align: center;
}

.sign--seal .sign__label {
  font-family: 'Noto Serif SC', 'Songti SC', 'SimSun', serif;
  font-size: 26px;
  font-weight: 900;
  letter-spacing: 0.06em;
}

/* 黑客字符牌 */
.sign--digital {
  justify-content: center;
  border-radius: 6px;
  background:
    repeating-linear-gradient(0deg, rgba(157, 255, 209, 0.05) 0 1px, transparent 1px 4px),
    linear-gradient(150deg, var(--sign-bg), var(--sign-bg-2));
}

.sign--digital .sign__copy {
  align-items: center;
  text-align: center;
}

.sign--digital .sign__label {
  color: var(--sign-ink);
  font-family: ui-monospace, 'SFMono-Regular', Consolas, 'Courier New', monospace;
  font-size: 18px;
  letter-spacing: 0.08em;
  text-shadow: 0 0 8px rgba(98, 255, 178, 0.55);
}

/* 纯剪影 */
.sign--silhouette {
  justify-content: center;
  min-height: 74px;
  padding: 8px;
}

.sign--silhouette .sign__icon {
  width: 54px;
  height: 54px;
  background: transparent;
}

.sign--silhouette .sign__icon :deep(.restroom-icon) {
  width: 48px;
  height: 48px;
}

/* 复古铜牌 */
.sign--brass {
  justify-content: center;
  min-height: 74px;
  padding: 12px 14px;
  color: var(--sign-ink);
  border-color: var(--sign-line);
  border-radius: 7px;
  box-shadow:
    inset 0 0 0 2px rgba(40, 23, 4, 0.36),
    inset 0 0 0 4px rgba(255, 236, 190, 0.2),
    0 6px 0 rgba(8, 11, 28, 0.28),
    0 14px 18px rgba(4, 6, 20, 0.28);
}

.sign--brass::before {
  position: absolute;
  inset: 0;
  pointer-events: none;
  content: '';
  background: linear-gradient(
    112deg,
    transparent 0 30%,
    rgba(255, 248, 219, 0.27) 42%,
    transparent 53% 100%
  );
}

.sign--brass .sign__copy {
  align-items: center;
  text-align: center;
}

.sign--brass .sign__label {
  font-family: Georgia, 'Times New Roman', 'Noto Serif', serif;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.14em;
}

.sign__screw {
  position: absolute;
  z-index: 1;
  width: 4px;
  height: 4px;
  background: #f8dda4;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px rgba(79, 48, 12, 0.55);
}

.sign__screw--tl {
  top: 6px;
  left: 7px;
}

.sign__screw--tr {
  top: 6px;
  right: 7px;
}

.sign__screw--bl {
  bottom: 6px;
  left: 7px;
}

.sign__screw--br {
  right: 7px;
  bottom: 6px;
}

/* 终局霓虹 */
.sign--neon {
  justify-content: center;
  min-height: 74px;
  padding: 9px;
  color: #ffe6f8;
  border-color: #ff6dc4;
  border-radius: 10px;
  background:
    radial-gradient(circle at 20% 0%, rgba(255, 84, 188, 0.26), transparent 42%),
    linear-gradient(150deg, #24113f, #0d071e);
  box-shadow:
    inset 0 0 16px rgba(255, 86, 192, 0.26),
    0 0 16px rgba(255, 86, 192, 0.35),
    0 9px 0 rgba(8, 11, 28, 0.35),
    0 16px 20px rgba(4, 6, 20, 0.36);
}

.sign--neon::before {
  position: absolute;
  inset: 5px;
  pointer-events: none;
  content: '';
  border: 1px solid rgba(255, 168, 226, 0.4);
  border-radius: 6px;
}

.sign--neon .sign__icon {
  width: 40px;
  height: 40px;
  color: #ff8fd4;
  background: transparent;
  filter: drop-shadow(0 0 6px rgba(255, 109, 196, 0.8));
}

.sign--neon .sign__icon :deep(.restroom-icon) {
  width: 32px;
  height: 32px;
}

.sign--neon .sign__copy {
  flex: 0 1 auto;
}

.sign--neon .sign__label {
  color: #ffe9fa;
  font-size: 16px;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-shadow:
    0 0 7px rgba(255, 110, 205, 0.95),
    0 0 18px rgba(255, 110, 205, 0.65);
}

.sign--neon.sign--with-arrow {
  padding-right: 8px;
  padding-left: 8px;
}

.sign--neon.sign--with-arrow .sign__label {
  letter-spacing: 0.1em;
}

/* 颜色主题 */
.sign--blue {
  --sign-bg: #dbefff;
  --sign-bg-2: #b6d9ff;
  --sign-ink: #173f6b;
  --sign-sub: #2d5f96;
  --sign-line: #6fa7e2;
}

.sign--rose {
  --sign-bg: #ffe6ee;
  --sign-bg-2: #ffc0d3;
  --sign-ink: #7d2140;
  --sign-sub: #a63a5c;
  --sign-line: #ed98b2;
}

.sign--lavender {
  --sign-bg: #f2eaff;
  --sign-bg-2: #d8c8ff;
  --sign-ink: #4b2f80;
  --sign-sub: #6d4aa7;
  --sign-line: #b29ae2;
}

.sign--amber {
  --sign-bg: #fff0c9;
  --sign-bg-2: #ffd889;
  --sign-ink: #6b4509;
  --sign-sub: #8d5b0f;
  --sign-line: #e5b34e;
}

.sign--navy {
  --sign-bg: #283b68;
  --sign-bg-2: #18233f;
  --sign-ink: #f7f3ff;
  --sign-sub: #c3d0f1;
  --sign-line: #6179ab;
  --sign-icon-bg: rgba(255, 255, 255, 0.11);
}

.sign--cream {
  --sign-bg: #fcf4e4;
  --sign-bg-2: #eedec0;
  --sign-ink: #1d2944;
  --sign-sub: #695740;
  --sign-line: #d5c09e;
  --sign-icon-bg: transparent;
}

.sign--indigo {
  --sign-bg: #253573;
  --sign-bg-2: #121c46;
  --sign-ink: #fff7e6;
  --sign-sub: #bcc8ed;
  --sign-line: #5668ad;
  --sign-icon-bg: rgba(255, 255, 255, 0.14);
}

.sign--brass {
  --sign-bg: #7f5a29;
  --sign-bg-2: #3e2c14;
  --sign-ink: #ffefc5;
  --sign-sub: #e6c488;
  --sign-line: #bc9252;
  --sign-icon-bg: transparent;
}

.sign--neon {
  --sign-bg: #170d2f;
  --sign-bg-2: #0e0820;
  --sign-ink: #ffe6f8;
  --sign-sub: #ffa6df;
  --sign-line: #ff65be;
  --sign-icon-bg: transparent;
}

.sign--silver {
  --sign-bg: #f5f7fb;
  --sign-bg-2: #b9c3d3;
  --sign-ink: #1f2a3d;
  --sign-sub: #51607a;
  --sign-line: #97a5bb;
  --sign-icon-bg: rgba(255, 255, 255, 0.55);
}

.sign--kraft {
  --sign-bg: #f5e4c2;
  --sign-bg-2: #d8bc8d;
  --sign-ink: #3b2b19;
  --sign-sub: #6e5436;
  --sign-line: #b79463;
  --sign-icon-bg: transparent;
}

.sign--seal {
  --sign-bg: #a52b2b;
  --sign-bg-2: #5f1515;
  --sign-ink: #ffe7b8;
  --sign-sub: #f4c789;
  --sign-line: #d39b59;
  --sign-icon-bg: transparent;
}

.sign--digital {
  --sign-bg: #061b12;
  --sign-bg-2: #03100a;
  --sign-ink: #9dffd1;
  --sign-sub: #5be4a3;
  --sign-line: #2d9e69;
  --sign-icon-bg: transparent;
}

@media (max-width: 380px) {
  .sign {
    min-height: 62px;
    padding: 7px 6px;
    gap: 6px;
    border-radius: 12px;
  }

  .sign__icon {
    width: 30px;
    height: 30px;
    border-radius: 9px;
  }

  .sign__icon :deep(.restroom-icon) {
    width: 23px;
    height: 23px;
  }

  .sign__label {
    font-size: 13px;
  }

  .sign__caption {
    font-size: 8.5px;
    letter-spacing: 0.1em;
  }

  .sign--noren .sign__label {
    font-size: 17px;
  }

  .sign--brass .sign__label {
    font-size: 13px;
    letter-spacing: 0.1em;
  }

  .sign__arrow {
    width: 15px;
    height: 15px;
  }

  .sign--seal .sign__label {
    font-size: 22px;
  }

  .sign--number .sign__label {
    font-size: 19px;
  }

  .sign--digital .sign__label {
    font-size: 16px;
  }

  .sign--taped .sign__label {
    font-size: 14px;
  }

  .sign--wc .sign__label {
    font-size: 15px;
  }

  .sign--wc .sign__caption {
    font-size: 9.5px;
    letter-spacing: 0.08em;
  }

  .sign--neon.sign--with-arrow .sign__label {
    font-size: 14px;
    letter-spacing: 0.06em;
  }

  .sign--neon.sign--with-arrow .sign__arrow {
    width: 13px;
    height: 13px;
  }

  .sign--brass,
  .sign--neon,
  .sign--silhouette,
  .sign--symbol {
    min-height: 66px;
  }

  .sign--text .sign__label {
    font-size: 17px;
  }

  .sign--text-small .sign__label {
    font-size: 14px;
  }

  .door__sign .sign {
    min-height: 76px;
    padding: 9px 4px;
    border-radius: 12px;
  }

  .door__sign .sign__label {
    font-size: clamp(13px, 24cqw, 22px);
  }

  .door__sign .sign--text-small .sign__label {
    font-size: clamp(11px, 17cqw, 17px);
  }
}
</style>
