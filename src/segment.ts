/**
 * grapheme(사용자가 인식하는 '한 글자') 단위 분할 레이어.
 *
 * 이 라이브러리가 'isomorphic' 인 이유가 바로 여기 있다:
 *   - 브라우저/Node 모두 Intl.Segmenter 가 있으면 UAX #29 grapheme 분할을 그대로 사용
 *   - 없으면(구형 Safari < 14.1, Node < 16) 이모지 정규식 기반 fallback 으로 동작
 *
 * fallback 의 한계 (의도적으로 문서화):
 *   - 이모지 클러스터는 정확히 보존한다 (ZWJ/국기/스킨톤/키캡/태그).
 *   - 하지만 한글 조합형 자모(ᄀ+ᅡ → 가) 같은 비(非)이모지 grapheme cluster 는
 *     코드포인트 단위로 쪼개진다. 일반적인 완성형 한글(NFC)은 단일 코드포인트라 무관.
 *   - 정확한 UAX #29 가 꼭 필요하면 Intl.Segmenter 폴리필을 주입할 것.
 */

import { EMOJI_SEQUENCE_SOURCE } from './emoji-pattern.ts'

type SegmentIterator = (input: string) => IterableIterator<string>

const hasSegmenter = typeof Intl !== 'undefined' && 'Segmenter' in Intl

let cachedSegmenter: Intl.Segmenter | undefined

function* iterateWithIntl(input: string): IterableIterator<string> {
  cachedSegmenter ??= new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  for (const { segment } of cachedSegmenter.segment(input)) yield segment
}

/**
 * Fallback: 이모지 시퀀스를 한 덩어리로 잡고, 그 외에는 코드포인트(`[\s\S]` + u플래그)
 * 단위로 분할. 정규식 교대(alternation)에서 이모지 패턴을 *먼저* 둬야
 * surrogate pair 가 쪼개지지 않는다.
 */
const fallbackRE = new RegExp(`${EMOJI_SEQUENCE_SOURCE}|[\\s\\S]`, 'gu')

function* iterateWithRegex(input: string): IterableIterator<string> {
  for (const match of input.matchAll(fallbackRE)) yield match[0]
}

/** 현재 런타임에서 사용할 grapheme 스트리밍 분할 함수 (지연 평가). */
export const segmentGraphemes: SegmentIterator = hasSegmenter ? iterateWithIntl : iterateWithRegex

/** grapheme 배열로 분할. */
export const toGraphemes = (input: string): string[] => [...segmentGraphemes(input)]

/** 진단용: 어떤 백엔드가 쓰이는지 노출. */
export const segmentationBackend = hasSegmenter ? 'Intl.Segmenter' : 'regex-fallback'
