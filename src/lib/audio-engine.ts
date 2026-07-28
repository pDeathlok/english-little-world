type AudioPlaybackResult = "played" | "permanent-failure" | "transient-failure";

export class AudioEngine {
  private static readonly SEQUENCE_GAP_MS = 200;
  private static readonly MANIFEST_TIMEOUT_MS = 2_500;
  private static readonly SILENT_AUDIO_DATA_URI =
    "data:audio/wav;base64,UklGRiUAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQEAAACA";
  private unlocked = false;
  private voicesInitialized = false;
  private voices: SpeechSynthesisVoice[] = [];
  private sequenceId = 0;
  private currentAudio?: {
    element: HTMLAudioElement;
    finish: (result: AudioPlaybackResult) => void;
  };
  private reusableAudio?: HTMLAudioElement;
  private effectContext?: AudioContext;
  private currentUtterance?: {
    utterance: SpeechSynthesisUtterance;
    finish: () => void;
  };
  private prerecordedPromise?: Promise<Readonly<Record<string, string>>>;
  private prerecorded?: Readonly<Record<string, string>>;
  private readonly failedPrerecordedPaths = new Set<string>();

  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    this.prewarmAudioElement();
    this.loadVoices();
    void this.getPrerecorded();
  }

  speak(
    text: string,
    locale: string,
    volume: number,
    rate = 0.78,
    pitch = 0.92,
    onComplete?: () => void,
    prerecordedVariant?: string
  ) {
    if (!this.unlocked) {
      return "blocked" as const;
    }

    const activeSequenceId = ++this.sequenceId;
    this.stopPlayback();
    void (async () => {
      await this.playSegment(
        text,
        locale,
        volume,
        rate,
        pitch,
        activeSequenceId,
        prerecordedVariant
      );
      if (activeSequenceId === this.sequenceId) onComplete?.();
    })();
    return "spoken" as const;
  }

  speakSequence(
    segments: Array<{ text: string; locale: string; prerecordedVariant?: string }>,
    volume: number,
    rate = 0.78,
    pitch = 0.92,
    onComplete?: () => void
  ) {
    if (!this.unlocked) return "blocked" as const;

    const activeSequenceId = ++this.sequenceId;
    this.stopPlayback();
    void (async () => {
      for (const [index, segment] of segments.entries()) {
        if (activeSequenceId !== this.sequenceId) return;
        if (index > 0) {
          await this.waitForSequenceGap(activeSequenceId);
          if (activeSequenceId !== this.sequenceId) return;
        }
        await this.playSegment(
          segment.text,
          segment.locale,
          volume,
          rate,
          pitch,
          activeSequenceId,
          segment.prerecordedVariant
        );
      }
      if (activeSequenceId === this.sequenceId) onComplete?.();
    })();
    return "spoken" as const;
  }

  stop() {
    this.sequenceId += 1;
    this.stopPlayback();
  }

  playEffect(
    effect: "pop" | "crunch" | "chime",
    volume: number
  ) {
    if (!this.unlocked || typeof window.AudioContext === "undefined") {
      return "blocked" as const;
    }

    const context = this.effectContext ?? new window.AudioContext();
    this.effectContext = context;
    if (context.state === "suspended") void context.resume();

    const now = context.currentTime;
    const effectVolume = Math.max(0.01, Math.min(0.16, volume * 0.16));
    const gain = context.createGain();
    gain.gain.setValueAtTime(effectVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    gain.connect(context.destination);

    if (effect === "crunch") {
      const duration = 0.13;
      const buffer = context.createBuffer(
        1,
        Math.ceil(context.sampleRate * duration),
        context.sampleRate
      );
      const samples = buffer.getChannelData(0);
      for (let index = 0; index < samples.length; index += 1) {
        const decay = 1 - index / samples.length;
        samples[index] = (Math.random() * 2 - 1) * decay;
      }
      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1_450, now);
      filter.Q.setValueAtTime(0.8, now);
      source.buffer = buffer;
      source.connect(filter);
      filter.connect(gain);
      source.start(now);
      return "played" as const;
    }

    const oscillator = context.createOscillator();
    oscillator.type = effect === "chime" ? "triangle" : "sine";
    const startFrequency = effect === "chime" ? 720 : 410;
    const endFrequency = effect === "chime" ? 920 : 610;
    oscillator.frequency.setValueAtTime(startFrequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(
      endFrequency,
      now + (effect === "chime" ? 0.22 : 0.12)
    );
    oscillator.connect(gain);
    oscillator.start(now);
    oscillator.stop(now + (effect === "chime" ? 0.24 : 0.15));
    return "played" as const;
  }

  private loadVoices() {
    if (this.voicesInitialized || !("speechSynthesis" in window)) return;
    this.voicesInitialized = true;
    this.voices = window.speechSynthesis.getVoices();
    const refreshVoices = () => {
      this.voices = window.speechSynthesis.getVoices();
    };
    if (typeof window.speechSynthesis.addEventListener === "function") {
      window.speechSynthesis.addEventListener("voiceschanged", refreshVoices);
    } else {
      window.speechSynthesis.onvoiceschanged = refreshVoices;
    }
  }

  private createUtterance(text: string, locale: string, volume: number, rate: number, pitch: number) {
    const utterance = new SpeechSynthesisUtterance(normalizeSpeechText(text));
    utterance.lang = locale;
    utterance.voice = this.pickVoice(locale);
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;
    return utterance;
  }

  private getPrerecorded() {
    if (!this.prerecordedPromise) {
      this.prerecordedPromise = this.loadPrerecorded().then((manifest) => {
        this.prerecorded = manifest;
        return manifest;
      });
    }
    return this.prerecordedPromise;
  }

  private async loadPrerecorded(): Promise<Readonly<Record<string, string>>> {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(
      () => controller.abort(),
      AudioEngine.MANIFEST_TIMEOUT_MS
    );
    try {
      const response = await fetch("/audio/tts/manifest.json", {
        cache: "no-cache",
        credentials: "same-origin",
        signal: controller.signal
      });
      if (!response.ok) return {};
      const payload: unknown = await response.json();
      if (!payload || typeof payload !== "object" || Array.isArray(payload)) return {};

      return Object.fromEntries(
        Object.entries(payload).filter(
          (entry): entry is [string, string] =>
            typeof entry[0] === "string" && typeof entry[1] === "string"
        )
      );
    } catch {
      // Browser speech synthesis remains available when static audio cannot load.
      return {};
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  private async playSegment(
    text: string,
    locale: string,
    volume: number,
    rate: number,
    pitch: number,
    sequenceId: number,
    prerecordedVariant?: string
  ) {
    const cleanText = normalizeSpeechText(text);
    // Once loaded, stay synchronous until audio.play(). This preserves the
    // current user activation on stricter iOS/Safari versions.
    const prerecorded = this.prerecorded ?? (await this.getPrerecorded());
    if (sequenceId !== this.sequenceId) return;

    const prerecordedPath =
      prerecorded[
        `${locale}|${cleanText}${
          prerecordedVariant ? `|${prerecordedVariant}` : ""
        }`
      ] ?? prerecorded[`${locale}|${cleanText}`];
    if (prerecordedPath && !this.failedPrerecordedPaths.has(prerecordedPath)) {
      const result = await this.playAudioFile(prerecordedPath, volume, rate, sequenceId);
      if (result === "played" || sequenceId !== this.sequenceId) return;
      if (result === "permanent-failure") {
        this.failedPrerecordedPaths.add(prerecordedPath);
      }
    }
    await this.playBrowserVoice(cleanText, locale, volume, rate, pitch, sequenceId);
  }

  private playAudioFile(path: string, volume: number, rate: number, sequenceId: number) {
    return new Promise<AudioPlaybackResult>((resolve) => {
      const audio = this.getReusableAudio();
      if (sequenceId !== this.sequenceId || !audio) {
        resolve("transient-failure");
        return;
      }

      audio.muted = false;
      audio.src = path;
      audio.volume = volume;
      audio.playbackRate = Math.min(1.25, Math.max(0.75, rate / 0.78));
      audio.preservesPitch = true;
      audio.load();
      let settled = false;
      const finish = (result: AudioPlaybackResult) => {
        if (settled) return;
        settled = true;
        audio.onended = null;
        audio.onerror = null;
        if (this.currentAudio?.element === audio) this.currentAudio = undefined;
        resolve(result);
      };
      this.currentAudio = { element: audio, finish };
      audio.onended = () => finish("played");
      audio.onerror = () => finish(classifyMediaError(audio.error));
      void audio.play().catch((error: unknown) => finish(classifyPlaybackRejection(error)));
      if (sequenceId !== this.sequenceId) {
        audio.pause();
        finish("transient-failure");
      }
    });
  }

  private getReusableAudio() {
    if (!this.reusableAudio && typeof Audio !== "undefined") {
      this.reusableAudio = new Audio();
      this.reusableAudio.preload = "auto";
      this.reusableAudio.setAttribute("playsinline", "");
    }
    return this.reusableAudio;
  }

  private prewarmAudioElement() {
    const audio = this.getReusableAudio();
    if (!audio) return;

    const warmupSource = AudioEngine.SILENT_AUDIO_DATA_URI;
    audio.muted = true;
    audio.volume = 0;
    audio.src = warmupSource;
    audio.load();
    // play() is called synchronously inside the first user gesture. Safari then
    // keeps this reusable element eligible for later source changes.
    void audio
      .play()
      .then(() => {
        if (audio.src !== warmupSource) return;
        audio.pause();
        audio.currentTime = 0;
      })
      .catch(() => {
        // Playback will be attempted again for real content; warm-up failure is
        // transient and must never poison a TTS path.
      });
  }

  private playBrowserVoice(
    text: string,
    locale: string,
    volume: number,
    rate: number,
    pitch: number,
    sequenceId: number
  ) {
    return new Promise<void>((resolve) => {
      if (
        sequenceId !== this.sequenceId ||
        !("speechSynthesis" in window) ||
        typeof SpeechSynthesisUtterance === "undefined"
      ) {
        resolve();
        return;
      }

      const utterance = this.createUtterance(text, locale, volume, rate, pitch);
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        utterance.onend = null;
        utterance.onerror = null;
        if (this.currentUtterance?.utterance === utterance) {
          this.currentUtterance = undefined;
        }
        resolve();
      };
      this.currentUtterance = { utterance, finish };
      utterance.onend = finish;
      utterance.onerror = finish;
      window.speechSynthesis.speak(utterance);
    });
  }

  private waitForSequenceGap(sequenceId: number) {
    return new Promise<void>((resolve) => {
      if (sequenceId !== this.sequenceId) {
        resolve();
        return;
      }
      window.setTimeout(resolve, AudioEngine.SEQUENCE_GAP_MS);
    });
  }

  private stopPlayback() {
    if (this.currentAudio) {
      const { element, finish } = this.currentAudio;
      element.pause();
      element.currentTime = 0;
      finish("transient-failure");
    }
    if (this.currentUtterance) {
      this.currentUtterance.finish();
    }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  private pickVoice(locale: string) {
    if (this.voices.length === 0 && "speechSynthesis" in window) {
      this.voices = window.speechSynthesis.getVoices();
    }

    const localePrefix = locale.split("-")[0];
    const candidates = this.voices.filter(
      (voice) => voice.lang === locale || voice.lang.startsWith(`${localePrefix}-`)
    );
    const preferredNames = [
      "Samantha",
      "Ava",
      "Allison",
      "Victoria",
      "Karen",
      "Google US English",
      "Microsoft Aria",
      "Microsoft Jenny"
    ];

    return (
      candidates.find((voice) => preferredNames.some((name) => voice.name.includes(name))) ??
      candidates.find((voice) => voice.localService) ??
      candidates[0] ??
      null
    );
  }
}

function normalizeSpeechText(text: string) {
  return text
    .replace(/[!]+/g, ".")
    .replace(/\s+/g, " ")
    .trim();
}

function classifyMediaError(error: MediaError | null): AudioPlaybackResult {
  if (error?.code === 3 || error?.code === 4) {
    return "permanent-failure";
  }
  return "transient-failure";
}

function classifyPlaybackRejection(error: unknown): AudioPlaybackResult {
  const name =
    error && typeof error === "object" && "name" in error
      ? String(error.name)
      : "";
  if (name === "NotSupportedError" || name === "EncodingError") {
    return "permanent-failure";
  }
  // NotAllowedError, AbortError and network failures are retryable. Unknown
  // rejections also stay retryable to avoid permanently silencing valid audio.
  return "transient-failure";
}
