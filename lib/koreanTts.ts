import { cleanTtsText } from "@/lib/ttsText";

export interface KoreanTtsCallbacks {
  onLoading?: () => void;
  onPlaying?: () => void;
  onEnd?: () => void;
}

const audioCache = new Map<string, string>();

let activeToken = 0;
let activeAudio: HTMLAudioElement | null = null;
let activeController: AbortController | null = null;
let activeMode: "audio" | "speech" | null = null;
let voicesSubscribed = false;

const PREFERRED_KO_VOICES = [
  "google 한국의",
  "google korean",
  "yuna",
  "sora",
  "sunhi",
  "injoon",
  "heami",
] as const;

function ensureVoicesListener(): void {
  if (
    voicesSubscribed ||
    typeof window === "undefined" ||
    !("speechSynthesis" in window)
  ) {
    return;
  }
  voicesSubscribed = true;
  window.speechSynthesis.addEventListener?.("voiceschanged", () => {
    window.speechSynthesis.getVoices();
  });
}

function pickPreferredKoreanVoice(
  voices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | undefined {
  const koreanVoices = voices.filter((voice) =>
    voice.lang.toLowerCase().startsWith("ko")
  );
  if (koreanVoices.length === 0) return undefined;

  for (const preferred of PREFERRED_KO_VOICES) {
    const match = koreanVoices.find((voice) =>
      voice.name.toLowerCase().includes(preferred)
    );
    if (match) return match;
  }

  return (
    koreanVoices.find((voice) => voice.lang.toLowerCase() === "ko-kr") ??
    koreanVoices[0]
  );
}

export function stopKoreanTts(): void {
  activeToken += 1;

  if (activeController) {
    activeController.abort();
    activeController = null;
  }

  if (activeAudio) {
    activeAudio.onended = null;
    activeAudio.onerror = null;
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }

  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }

  activeMode = null;
}

export function setKoreanTtsPlaybackRate(
  rate: number
): "audio" | "speech" | null {
  if (activeMode === "audio" && activeAudio) {
    activeAudio.playbackRate = rate;
    if ("preservesPitch" in activeAudio) {
      activeAudio.preservesPitch = true;
    }
    return "audio";
  }
  return activeMode;
}

function speakFallback(
  cleanText: string,
  rate: number,
  token: number,
  callbacks: KoreanTtsCallbacks
): void {
  if (
    typeof window === "undefined" ||
    !("speechSynthesis" in window) ||
    typeof window.SpeechSynthesisUtterance === "undefined"
  ) {
    callbacks.onEnd?.();
    return;
  }

  ensureVoicesListener();
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = "ko-KR";
  utterance.rate = rate;

  const preferredVoice = pickPreferredKoreanVoice(
    window.speechSynthesis.getVoices()
  );
  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }

  utterance.onend = () => {
    if (token === activeToken) {
      activeMode = null;
      callbacks.onEnd?.();
    }
  };
  utterance.onerror = () => {
    if (token === activeToken) {
      activeMode = null;
      callbacks.onEnd?.();
    }
  };

  activeMode = "speech";
  callbacks.onPlaying?.();
  window.speechSynthesis.speak(utterance);
}

export async function playKoreanTts(
  rawText: string,
  rate: number,
  callbacks: KoreanTtsCallbacks = {}
): Promise<void> {
  stopKoreanTts();
  const token = activeToken;

  const cleanText = cleanTtsText(rawText);
  if (!cleanText) {
    callbacks.onEnd?.();
    return;
  }

  ensureVoicesListener();

  const playCachedUrl = async (url: string): Promise<void> => {
    const audio = new Audio(url);
    audio.playbackRate = rate;
    if ("preservesPitch" in audio) {
      audio.preservesPitch = true;
    }

    audio.onended = () => {
      if (token === activeToken) {
        activeAudio = null;
        activeMode = null;
        callbacks.onEnd?.();
      }
    };
    audio.onerror = () => {
      if (token === activeToken) {
        activeAudio = null;
        activeMode = null;
        callbacks.onEnd?.();
      }
    };

    activeAudio = audio;
    activeMode = "audio";

    try {
      await audio.play();
      if (token === activeToken) {
        callbacks.onPlaying?.();
      }
    } catch {
      if (token === activeToken) {
        activeAudio = null;
        activeMode = null;
        callbacks.onEnd?.();
      }
    }
  };

  const cachedUrl = audioCache.get(cleanText);
  if (cachedUrl) {
    await playCachedUrl(cachedUrl);
    return;
  }

  callbacks.onLoading?.();
  const controller = new AbortController();
  activeController = controller;

  try {
    const response = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: cleanText }),
      signal: controller.signal,
    });

    if (controller.signal.aborted || token !== activeToken) {
      return;
    }

    if (response.ok) {
      const blob = await response.blob();
      if (blob.size > 0) {
        const url = URL.createObjectURL(blob);
        audioCache.set(cleanText, url);
        if (token !== activeToken) {
          return;
        }
        activeController = null;
        await playCachedUrl(url);
        return;
      }

      activeController = null;
      callbacks.onEnd?.();
      return;
    }

    activeController = null;
    if (response.status === 503 || response.status === 429) {
      speakFallback(cleanText, rate, token, callbacks);
      return;
    }

    callbacks.onEnd?.();
  } catch (error) {
    if (
      controller.signal.aborted ||
      token !== activeToken ||
      (error instanceof DOMException && error.name === "AbortError")
    ) {
      return;
    }
    activeController = null;
    speakFallback(cleanText, rate, token, callbacks);
  }
}
