<template>
  <svg
    class="toilet-trophy"
    viewBox="0 0 260 260"
    role="img"
    aria-label="一座闪闪发光的女厕所马桶"
  >
    <defs>
      <linearGradient :id="`${uid}-tank`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffffff" />
        <stop offset="0.55" stop-color="#fff7fa" />
        <stop offset="1" stop-color="#ffd9e7" />
      </linearGradient>
      <linearGradient :id="`${uid}-bowl`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffffff" />
        <stop offset="0.58" stop-color="#fff4f8" />
        <stop offset="1" stop-color="#ffd2e1" />
      </linearGradient>
      <linearGradient :id="`${uid}-seat`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffffff" />
        <stop offset="1" stop-color="#ffe6ef" />
      </linearGradient>
      <radialGradient :id="`${uid}-opening`" cx="0.5" cy="0.35" r="0.75">
        <stop offset="0" stop-color="#bfc9dc" />
        <stop offset="0.68" stop-color="#dbe2ef" />
        <stop offset="1" stop-color="#f3f6fd" />
      </radialGradient>
      <linearGradient :id="`${uid}-gold`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fff2b8" />
        <stop offset="0.5" stop-color="#ffd166" />
        <stop offset="1" stop-color="#eaa52f" />
      </linearGradient>
    </defs>

    <ellipse cx="130" cy="229" rx="90" ry="14" fill="#5b1d45" opacity="0.24" />

    <!-- 水箱 -->
    <rect
      x="75"
      y="35"
      width="110"
      height="83"
      rx="19"
      :fill="`url(#${uid}-tank)`"
      stroke="#e7adc2"
      stroke-width="4"
    />
    <rect
      x="69"
      y="15"
      width="122"
      height="30"
      rx="15"
      :fill="`url(#${uid}-tank)`"
      stroke="#e7adc2"
      stroke-width="4"
    />
    <circle
      cx="130"
      cy="30"
      r="7"
      :fill="`url(#${uid}-gold)`"
      stroke="#c38a25"
      stroke-width="2.5"
    />
    <path
      d="M92 58c2-8 8-12 16-12"
      fill="none"
      stroke="#ffffff"
      stroke-width="5"
      stroke-linecap="round"
      opacity="0.85"
    />
    <path
      d="M130 75.5c-6-7-18-1.5-13 7.5 2.8 5.2 13 12 13 12s10.2-6.8 13-12c5-9-7-14.5-13-7.5Z"
      fill="#ff86a6"
      opacity="0.9"
    />

    <!-- 底座与马桶身 -->
    <ellipse
      cx="130"
      cy="216"
      rx="39"
      ry="9"
      fill="#ffeaf2"
      stroke="#e7adc2"
      stroke-width="4"
    />
    <path
      d="M49 126c0 24 22 33 34 43 8 7 13 25 28 35 8 5 30 5 38 0 15-10 20-28 28-35 12-10 34-19 34-43-6 19-41 28-81 28s-75-9-81-28Z"
      :fill="`url(#${uid}-bowl)`"
      stroke="#e7adc2"
      stroke-width="4"
      stroke-linejoin="round"
    />
    <path
      d="M74 156c5 22 16 31 30 39"
      fill="none"
      stroke="#ffffff"
      stroke-width="6"
      stroke-linecap="round"
      opacity="0.9"
    />

    <!-- 坐圈 -->
    <ellipse
      cx="130"
      cy="126"
      rx="91"
      ry="31"
      :fill="`url(#${uid}-seat)`"
      stroke="#e7adc2"
      stroke-width="4"
    />
    <ellipse
      cx="130"
      cy="122"
      rx="59"
      ry="16"
      :fill="`url(#${uid}-opening)`"
      stroke="#dfa5ba"
      stroke-width="3"
    />
    <path
      d="M70 123c11 9 35 14 60 14s49-5 60-14"
      fill="none"
      stroke="#ffffff"
      stroke-width="4"
      stroke-linecap="round"
      opacity="0.75"
    />

    <!-- 闪光 -->
    <g transform="translate(48 62) scale(0.85)" :fill="`url(#${uid}-gold)`">
      <path d="M0-15C2-5 5-2 15 0 5 2 2 5 0 15-2 5-5 2-15 0-5-2-2-5 0-15Z" />
    </g>
    <g transform="translate(224 96) scale(0.62)" fill="#ff8fad">
      <path d="M0-15C2-5 5-2 15 0 5 2 2 5 0 15-2 5-5 2-15 0-5-2-2-5 0-15Z" />
    </g>
    <g transform="translate(208 34) scale(0.5)" :fill="`url(#${uid}-gold)`">
      <path d="M0-15C2-5 5-2 15 0 5 2 2 5 0 15-2 5-5 2-15 0-5-2-2-5 0-15Z" />
    </g>
    <circle cx="57" cy="108" r="4" fill="#ff9eb9" opacity="0.8" />
    <circle cx="39" cy="88" r="2.5" fill="#ffd166" />
    <circle cx="223" cy="156" r="3.2" fill="#ff9eb9" opacity="0.7" />
  </svg>
</template>

<script setup>
import { useId } from 'vue'

const uid = useId()
</script>

<style scoped>
.toilet-trophy {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
  animation: trophy-float 3.6s ease-in-out infinite;
  filter: drop-shadow(0 18px 28px rgba(255, 111, 145, 0.25));
}

@keyframes trophy-float {
  0%,
  100% {
    transform: translateY(0) rotate(-1deg);
  }
  50% {
    transform: translateY(-7px) rotate(1deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .toilet-trophy {
    animation: none;
  }
}
</style>
