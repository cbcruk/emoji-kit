# emoji-kit

이모지와 grapheme(사람이 인식하는 "한 글자")를 깨뜨리지 않는 문자열 연산.
브라우저와 Node에서 **동일하게** 동작한다.

```ts
import { emoji } from 'emoji-kit'

'👨‍👩‍👧'.length // 8  ← JS 코드 유닛 (UTF-16)
emoji.length('👨‍👩‍👧') // 1  ← grapheme

emoji.slice('a😀👨‍👩‍👧b', 1, 3) // "😀👨‍👩‍👧"  (이모지가 절반으로 안 잘림)
emoji.truncate('😀😀😀😀😀', 3) // "😀😀😀…"
emoji.extract('안녕😀👍🏽🇰🇷') // ["😀", "👍🏽", "🇰🇷"]
emoji.isEmoji('🏴󠁧󠁢󠁳󠁣󠁴󠁿') // true (스코틀랜드 태그 시퀀스)
emoji.reverse('a👨‍👩‍👧b') // "b👨‍👩‍👧a"
```

각 함수는 named export 로도 제공된다: `import { length, slice, extract } from 'emoji-kit'`.

## 왜 "isomorphic" 인가

문제가 깨지는 레이어가 환경마다 다르다:

- **JS 코드 유닛(UTF-16)** 레이어 — `'😀'.length === 2`, surrogate pair 가 노출됨
- **grapheme** 레이어 — `👨‍👩‍👧` 는 ZWJ로 묶인 8개 코드 유닛이지만 한 글자

이 라이브러리는 grapheme 레이어에서 동작하며, 분할 백엔드를 런타임에 맞춰 고른다:

| 환경                           | 백엔드                          |
| ------------------------------ | ------------------------------- |
| 모던 브라우저 / Node 16+       | `Intl.Segmenter` (UAX #29 정확) |
| 구형 Safari(<14.1) / Node(<16) | 이모지 정규식 fallback          |

현재 백엔드는 `emoji.backend` 로 확인할 수 있다.

## fallback 의 한계 (의도적)

정규식 fallback 은 **이모지 클러스터는 정확히** 보존한다 (ZWJ 가족 / 국기 /
스킨톤 / 키캡 / 태그 시퀀스). 하지만 한글 조합형 자모(NFD: `ᄀ+ᅡ`) 같은
비(非)이모지 grapheme cluster 는 코드포인트 단위로 쪼개진다.

일반적인 완성형 한글(NFC, 단일 코드포인트)은 영향 없다. 정확한 UAX #29 가
모든 grapheme 에 필요하다면 `Intl.Segmenter` 폴리필을 주입하라.

## API

| 함수                   | 설명                       | 네이티브 대응  |
| ---------------------- | -------------------------- | -------------- |
| `length(s)`            | grapheme 개수              | `s.length`     |
| `at(s, i)`             | grapheme 인덱싱(음수 지원) | `[...s].at(i)` |
| `slice(s, a, b)`       | grapheme slice             | `s.slice`      |
| `chars(s)`             | grapheme 제너레이터        | `for...of s`   |
| `toArray(s)`           | grapheme 배열              | `[...s]`       |
| `reverse(s)`           | grapheme 역순              | —              |
| `truncate(s, n, opts)` | grapheme 단위 말줄임       | —              |
| `isEmoji(s)`           | 전체가 단일 이모지인지     | —              |
| `extract(s)`           | 이모지만 추출              | —              |
| `strip(s, repl?)`      | 이모지 제거/치환           | —              |
| `count(s)`             | 이모지 개수                | —              |

## 개발

```bash
vp install   # 의존성 설치
vp test      # 테스트
vp check     # 포맷 + 린트 + 타입 체크
vp pack      # 라이브러리 빌드
```
