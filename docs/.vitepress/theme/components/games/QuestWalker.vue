<template>
  <span class="qw" :class="`qw--${mood}`">
    <svg viewBox="0 0 80 120" aria-hidden="true" focusable="false">
      <ellipse class="qw__shadow" cx="40" cy="112" rx="23" ry="5.5" />

      <g class="qw__figure">
        <g class="qw__leg qw__leg--l">
          <rect x="31" y="80" width="10" height="27" rx="5" fill="#26324e" />
          <rect x="29.5" y="103" width="14" height="9" rx="4.5" fill="#ff86a8" />
        </g>
        <g class="qw__leg qw__leg--r">
          <rect x="40" y="80" width="10" height="27" rx="5" fill="#26324e" />
          <rect x="38.5" y="103" width="14" height="9" rx="4.5" fill="#ff6f98" />
        </g>

        <path
          class="qw__body"
          d="M25 49c0-8 6-14 15-14s15 6 15 14l3 28c.5 6-4 11-10 11H32c-6 0-10.5-5-10-11l3-28Z"
          fill="#ffd166"
        />
        <path
          class="qw__pocket"
          d="M31 70c5 3 13 3 18 0"
          fill="none"
          stroke="#d99a2b"
          stroke-width="2"
          stroke-linecap="round"
        />
        <path
          class="qw__scarf"
          d="M29 40c4 5 18 5 22 0l-2 8c-5 3-13 3-18 0l-2-8Z"
          fill="#ff7fa8"
        />

        <g class="qw__arm qw__arm--l">
          <rect x="20" y="47" width="9" height="26" rx="4.5" fill="#ffc857" />
          <circle cx="24.5" cy="73" r="4.5" fill="#ffe1bf" />
        </g>
        <g class="qw__arm qw__arm--r">
          <rect x="51" y="47" width="9" height="26" rx="4.5" fill="#ffc857" />
          <circle cx="55.5" cy="73" r="4.5" fill="#ffe1bf" />
        </g>

        <circle class="qw__head" cx="40" cy="26" r="16.5" fill="#ffe1bf" />
        <path
          class="qw__hair"
          d="M23.5 27c.5-11.5 7-19.5 17-19.5s16.5 8 17 19.5c-4-5.7-9.5-8.8-17-8.8s-13 3.1-17 8.8Z"
          fill="#28314e"
        />
        <path
          class="qw__tuft"
          d="M52 10c4-2 7 0 7 3-2-1-4-1-6 0"
          fill="none"
          stroke="#28314e"
          stroke-width="2.4"
          stroke-linecap="round"
        />

        <g v-if="mood === 'bump'" class="qw__face">
          <path
            d="m30 29 5 5m0-5-5 5M45 29l5 5m0-5-5 5"
            fill="none"
            stroke="#26324e"
            stroke-width="2.4"
            stroke-linecap="round"
          />
          <ellipse cx="40" cy="38" rx="3.2" ry="4.2" fill="#26324e" />
          <circle cx="27.5" cy="35.5" r="3.2" fill="#ffb4c7" opacity="0.8" />
          <circle cx="52.5" cy="35.5" r="3.2" fill="#ffb4c7" opacity="0.8" />
        </g>
        <g v-else class="qw__face">
          <circle cx="33.5" cy="29" r="2.1" fill="#26324e" />
          <circle cx="46.5" cy="29" r="2.1" fill="#26324e" />
          <path
            d="M36.5 36.5c2.2 1.8 4.8 1.8 7 0"
            fill="none"
            stroke="#26324e"
            stroke-width="2"
            stroke-linecap="round"
          />
          <circle cx="28.5" cy="35" r="3" fill="#ffb4c7" opacity="0.75" />
          <circle cx="51.5" cy="35" r="3" fill="#ffb4c7" opacity="0.75" />
        </g>

        <path
          class="qw__sweat"
          d="M60 14c2.6 3.6 4.3 5.6 4.3 7.7a4.3 4.3 0 0 1-8.6 0c0-2.1 1.7-4.1 4.3-7.7Z"
          fill="#83e7f4"
          opacity="0.9"
        />
      </g>
    </svg>
  </span>
</template>

<script setup>
defineProps({
  mood: {
    type: String,
    default: 'idle',
    validator: (value) =>
      ['idle', 'walking', 'running', 'bump', 'returning', 'entering'].includes(value),
  },
})
</script>

<style scoped>
.qw {
  display: block;
  width: 100%;
  line-height: 0;
  pointer-events: none;
  user-select: none;
}

.qw svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}

.qw__shadow {
  fill: rgba(2, 4, 13, 0.38);
}

.qw__figure {
  transform-box: fill-box;
  transform-origin: 50% 100%;
}

.qw__leg,
.qw__arm {
  transform-box: fill-box;
  transform-origin: top center;
}

.qw--walking .qw__leg--l {
  animation: qw-step-l 0.34s ease-in-out infinite alternate;
}

.qw--walking .qw__leg--r {
  animation: qw-step-r 0.34s ease-in-out infinite alternate;
}

.qw--walking .qw__arm--l {
  animation: qw-step-r 0.34s ease-in-out infinite alternate;
}

.qw--walking .qw__arm--r {
  animation: qw-step-l 0.34s ease-in-out infinite alternate;
}

.qw--walking .qw__figure {
  animation: qw-bob 0.34s ease-in-out infinite alternate;
}

.qw--walking .qw__sweat {
  animation: qw-sweat 0.9s ease-in-out infinite;
}

.qw--running .qw__leg--l {
  animation: qw-sprint-l 0.2s ease-in-out infinite alternate;
}

.qw--running .qw__leg--r {
  animation: qw-sprint-r 0.2s ease-in-out infinite alternate;
}

.qw--running .qw__arm--l {
  animation: qw-sprint-r 0.2s ease-in-out infinite alternate;
}

.qw--running .qw__arm--r {
  animation: qw-sprint-l 0.2s ease-in-out infinite alternate;
}

.qw--running .qw__figure {
  animation: qw-sprint-bob 0.2s ease-in-out infinite alternate;
}

.qw--running .qw__sweat,
.qw--bump .qw__sweat {
  animation: qw-sweat 0.5s ease-in-out infinite;
}

.qw--idle .qw__figure {
  animation: qw-breathe 2.6s ease-in-out infinite;
}

.qw--idle .qw__sweat,
.qw--entering .qw__sweat {
  animation: qw-sweat 1.8s ease-in-out infinite;
}

.qw--bump .qw__figure {
  animation: qw-bump 0.45s cubic-bezier(0.2, 0.7, 0.3, 1) both;
}

@keyframes qw-step-l {
  from {
    transform: rotate(-20deg);
  }
  to {
    transform: rotate(20deg);
  }
}

@keyframes qw-step-r {
  from {
    transform: rotate(20deg);
  }
  to {
    transform: rotate(-20deg);
  }
}

@keyframes qw-bob {
  from {
    translate: 0 0;
  }
  to {
    translate: 0 -3px;
  }
}

@keyframes qw-sprint-l {
  from {
    transform: rotate(-36deg);
  }
  to {
    transform: rotate(34deg);
  }
}

@keyframes qw-sprint-r {
  from {
    transform: rotate(34deg);
  }
  to {
    transform: rotate(-36deg);
  }
}

@keyframes qw-sprint-bob {
  from {
    translate: 0 1px;
  }
  to {
    translate: 0 -5px;
  }
}

@keyframes qw-breathe {
  0%,
  100% {
    translate: 0 0;
  }
  50% {
    translate: 0 -1.5px;
  }
}

@keyframes qw-bump {
  0% {
    transform: translateX(0) rotate(0deg);
  }
  28% {
    transform: translateX(4px) rotate(7deg);
  }
  50% {
    transform: translateX(-7px) rotate(-8deg);
  }
  72% {
    transform: translateX(3px) rotate(5deg);
  }
  100% {
    transform: translateX(0) rotate(0deg);
  }
}

@keyframes qw-sweat {
  0%,
  100% {
    translate: 0 0;
    opacity: 0.9;
  }
  50% {
    translate: 0 2px;
    opacity: 0.6;
  }
}

@media (prefers-reduced-motion: reduce) {
  .qw * {
    animation: none !important;
  }
}
</style>
