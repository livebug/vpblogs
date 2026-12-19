import { option, question } from './shared.js'

// 生物类：全部是真实厕所里的性别标识。
// 参考：Sociological Images 收录的底特律科学中心 XX/XY 染色体门牌；
// 现代快报/南京红山森林动物园用动物雌雄特征制作的厕所门牌。
const chromosome = (pair) => option({ kind: 'chromosome', pair }, `性染色体组合 ${pair}`)
const animal = (emoji, trait, aria) => option({ kind: 'animal', emoji, trait }, aria)

export const BIOLOGY_QUESTIONS = [
  question(
    'bio-chromosome',
    'biology',
    '性染色体门牌',
    '美国底特律科学中心曾用性染色体组合当厕所门牌。哪扇门后是女厕所？',
    '人类女性是 XX，男性是 XY。',
    chromosome('XX'),
    chromosome('XY'),
  ),
  question(
    'bio-lion',
    'biology',
    '狮子门牌',
    '南京红山动物园用狮子雌雄特征当厕所门牌。哪扇门后是女厕所？',
    '雄狮有鬃毛，雌狮没有鬃毛。',
    animal('🐾', '没有鬃毛', '狮子门牌：没有鬃毛'),
    animal('🐾', '鬃毛发达', '狮子门牌：鬃毛发达'),
  ),
  question(
    'bio-peafowl',
    'biology',
    '孔雀门牌',
    '南京红山动物园用孔雀雌雄特征当厕所门牌。哪扇门后是女厕所？',
    '雄性蓝孔雀体色鲜艳、尾屏华丽；雌性多为灰褐色。',
    animal('🪶', '灰褐色', '孔雀门牌：灰褐色'),
    animal('🪶', '尾屏艳丽', '孔雀门牌：尾屏艳丽'),
  ),
  question(
    'bio-orangutan',
    'biology',
    '红毛猩猩门牌',
    '南京红山动物园用红毛猩猩雌雄特征当厕所门牌。哪扇门后是女厕所？',
    '雄性红毛猩猩大脸盘、喉袋下垂；雌性小脸小体格。',
    animal('🐾', '小脸小体格', '红毛猩猩门牌：小脸小体格'),
    animal('🐾', '大脸盘，喉袋下垂', '红毛猩猩门牌：大脸盘、喉袋下垂'),
  ),
  question(
    'bio-elephant',
    'biology',
    '大象门牌',
    '南京红山动物园用亚洲象雌雄特征当厕所门牌。哪扇门后是女厕所？',
    '雄性亚洲象体型大、象牙外露；雌性象牙较短、体型较小。',
    animal('🐘', '象牙短，体型小', '大象门牌：象牙短、体型小'),
    animal('🐘', '体型大，外露象牙', '大象门牌：体型大、外露象牙'),
  ),
  question(
    'bio-sika-deer',
    'biology',
    '梅花鹿门牌',
    '南京红山动物园用梅花鹿雌雄特征当厕所门牌。哪扇门后是女厕所？',
    '雄性梅花鹿通常有角，雌性通常没有角。',
    animal('🐾', '没有角', '梅花鹿门牌：没有角'),
    animal('🐾', '有角', '梅花鹿门牌：有角'),
  ),
  question(
    'bio-gorilla',
    'biology',
    '大猩猩门牌',
    '南京红山动物园用大猩猩雌雄特征当厕所门牌。哪扇门后是女厕所？',
    '成年雄性大猩猩体型更大，背毛常呈银灰色；雌性体型较小。',
    animal('🦍', '体型小', '大猩猩门牌：体型小'),
    animal('🦍', '体型大，背毛银灰', '大猩猩门牌：体型大、背毛银灰'),
  ),
  question(
    'bio-kangaroo',
    'biology',
    '袋鼠门牌',
    '南京红山动物园用袋鼠雌雄特征当厕所门牌。哪扇门后是女厕所？',
    '雌性袋鼠有育儿袋，雄性没有。',
    animal('🦘', '有育儿袋', '袋鼠门牌：有育儿袋'),
    animal('🦘', '没有育儿袋', '袋鼠门牌：没有育儿袋'),
  ),
]
