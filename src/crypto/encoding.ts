export const bytesToBase64 = (bytes: Uint8Array): string =>
  btoa(String.fromCharCode(...bytes))

export const base64ToBytes = (base64: string): Uint8Array =>
  Uint8Array.from(atob(base64), (character) => character.charCodeAt(0))

export const textToBytes = (text: string): Uint8Array =>
  new TextEncoder().encode(text)

export const bytesToText = (bytes: Uint8Array): string =>
  new TextDecoder().decode(bytes)

export const bytesToArrayBuffer = (bytes: Uint8Array): ArrayBuffer =>
  bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer

export const textToArrayBuffer = (text: string): ArrayBuffer =>
  bytesToArrayBuffer(textToBytes(text))
