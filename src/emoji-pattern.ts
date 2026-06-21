/**
 * RGI(Recommended for General Interchange) 이모지 시퀀스를 매칭하는 정규식 소스.
 *
 * 단순히 `\p{Emoji}` 나 `\p{Extended_Pictographic}` 를 쓰면 안 되는 이유:
 *   - 숫자 0-9, #, * 도 Emoji 속성을 가짐 (키캡 없이는 이모지가 아님)
 *   - 'text default' 문자(©, ®, ™, ❤ ...)는 VS16(U+FE0F) 없이는 텍스트로 렌더됨.
 *     따라서 VS16 가 붙은 경우에만 이모지로 인정해야 한다.
 *   - 스킨톤(Emoji_Modifier)은 Emoji_Modifier_Base 뒤에서만 유효하다.
 *   - 태그 시퀀스는 검은 깃발(U+1F3F4) 뒤에서만 유효하다.
 *
 * 그래서 '이모지로 렌더되는 한 단위(core)' 를 아래로 한정한다 (구체적인 것 우선):
 *   1. 국기:        Regional_Indicator 쌍                 🇰🇷
 *   2. 키캡:        [#*0-9] + VS16? + U+20E3              1️⃣
 *   3. 태그 시퀀스: 검은 깃발 + 태그 + 종료              🏴󠁧󠁢󠁳󠁣󠁴󠁿
 *   4. 스킨톤:      Emoji_Modifier_Base + Emoji_Modifier 👍🏽
 *   5. VS16 시퀀스: Emoji + VS16 (text-default 포함)      ❤️ ©️
 *   6. 기본 이모지: Emoji_Presentation (기본이 이모지)    😀
 * 위 core 들이 U+200D(ZWJ)로 연결되면 가족/직업 이모지(👨‍👩‍👧, 👨‍💻)가 된다.
 */

const FLAG_SEQUENCE = String.raw`\p{RI}\p{RI}`
const KEYCAP_SEQUENCE = String.raw`[#*0-9]\uFE0F?\u20E3`
const TAG_SEQUENCE = String.raw`\u{1F3F4}[\u{E0020}-\u{E007E}]+\u{E007F}`
const MODIFIER_SEQUENCE = String.raw`\p{Emoji_Modifier_Base}\p{Emoji_Modifier}`
const PRESENTATION_SEQUENCE = String.raw`\p{Emoji}\uFE0F`
const EMOJI_PRESENTATION = String.raw`\p{Emoji_Presentation}`

/** 렌더링상 이모지로 표시되는 단일 코어. 교대 순서 = 가장 구체적인 것 우선. */
const EMOJI_CORE = [
  FLAG_SEQUENCE,
  KEYCAP_SEQUENCE,
  TAG_SEQUENCE,
  MODIFIER_SEQUENCE,
  PRESENTATION_SEQUENCE,
  EMOJI_PRESENTATION,
].join('|')

const ZWJ_SEQUENCE = String.raw`(?:\u200D(?:${EMOJI_CORE}))*`

/** 단일 이모지 클러스터를 매칭하는 정규식 소스 문자열. `u` 플래그 필수. */
export const EMOJI_SEQUENCE_SOURCE = `(?:${EMOJI_CORE})${ZWJ_SEQUENCE}`

/** 단일 grapheme 이 정확히 하나의 이모지인지 검사하는 정규식. */
export const EXACT_EMOJI_RE = new RegExp(`^(?:${EMOJI_SEQUENCE_SOURCE})$`, 'u')
