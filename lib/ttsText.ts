export const MAX_TTS_TEXT_LENGTH = 600;
export const MAX_TTS_RAW_LENGTH = 2000;

export function cleanTtsText(raw: string): string {
  return raw
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/[↘↗]/g, " ")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s*\/\s*/g, ", ")
    .replace(/\s+([,.;!?])/g, "$1")
    .replace(/,\s*,+/g, ", ")
    .replace(/\s+/g, " ")
    .replace(/^,\s*|\s*,\s*$/g, "")
    .trim();
}
