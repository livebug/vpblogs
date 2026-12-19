<template>
  <svg
    class="bio-fig"
    viewBox="0 0 160 92"
    preserveAspectRatio="xMidYMid meet"
    aria-hidden="true"
    focusable="false"
  >
    <template v-if="figure.kind === 'chromosome'">
      <g
        v-for="(letter, index) in chromosomeLetters"
        :key="`${letter}-${index}`"
        :transform="`translate(${index === 0 ? 49 : 111}, 39)`"
      >
        <template v-if="letter === '0' || letter === 'O'">
          <ellipse
            cx="0"
            cy="0"
            rx="11"
            ry="19"
            fill="none"
            stroke="#b8ae9e"
            stroke-width="3"
            stroke-dasharray="5 5"
          />
        </template>
        <template v-else>
          <path
            d="M-11 -18C-5 -7 5 7 11 18"
            fill="none"
            :stroke="chromosomeColor(letter)"
            stroke-width="6.5"
            stroke-linecap="round"
          />
          <path
            d="M11 -18C5 -7 -5 7 -11 18"
            fill="none"
            :stroke="chromosomeColor(letter)"
            stroke-width="6.5"
            stroke-linecap="round"
          />
          <circle cx="0" cy="0" r="3.4" fill="#fff8ec" opacity="0.95" />
        </template>
        <text x="0" y="42" text-anchor="middle" class="bio-label">{{ letter }}</text>
      </g>
    </template>

    <template v-else-if="figure.kind === 'gamete'">
      <template v-if="figure.type === 'egg'">
        <circle cx="80" cy="44" r="34" fill="none" stroke="#f2c3d1" stroke-width="2.5" stroke-dasharray="2 7" />
        <circle cx="80" cy="44" r="28" fill="#ffe6ee" stroke="#e28ba6" stroke-width="3.5" />
        <circle cx="80" cy="44" r="14.5" fill="#ffc9d9" />
        <circle cx="74" cy="37" r="6" fill="#fff8fb" opacity="0.7" />
        <circle cx="95" cy="27" r="3.5" fill="#f6c2d1" />
        <circle cx="109" cy="44" r="3" fill="#f1b5c6" />
        <circle cx="81" cy="67" r="2.8" fill="#f1b5c6" />
      </template>
      <template v-else>
        <ellipse cx="53" cy="44" rx="20" ry="14" fill="#e8f2ff" stroke="#5f92c9" stroke-width="3.5" />
        <ellipse cx="57" cy="40" rx="8" ry="4" fill="#ffffff" opacity="0.68" />
        <path
          d="M72 44c10 0 12-9 22 0s13-9 23 0 14-8 24 0 11-5 17 1"
          fill="none"
          stroke="#5f92c9"
          stroke-width="4.5"
          stroke-linecap="round"
        />
        <path
          d="M95 53c5 7 10 7 16 2"
          fill="none"
          stroke="#9fc3ea"
          stroke-width="2.5"
          stroke-linecap="round"
        />
      </template>
    </template>

    <template v-else-if="figure.kind === 'flower'">
      <path d="M80 57V90" fill="none" stroke="#5e9a59" stroke-width="5" stroke-linecap="round" />
      <path d="M80 75c-13-6-23-2-28 7 14 1 23 0 28-4Z" fill="#80b86f" />
      <path d="M80 66c12-6 22-2 27 7-13 1-22 0-27-4Z" fill="#73ad63" />
      <circle
        v-for="petal in petals"
        :key="`${petal.x}-${petal.y}`"
        :cx="petal.x"
        :cy="petal.y"
        r="17"
        fill="#ffe2eb"
        stroke="#e5a8ba"
        stroke-width="2"
      />

      <template v-if="figure.part === 'pistil'">
        <path d="M74 37c0-9 12-9 12 0l3 20c0 6-18 6-18 0l3-20Z" fill="#ffb347" stroke="#cf841b" stroke-width="2.5" />
        <ellipse cx="80" cy="32" rx="8" ry="5" fill="#ffc766" stroke="#cf841b" stroke-width="2" />
        <circle cx="80" cy="49" r="4" fill="#ffe4a7" />
      </template>
      <template v-else>
        <g fill="none" stroke="#c98a2e" stroke-width="2.6" stroke-linecap="round">
          <path d="M80 52 72 35M80 52l8-17M80 52l-15-9M80 52l15-9M80 52v-20" />
        </g>
        <g fill="#ffd166" stroke="#b87817" stroke-width="1.5">
          <circle cx="72" cy="34" r="4" />
          <circle cx="88" cy="34" r="4" />
          <circle cx="65" cy="42" r="4" />
          <circle cx="95" cy="42" r="4" />
          <circle cx="80" cy="31" r="4" />
        </g>
        <circle cx="80" cy="51" r="6" fill="#ffe1a1" stroke="#c98a2e" stroke-width="2" />
      </template>
    </template>

    <template v-else-if="figure.kind === 'bee'">
      <g :transform="figure.caste === 'drone' ? 'translate(80 40) scale(1.06) translate(-80 -40)' : 'translate(80 40) scale(0.94) translate(-80 -40)'">
        <ellipse cx="79" cy="28" rx="22" ry="11" fill="#fff2c6" stroke="#d8a84b" stroke-width="2.2" opacity="0.9" transform="rotate(-24 79 28)" />
        <ellipse cx="97" cy="28" rx="22" ry="11" fill="#fff2c6" stroke="#d8a84b" stroke-width="2.2" opacity="0.9" transform="rotate(18 97 28)" />
        <ellipse cx="80" cy="48" rx="27" ry="16" fill="#ffd166" stroke="#9b6a1d" stroke-width="3" />
        <path d="M72 34c4 9 4 19 0 28M82 33c4 10 4 20 0 30M92 35c3 8 3 17 0 25" fill="none" stroke="#3a352c" stroke-width="4.5" stroke-linecap="round" />
        <circle cx="52" cy="47" r="11" fill="#3a352c" />
        <circle cx="49" cy="44" r="3" fill="#fff7e6" />
        <path d="M49 36c-3-7-8-10-13-10M53 35c1-7 5-11 10-12" fill="none" stroke="#3a352c" stroke-width="2.5" stroke-linecap="round" />
        <path d="M92 62l-6 9M84 64l-2 8M77 65l2 8" fill="none" stroke="#3a352c" stroke-width="2.5" stroke-linecap="round" />
      </g>
      <text x="80" y="89" text-anchor="middle" class="bio-label">
        {{ figure.caste === 'worker' ? '工蜂' : '雄蜂' }}
      </text>
    </template>
  </svg>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  figure: {
    type: Object,
    required: true,
  },
})

const chromosomeLetters = computed(() => props.figure.pair.split(''))

const petals = [
  { x: 80, y: 14 },
  { x: 99, y: 25 },
  { x: 99, y: 47 },
  { x: 80, y: 58 },
  { x: 61, y: 47 },
  { x: 61, y: 25 },
]

function chromosomeColor(letter) {
  return {
    X: '#ff7f9f',
    Y: '#5d9ee8',
    Z: '#a98bea',
    W: '#4fcdb9',
  }[letter] || '#9aa4b8'
}
</script>

<style scoped>
.bio-fig {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.bio-label {
  fill: #25304a;
  font-family: inherit;
  font-size: 17px;
  font-weight: 900;
}
</style>
