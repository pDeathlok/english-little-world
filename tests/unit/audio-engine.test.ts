import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AudioEngine } from "../../src/lib/audio-engine";

class FakeUtterance {
  lang = "";
  voice: SpeechSynthesisVoice | null = null;
  rate = 1;
  pitch = 1;
  volume = 1;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;

  constructor(readonly text: string) {}
}

class FakeAudio {
  static instances: FakeAudio[] = [];
  static playImplementation: (audio: FakeAudio) => Promise<void> = () =>
    Promise.reject(new Error("missing audio"));
  src: string;
  muted = false;
  preload = "";
  playsInline = false;
  volume = 1;
  playbackRate = 1;
  preservesPitch = false;
  currentTime = 12;
  error: MediaError | null = null;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  paused = false;
  load = vi.fn();
  setAttribute = vi.fn();
  play = vi.fn<() => Promise<void>>(() => {
    this.paused = false;
    return FakeAudio.playImplementation(this);
  });

  constructor(src = "") {
    this.src = src;
    FakeAudio.instances.push(this);
  }

  pause() {
    this.paused = true;
  }
}

describe("AudioEngine", () => {
  const getVoices = vi.fn(() => []);
  const addEventListener = vi.fn();
  const cancel = vi.fn();
  const speak = vi.fn((utterance: FakeUtterance) => {
    queueMicrotask(() => utterance.onend?.());
  });

  beforeEach(() => {
    FakeAudio.instances = [];
    FakeAudio.playImplementation = () => Promise.reject(new Error("missing audio"));
    vi.clearAllMocks();
    vi.stubGlobal("window", {
      setTimeout,
      clearTimeout,
      speechSynthesis: {
        getVoices,
        addEventListener,
        cancel,
        speak
      }
    });
    vi.stubGlobal("SpeechSynthesisUtterance", FakeUtterance);
    vi.stubGlobal("Audio", FakeAudio);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("unlocks once and reuses one in-flight manifest request", async () => {
    const fetchManifest = vi.fn(() =>
      Promise.resolve(
        new Response(JSON.stringify({ "en-US|Hello": "/audio/tts/hello.mp3" }), {
          status: 200,
          headers: { "content-type": "application/json" }
        })
      )
    );
    vi.stubGlobal("fetch", fetchManifest);
    const engine = new AudioEngine();

    engine.unlock();
    const reusableAudio = FakeAudio.instances[0];
    expect(reusableAudio.muted).toBe(true);
    expect(reusableAudio.src).toContain("data:audio/wav");
    expect(reusableAudio.play).toHaveBeenCalledTimes(1);
    engine.unlock();
    engine.speak("Hello", "en-US", 1);
    engine.speak("Hello", "en-US", 1);

    await vi.waitFor(() => expect(speak).toHaveBeenCalled());
    expect(fetchManifest).toHaveBeenCalledTimes(1);
    expect(getVoices).toHaveBeenCalled();
    expect(addEventListener).toHaveBeenCalledTimes(1);
  });

  it("falls back to browser speech and skips a known broken recording", async () => {
    let contentAttempts = 0;
    FakeAudio.playImplementation = (audio) => {
      if (audio.src.startsWith("data:")) return Promise.resolve();
      contentAttempts += 1;
      return Promise.reject(
        Object.assign(new Error("unsupported"), { name: "NotSupportedError" })
      );
    };
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve(
          new Response(JSON.stringify({ "en-US|Hello": "/audio/tts/hello.mp3" }), {
            status: 200
          })
        )
      )
    );
    const engine = new AudioEngine();
    engine.unlock();

    engine.speak("Hello", "en-US", 1);
    await vi.waitFor(() => expect(speak).toHaveBeenCalledTimes(1));
    expect(FakeAudio.instances).toHaveLength(1);

    engine.speak("Hello", "en-US", 1);
    await vi.waitFor(() => expect(speak).toHaveBeenCalledTimes(2));
    expect(FakeAudio.instances).toHaveLength(1);
    expect(contentAttempts).toBe(1);
  });

  it("reports when a spoken line finishes", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(new Response(JSON.stringify({}), { status: 200 })))
    );
    const engine = new AudioEngine();
    const onComplete = vi.fn();
    engine.unlock();

    engine.speak("Hello", "en-US", 1, 0.78, 0.92, onComplete);

    await vi.waitFor(() => expect(onComplete).toHaveBeenCalledTimes(1));
  });

  it("retries a recording after a transient NotAllowedError", async () => {
    let contentAttempts = 0;
    FakeAudio.playImplementation = (audio) => {
      if (audio.src.startsWith("data:")) return Promise.resolve();
      contentAttempts += 1;
      return Promise.reject(
        Object.assign(new Error("gesture required"), { name: "NotAllowedError" })
      );
    };
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve(
          new Response(JSON.stringify({ "en-US|Again": "/audio/tts/again.mp3" }), {
            status: 200
          })
        )
      )
    );
    const engine = new AudioEngine();
    engine.unlock();

    engine.speak("Again", "en-US", 1);
    await vi.waitFor(() => expect(speak).toHaveBeenCalledTimes(1));
    engine.speak("Again", "en-US", 1);
    await vi.waitFor(() => expect(speak).toHaveBeenCalledTimes(2));

    expect(contentAttempts).toBe(2);
    expect(FakeAudio.instances).toHaveLength(1);
  });

  it("stops active prerecorded playback and resets its position", async () => {
    FakeAudio.playImplementation = (audio) =>
      audio.src.startsWith("data:") ? Promise.resolve() : new Promise(() => undefined);
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve(
          new Response(JSON.stringify({ "en-US|Listen": "/audio/tts/listen.mp3" }), {
            status: 200
          })
        )
      )
    );
    const engine = new AudioEngine();
    engine.unlock();
    engine.speak("Listen", "en-US", 1);
    await vi.waitFor(() => expect(FakeAudio.instances[0]?.play).toHaveBeenCalledTimes(2));

    const activeAudio = FakeAudio.instances[0];
    engine.stop();

    expect(activeAudio.paused).toBe(true);
    expect(activeAudio.currentTime).toBe(0);
    expect(cancel).toHaveBeenCalled();
  });
});
