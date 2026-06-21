import { describe, expect, test } from 'vite-plus/test'
import { emoji } from '../src/index.ts'

describe('length', () => {
  test('가족 이모지는 1 grapheme', () => {
    expect(emoji.length('👨‍👩‍👧')).toBe(1)
  })
  test('국기는 1 grapheme', () => {
    expect(emoji.length('🇰🇷')).toBe(1)
  })
  test('혼합 문자열', () => {
    expect(emoji.length('안녕😀👍🏽')).toBe(4)
  })
  test('네이티브 length 는 코드 유닛 기준', () => {
    expect('👨‍👩‍👧'.length).toBe(8)
  })
})

describe('slice / at', () => {
  test('이모지가 절반으로 잘리지 않는다', () => {
    expect(emoji.slice('a😀b👨‍👩‍👧c', 1, 4)).toBe('😀b👨‍👩‍👧')
  })
  test('at 가족 이모지', () => {
    expect(emoji.at('a😀👨‍👩‍👧', 2)).toBe('👨‍👩‍👧')
  })
  test('at 음수 인덱스', () => {
    expect(emoji.at('😀👍🏽', -1)).toBe('👍🏽')
  })
})

describe('reverse', () => {
  test('surrogate/ZWJ 보존', () => {
    expect(emoji.reverse('a👨‍👩‍👧b')).toBe('b👨‍👩‍👧a')
  })
})

describe('truncate', () => {
  test('기본 말줄임', () => {
    expect(emoji.truncate('😀😀😀😀😀', 3)).toBe('😀😀😀…')
  })
  test('trim 옵션', () => {
    expect(emoji.truncate('😀😀😀😀😀', 3, { trim: true })).toBe('😀😀…')
  })
  test('max 이하면 원본 통과', () => {
    expect(emoji.truncate('😀😀', 5)).toBe('😀😀')
  })
  test('max 가 0 이하면 ellipsis 만 반환', () => {
    expect(emoji.truncate('abcde', 0)).toBe('…')
    expect(emoji.truncate('abcde', -1)).toBe('…')
  })
})

describe('isEmoji', () => {
  test('단일 이모지', () => {
    expect(emoji.isEmoji('😀')).toBe(true)
  })
  test('가족 이모지', () => {
    expect(emoji.isEmoji('👨‍👩‍👧')).toBe(true)
  })
  test('스코틀랜드 태그 시퀀스 국기', () => {
    expect(emoji.isEmoji('🏴󠁧󠁢󠁳󠁣󠁴󠁿')).toBe(true)
  })
  test('일반 텍스트', () => {
    expect(emoji.isEmoji('a')).toBe(false)
  })
  test('이모지 + 텍스트 혼합', () => {
    expect(emoji.isEmoji('😀a')).toBe(false)
  })
  test('한글', () => {
    expect(emoji.isEmoji('가')).toBe(false)
  })
  test('VS16 없는 text-default 문자는 이모지가 아니다', () => {
    expect(emoji.isEmoji('©')).toBe(false)
    expect(emoji.isEmoji('®')).toBe(false)
    expect(emoji.isEmoji('™')).toBe(false)
    expect(emoji.isEmoji('▶')).toBe(false)
  })
  test('VS16 가 붙으면 이모지로 인정', () => {
    expect(emoji.isEmoji('©️')).toBe(true)
    expect(emoji.isEmoji('❤️')).toBe(true)
  })
  test('스킨톤은 Emoji_Modifier_Base 뒤에서만 유효', () => {
    expect(emoji.isEmoji('❤\u{1F3FD}')).toBe(false)
  })
  test('태그 시퀀스는 검은 깃발 뒤에서만 유효', () => {
    expect(emoji.isEmoji('\u{1F600}\u{E0067}\u{E007F}')).toBe(false)
  })
  test('ZWJ 직업 이모지', () => {
    expect(emoji.isEmoji('👨‍💻')).toBe(true)
  })
})

describe('extract / strip / count', () => {
  test('extract 는 이모지만 순서대로', () => {
    expect(emoji.extract('안녕😀 반가워요👍🏽🇰🇷')).toEqual(['😀', '👍🏽', '🇰🇷'])
  })
  test('count', () => {
    expect(emoji.count('😀😀a😀')).toBe(3)
  })
  test('strip 제거', () => {
    expect(emoji.strip('안녕😀하세요👍🏽')).toBe('안녕하세요')
  })
  test('strip 대체', () => {
    expect(emoji.strip('a😀b', '_')).toBe('a_b')
  })
  test('text-default 기호는 strip/extract 대상이 아니다', () => {
    expect(emoji.extract('© 2024 ™')).toEqual([])
    expect(emoji.strip('© 2024 ™')).toBe('© 2024 ™')
  })
})

describe('chars', () => {
  test('grapheme 제너레이터', () => {
    expect([...emoji.chars('a😀👨‍👩‍👧')]).toEqual(['a', '😀', '👨‍👩‍👧'])
  })
})
