import { option, question } from './shared.js'

// 物理类：网上流传的“用物理公式区分男女厕所”的门牌。
// 原图做了一张 E=mc² 与 F=Gm₁m₂/r² 的厕所门牌；另外三题沿用同一字母玩法。
const formula = (text, aria) => option({ kind: 'formula', formula: text }, aria)

export const PHYSICS_QUESTIONS = [
  question(
    'ph-formula-gravity',
    'physics',
    '公式门牌',
    '网上流传一张用物理公式做厕所门牌的照片。哪扇门后是女厕所？',
    '网上的读法：F 代表 Female（女），m 代表 Men（男）；所以写着万有引力公式的那扇是女厕所。',
    formula('F=Gm₁m₂/r²', '公式 F = Gm₁m₂ / r²'),
    formula('E=mc²', '公式 E = mc²'),
  ),
  question(
    'ph-formula-fma',
    'physics',
    '公式门牌',
    '另一组公式厕所门牌。哪扇门后是女厕所？',
    '按公式门牌的读法：F = Female（女），m = Men（男）。有 F 的 F = ma 这边是女厕所。',
    formula('F=ma', '公式 F = ma'),
    formula('E=mc²', '公式 E = mc²'),
  ),
  question(
    'ph-formula-electric',
    'physics',
    '公式门牌',
    '又一组公式厕所门牌。哪扇门后是女厕所？',
    '按公式门牌的读法：F = Female（女），m = Men（男）。有 F 的 F = qE 这边是女厕所。',
    formula('F=qE', '公式 F = qE'),
    formula('p=mv', '公式 p = mv'),
  ),
  question(
    'ph-formula-spring',
    'physics',
    '公式门牌',
    '再一组公式厕所门牌。哪扇门后是女厕所？',
    '按公式门牌的读法：F = Female（女），m = Men（男）。有 F 的 F = kx 这边是女厕所。',
    formula('F=kx', '公式 F = kx'),
    formula('p=mv', '公式 p = mv'),
  ),
]
