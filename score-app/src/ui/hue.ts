import type { CSSProperties } from 'react'

/** Passe une teinte à la feuille de style, qui en dérive bordure, fond et halo. */
export const hueStyle = (hue: number) => ({ '--hue': hue }) as CSSProperties

const PLAYER_HUES = [262, 190, 28, 150, 350, 215, 52, 305]

export const playerHue = (index: number) => PLAYER_HUES[index % PLAYER_HUES.length]!
