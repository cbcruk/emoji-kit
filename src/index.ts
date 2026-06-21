/**
 * emoji-kit — 이모지/grapheme 를 깨뜨리지 않는 isomorphic 문자열 연산.
 *
 * 네이티브 String API 를 grapheme 단위로 미러링한다. 의미는 같고, 단위만
 * 'JS 코드 유닛(UTF-16)' 에서 '사람이 인식하는 글자(grapheme)' 로 바뀐다.
 *
 *   '👨‍👩‍👧'.length          // 8  (코드 유닛)
 *   emoji.length('👨‍👩‍👧')   // 1  (grapheme)
 */

import { EXACT_EMOJI_RE } from './emoji-pattern.ts'
import type { TruncateOptions } from './index.types.ts'
import { segmentationBackend, segmentGraphemes, toGraphemes } from './segment.ts'

export type { TruncateOptions } from './index.types.ts'

/** grapheme 단위로 지연 순회하는 제너레이터. `for...of` 로 바로 사용 가능. */
export function* chars(input: string): Generator<string, void, unknown> {
  yield* segmentGraphemes(input)
}

/** grapheme 배열로 변환. (String.prototype 의 [...str] 대응, 단 grapheme 단위) */
export function toArray(input: string): string[] {
  return toGraphemes(input)
}

/** grapheme 기준 길이. (str.length 대응) */
export function length(input: string): number {
  return toGraphemes(input).length
}

/** grapheme 기준 인덱싱. 음수 인덱스 지원. (Array.prototype.at 대응) */
export function at(input: string, index: number): string | undefined {
  return toGraphemes(input).at(index)
}

/** grapheme 기준 slice. (str.slice 대응) */
export function slice(input: string, start?: number, end?: number): string {
  return toGraphemes(input).slice(start, end).join('')
}

/** grapheme 순서를 뒤집음. surrogate/ZWJ 가 깨지지 않는다. */
export function reverse(input: string): string {
  return toGraphemes(input).reverse().join('')
}

/**
 * grapheme 기준으로 잘라낸다. 이모지가 절반만 남는 일이 없다.
 * 입력이 max 이하면 원본 그대로 반환.
 */
export function truncate(input: string, max: number, options: TruncateOptions = {}): string {
  const { ellipsis = '…', trim = false } = options
  const g = toGraphemes(input)
  if (g.length <= max) return input

  const reserve = trim ? toGraphemes(ellipsis).length : 0
  const budget = Math.max(0, max - reserve)
  return g.slice(0, budget).join('') + ellipsis
}

/** 문자열 전체가 정확히 하나의 이모지인지. */
export function isEmoji(input: string): boolean {
  return EXACT_EMOJI_RE.test(input)
}

/**
 * 텍스트에서 이모지만 순서대로 추출.
 * 공유 segmentation 백엔드로 grapheme 을 나눈 뒤 각 grapheme 을 분류하므로
 * `length`/`slice` 와 동일한 경계를 사용한다.
 */
export function extract(input: string): string[] {
  return toGraphemes(input).filter((g) => EXACT_EMOJI_RE.test(g))
}

/** 텍스트에서 이모지를 모두 제거. (옵션으로 대체 문자열 지정) */
export function strip(input: string, replacement = ''): string {
  return toGraphemes(input)
    .map((g) => (EXACT_EMOJI_RE.test(g) ? replacement : g))
    .join('')
}

/** grapheme 단위로 이모지 개수를 셈. (중간 배열을 만들지 않는다) */
export function count(input: string): number {
  let total = 0
  for (const g of segmentGraphemes(input)) {
    if (EXACT_EMOJI_RE.test(g)) total++
  }
  return total
}

/** 현재 런타임의 분할 백엔드 ('Intl.Segmenter' | 'regex-fallback'). */
export const backend = segmentationBackend

/** 네임스페이스 스타일 접근을 원할 때. (shape-matched API) */
export const emoji = {
  chars,
  toArray,
  length,
  at,
  slice,
  reverse,
  truncate,
  isEmoji,
  extract,
  strip,
  count,
  backend,
} as const
