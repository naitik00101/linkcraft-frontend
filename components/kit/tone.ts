export type Tone = "blue" | "green" | "orange" | "purple" | "navy"

const TONES: readonly Tone[] = ["blue", "purple", "green", "orange", "navy"]

export const hashOf = (text: string): number => {
  let hash = 0
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0
  }
  return hash
}

export const toneFor = (text: string): Tone =>
  TONES[hashOf(text) % TONES.length]
