import { readFileSync } from 'node:fs'

let cached: string | undefined

/** The `@font-face` rule with Varela Round embedded as base64, so each SVG needs no font file. */
export const fontFace = (): string => {
  cached ??= `@font-face{font-family:'Varela Round';font-weight:400;src:url(data:font/woff2;base64,${readFileSync(new URL('../assets/varela-round.woff2', import.meta.url)).toString('base64')}) format('woff2')}`
  return cached
}

export const FONT_FAMILY = "'Varela Round','Hiragino Maru Gothic ProN','Hiragino Sans','Noto Sans JP',system-ui,sans-serif"
