import { option, question } from './shared.js'

// 社会/文化类：全部是真实厕所标识。
// 来源包括：Nippon.com 日本红蓝厕所标识、BBC Future 的波兰圆圈/立陶宛三角形、
// 上海《上观新闻》对“贝/介”、水滴、卵石等商场地标式门牌的报道、
// Sociological Images 收录的德国火水、巴西火与花门牌。
const figure = (data, aria) => option(data, aria)

export const SOCIAL_QUESTIONS = [
  question(
    'soc-japan-color',
    'social',
    '日本颜色门牌',
    '日本很多厕所直接用红蓝颜色区分男女。哪扇门后是女厕所？',
    '日本常见做法：红色代表女性，蓝色代表男性。',
    figure({ kind: 'colorPanel', color: 'red' }, '红色门牌'),
    figure({ kind: 'colorPanel', color: 'blue' }, '蓝色门牌'),
  ),
  question(
    'soc-poland-circle',
    'social',
    '波兰几何门牌',
    '波兰常见一种厕所标志：圆圈和倒三角。哪扇门后是女厕所？',
    '在波兰，圆圈代表女性，倒三角代表男性。',
    figure({ kind: 'shape', shape: 'circle' }, '圆圈标志'),
    figure({ kind: 'shape', shape: 'triangle-down' }, '倒三角标志'),
  ),
  question(
    'soc-lithuania-pyramid',
    'social',
    '立陶宛几何门牌',
    '立陶宛常见一种厕所标志：正三角和倒三角。哪扇门后是女厕所？',
    '立陶宛常见：正三角表示女性，倒三角表示男性。',
    figure({ kind: 'shape', shape: 'triangle-up' }, '正三角标志'),
    figure({ kind: 'shape', shape: 'triangle-down' }, '倒三角标志'),
  ),
  question(
    'soc-shanghai-bei',
    'social',
    '上海抽象门牌',
    '上海一家商场用两个抽象图案区分厕所：一个像“贝”，一个像“介”。哪边是女厕所？',
    '记者实地探访：下半部像“贝”的是男厕，像“介”的是女厕。',
    figure({ kind: 'abstract', variant: 'jie' }, '圆圈下方像“介”的图案'),
    figure({ kind: 'abstract', variant: 'bei' }, '圆圈下方像“贝”的图案'),
  ),
  question(
    'soc-waterdrop',
    'social',
    '水滴门牌',
    '一种网传厕所门牌：圆圈配水滴，水滴分别朝下和朝上。哪边是女厕所？',
    '水滴朝下代表女性，水滴朝上代表男性。',
    figure({ kind: 'abstract', variant: 'drop-down' }, '圆圈配朝下的水滴'),
    figure({ kind: 'abstract', variant: 'drop-up' }, '圆圈配朝上的水滴'),
  ),
  question(
    'soc-pebble',
    'social',
    '卵石门牌',
    '另一种抽象厕所门牌：圆圈配卵石形，卵石宽端分别朝下、朝上。哪边是女厕所？',
    '卵石宽端朝下代表女性，宽端朝上代表男性。',
    figure({ kind: 'abstract', variant: 'pebble-down' }, '圆圈配宽端朝下的卵石'),
    figure({ kind: 'abstract', variant: 'pebble-up' }, '圆圈配宽端朝上的卵石'),
  ),
  question(
    'soc-germany-fire-water',
    'social',
    '德国火水门牌',
    '德国一家店用“火”和“水”当厕所门牌。哪边是女厕所？',
    '这张网络照片里，火代表女性，水代表男性。',
    figure({ kind: 'icon', icon: 'fire' }, '火焰图案'),
    figure({ kind: 'icon', icon: 'water' }, '水滴图案'),
  ),
  question(
    'soc-brazil-fire-flower',
    'social',
    '巴西火与花',
    '巴西一家店用“火”和“花”区分厕所。哪边是女厕所？',
    '这张网络照片里，火代表男性，花代表女性。',
    figure({ kind: 'icon', icon: 'flower' }, '花朵图案'),
    figure({ kind: 'icon', icon: 'fire' }, '火焰图案'),
  ),
]
