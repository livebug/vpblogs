<template>
  <span
    class="qfig"
    :class="[`qfig--${figure.kind}`, subject ? `qfig--${subject}` : '']"
    aria-hidden="true"
  >
    <template v-if="figure.kind === 'word'">
      <span
        class="qfig__word"
        :class="{ 'is-long': figure.text.length > 6, 'is-xlong': figure.text.length > 7 }"
      >
        {{ figure.text }}
      </span>
    </template>

    <template v-else-if="figure.kind === 'sexSymbol'">
      <RestroomIcon
        :name="figure.name === 'female' ? 'venus' : 'mars'"
        class="qfig__symbol"
      />
    </template>

    <QuizSocialFigure
      v-else-if="['colorPanel', 'shape', 'abstract', 'icon'].includes(figure.kind)"
      :figure="figure"
      class="qfig__svg"
    />

    <QuizAnimalFigure v-else-if="figure.kind === 'animal'" :figure="figure" />

    <QuizFormulaFigure v-else-if="figure.kind === 'formula'" :figure="figure" />

    <span
      v-else-if="figure.kind === 'word'"
      class="qfig__word"
      :class="{
        'is-long': Array.from(figure.text).length > 6,
        'is-xlong': Array.from(figure.text).length > 7,
      }"
    >{{ figure.text }}</span>

    <QuizBiology
      v-else-if="figure.kind === 'chromosome'"
      :figure="figure"
      class="qfig__svg"
    />
  </span>
</template>

<script setup>
import QuizAnimalFigure from './QuizAnimalFigure.vue'
import QuizBiology from './QuizBiology.vue'
import QuizFormulaFigure from './QuizFormulaFigure.vue'
import QuizSocialFigure from './QuizSocialFigure.vue'
import RestroomIcon from './RestroomIcon.vue'

defineProps({
  figure: {
    type: Object,
    required: true,
  },
  subject: {
    type: String,
    default: '',
  },
})
</script>

<style scoped>
.qfig {
  --qfig-accent: #e2b47b;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 74px;
  padding: 6px 6px 7px;
  overflow: hidden;
  color: #26304a;
  text-align: center;
  background:
    radial-gradient(circle at 90% 0%, rgba(255, 255, 255, 0.72), transparent 42%),
    linear-gradient(135deg, #fffaf0, #f0e0c8);
  border: 1.5px solid rgba(255, 255, 255, 0.76);
  border-top: 3px solid var(--qfig-accent);
  border-radius: 14px;
  box-shadow:
    0 5px 0 rgba(8, 11, 28, 0.2),
    0 12px 18px rgba(4, 6, 20, 0.24);
}

.qfig--biology {
  --qfig-accent: #44b97e;
}

.qfig--physics {
  --qfig-accent: #6b9df0;
}

.qfig--social {
  --qfig-accent: #e0a23f;
}

.qfig--language {
  --qfig-accent: #a98bf0;
}

.qfig__svg {
  display: block;
  width: 100%;
  height: 68px;
  overflow: visible;
}

.qfig__word {
  display: block;
  max-width: 100%;
  overflow: hidden;
  color: #26304a;
  font-family: inherit;
  font-size: 22px;
  font-weight: 900;
  line-height: 1.1;
  letter-spacing: 0.02em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.qfig__word.is-long {
  font-size: clamp(16px, 2.8vw, 19px);
  letter-spacing: 0.01em;
}

.qfig__word.is-xlong {
  font-size: clamp(14px, 2.5vw, 17px);
  letter-spacing: 0;
}

.qfig__symbol {
  width: 46px;
  height: 46px;
  color: #a13c67;
}

@media (max-width: 380px) {
  .qfig {
    min-height: 70px;
    padding: 5px 5px 6px;
    border-radius: 12px;
  }

  .qfig__svg {
    height: 60px;
  }

  .qfig__word {
    font-size: 19px;
  }

  .qfig__word.is-long {
    font-size: 15px;
  }

  .qfig__word.is-xlong {
    font-size: 14px;
  }

  .qfig__symbol {
    width: 44px;
    height: 44px;
  }
}
</style>
