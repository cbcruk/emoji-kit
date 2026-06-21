export interface TruncateOptions {
  /** 말줄임 표시. 기본값 '…'. */
  ellipsis?: string
  /** true 면 ellipsis 길이까지 포함해 max 를 맞춘다. 기본값 false. */
  trim?: boolean
}
