import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptPath = fileURLToPath(import.meta.url);
const defaultProjectRoot = path.resolve(path.dirname(scriptPath), "..");
const expectedProfile = {
  version: 2,
  layer: 3,
  sampleRate: 24_000,
  channels: 1,
  bitRate: 48_000
};

export function inspectMp3(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) {
    throw new Error("file is too small to contain an MP3 frame");
  }

  let offset = skipId3v2(buffer);
  const audioEnd = skipId3v1(buffer);
  let frameCount = 0;
  let durationSeconds = 0;
  let profile;
  const bitRates = new Set();

  while (offset < audioEnd) {
    if (audioEnd - offset < 4) {
      throw new Error(`trailing ${audioEnd - offset} byte(s) after the last frame`);
    }

    const frame = parseFrameHeader(buffer, offset);
    if (offset + frame.length > audioEnd) {
      throw new Error(
        `truncated frame at byte ${offset}: needs ${frame.length} bytes, ` +
          `only ${audioEnd - offset} remain`
      );
    }

    const frameProfile = {
      version: frame.version,
      layer: frame.layer,
      sampleRate: frame.sampleRate,
      channels: frame.channels
    };
    if (!profile) {
      profile = frameProfile;
    } else if (
      profile.version !== frameProfile.version ||
      profile.layer !== frameProfile.layer ||
      profile.sampleRate !== frameProfile.sampleRate ||
      profile.channels !== frameProfile.channels
    ) {
      throw new Error(`inconsistent MP3 stream profile at byte ${offset}`);
    }

    bitRates.add(frame.bitRate);
    durationSeconds += frame.samplesPerFrame / frame.sampleRate;
    frameCount += 1;
    offset += frame.length;
  }

  if (!profile || frameCount === 0) {
    throw new Error("file contains no MP3 audio frames");
  }

  return {
    ...profile,
    bitRates: [...bitRates].sort((left, right) => left - right),
    frameCount,
    durationSeconds
  };
}

export async function auditRuntimeAudio(projectRoot = defaultProjectRoot) {
  const ttsRoot = path.join(projectRoot, "public", "audio", "tts");
  const manifestPath = path.join(ttsRoot, "manifest.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  const entries = Object.entries(manifest);
  const problems = [];
  const referencedPaths = new Set();
  const actualPaths = new Set();

  for (const localeDirectory of ["en", "zh"]) {
    const directory = path.join(ttsRoot, localeDirectory);
    for (const name of await readdir(directory)) {
      if (!name.endsWith(".mp3")) {
        problems.push(`Unexpected file in ${localeDirectory} TTS directory: ${name}`);
        continue;
      }
      actualPaths.add(`/audio/tts/${localeDirectory}/${name}`);
    }
  }

  const payloadOwners = new Map();
  let totalBytes = 0;
  let totalDurationSeconds = 0;
  let shortest;
  let longest;

  for (const [key, audioPath] of entries) {
    if (typeof audioPath !== "string") {
      problems.push(`Manifest path for ${key} is not a string.`);
      continue;
    }

    const localeDirectory = key.startsWith("en-US|")
      ? "en"
      : key.startsWith("zh-CN|")
        ? "zh"
        : undefined;
    if (!localeDirectory) {
      problems.push(`Unsupported manifest locale: ${key}`);
      continue;
    }

    const expectedName = `${createHash("sha1").update(key).digest("hex").slice(0, 16)}.mp3`;
    const expectedPath = `/audio/tts/${localeDirectory}/${expectedName}`;
    if (audioPath !== expectedPath) {
      problems.push(`Manifest path mismatch for ${key}: ${audioPath}, expected ${expectedPath}`);
    }
    if (referencedPaths.has(audioPath)) {
      problems.push(`Multiple manifest entries reference ${audioPath}`);
    }
    referencedPaths.add(audioPath);

    const absolutePath = path.join(projectRoot, audioPath.replace(/^\//, "public/"));
    let buffer;
    try {
      buffer = await readFile(absolutePath);
    } catch {
      problems.push(`Missing manifest audio file: ${audioPath}`);
      continue;
    }

    totalBytes += buffer.length;
    const payloadHash = createHash("sha256").update(buffer).digest("hex");
    const existingOwner = payloadOwners.get(payloadHash);
    if (existingOwner && existingOwner !== key) {
      problems.push(`Duplicate MP3 payload for different text: ${existingOwner} and ${key}`);
    } else {
      payloadOwners.set(payloadHash, key);
    }

    try {
      const result = inspectMp3(buffer);
      const bitRate = result.bitRates.length === 1 ? result.bitRates[0] : undefined;
      if (
        result.version !== expectedProfile.version ||
        result.layer !== expectedProfile.layer ||
        result.sampleRate !== expectedProfile.sampleRate ||
        result.channels !== expectedProfile.channels ||
        bitRate !== expectedProfile.bitRate
      ) {
        problems.push(
          `${audioPath} has unexpected profile: MPEG-${result.version} Layer ${result.layer}, ` +
            `${result.sampleRate} Hz, ${result.channels} channel(s), ` +
            `${result.bitRates.join("/")} bps`
        );
      }
      if (result.durationSeconds < 0.5 || result.durationSeconds > 8) {
        problems.push(
          `${audioPath} has suspicious duration ${result.durationSeconds.toFixed(3)}s for ${key}`
        );
      }

      const measured = { key, path: audioPath, durationSeconds: result.durationSeconds };
      totalDurationSeconds += result.durationSeconds;
      if (!shortest || measured.durationSeconds < shortest.durationSeconds) shortest = measured;
      if (!longest || measured.durationSeconds > longest.durationSeconds) longest = measured;
    } catch (error) {
      problems.push(
        `${audioPath} is not a complete MP3 stream: ` +
          `${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  for (const audioPath of referencedPaths) {
    if (!actualPaths.has(audioPath)) problems.push(`Referenced audio file is absent: ${audioPath}`);
  }
  for (const audioPath of actualPaths) {
    if (!referencedPaths.has(audioPath)) problems.push(`Unreferenced runtime audio: ${audioPath}`);
  }

  if (problems.length > 0) {
    throw new Error(
      `Audio audit failed with ${problems.length} problem(s):\n` +
        problems.map((problem) => `- ${problem}`).join("\n")
    );
  }

  return {
    files: entries.length,
    totalBytes,
    totalDurationSeconds,
    shortest,
    longest,
    profile: expectedProfile
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === scriptPath) {
  try {
    const result = await auditRuntimeAudio();
    console.log(
      `Audio audit passed: ${result.files} complete MP3 files, ` +
        `${formatBytes(result.totalBytes)}, ${formatDuration(result.totalDurationSeconds)} total, ` +
        `${result.shortest.durationSeconds.toFixed(3)}-${result.longest.durationSeconds.toFixed(3)}s each, ` +
        `MPEG-${result.profile.version} Layer ${result.profile.layer}, ` +
        `${result.profile.sampleRate} Hz, ${result.profile.bitRate / 1000} kbps mono.`
    );
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}

function parseFrameHeader(buffer, offset) {
  const header = buffer.readUInt32BE(offset);
  if (((header & 0xffe00000) >>> 0) !== 0xffe00000) {
    throw new Error(`invalid frame sync at byte ${offset}`);
  }

  const versionBits = (header >>> 19) & 0b11;
  const version = versionBits === 0b11 ? 1 : versionBits === 0b10 ? 2 : versionBits === 0 ? 2.5 : 0;
  if (version === 0) throw new Error(`reserved MPEG version at byte ${offset}`);

  const layerBits = (header >>> 17) & 0b11;
  const layer = layerBits === 0b01 ? 3 : layerBits === 0b10 ? 2 : layerBits === 0b11 ? 1 : 0;
  if (layer !== 3) throw new Error(`unsupported or invalid MPEG layer at byte ${offset}`);

  const bitRateIndex = (header >>> 12) & 0b1111;
  const sampleRateIndex = (header >>> 10) & 0b11;
  const padding = (header >>> 9) & 0b1;
  if (bitRateIndex === 0 || bitRateIndex === 0b1111) {
    throw new Error(`invalid bitrate index at byte ${offset}`);
  }
  if (sampleRateIndex === 0b11) {
    throw new Error(`invalid sample-rate index at byte ${offset}`);
  }

  const mpeg1Layer3Rates = [
    0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0
  ];
  const mpeg2Layer3Rates = [
    0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0
  ];
  const bitRate =
    (version === 1 ? mpeg1Layer3Rates : mpeg2Layer3Rates)[bitRateIndex] * 1000;
  const baseSampleRates = [44_100, 48_000, 32_000];
  const sampleRate =
    baseSampleRates[sampleRateIndex] / (version === 1 ? 1 : version === 2 ? 2 : 4);
  const samplesPerFrame = version === 1 ? 1152 : 576;
  const length =
    Math.floor((version === 1 ? 144 : 72) * (bitRate / sampleRate)) + padding;
  const channelMode = (header >>> 6) & 0b11;

  return {
    version,
    layer,
    bitRate,
    sampleRate,
    samplesPerFrame,
    channels: channelMode === 0b11 ? 1 : 2,
    length
  };
}

function skipId3v2(buffer) {
  if (buffer.toString("ascii", 0, 3) !== "ID3") return 0;
  if (buffer.length < 10) throw new Error("truncated ID3v2 header");
  const sizeBytes = buffer.subarray(6, 10);
  if ([...sizeBytes].some((value) => value > 0x7f)) {
    throw new Error("invalid ID3v2 synchsafe size");
  }
  const size =
    (sizeBytes[0] << 21) | (sizeBytes[1] << 14) | (sizeBytes[2] << 7) | sizeBytes[3];
  const footerBytes = (buffer[5] & 0x10) !== 0 ? 10 : 0;
  const offset = 10 + size + footerBytes;
  if (offset > buffer.length) throw new Error("truncated ID3v2 payload");
  return offset;
}

function skipId3v1(buffer) {
  if (
    buffer.length >= 128 &&
    buffer.toString("ascii", buffer.length - 128, buffer.length - 125) === "TAG"
  ) {
    return buffer.length - 128;
  }
  return buffer.length;
}

function formatBytes(bytes) {
  return `${(bytes / 1024 / 1024).toFixed(1)} MiB`;
}

function formatDuration(seconds) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}m ${Math.round(seconds - minutes * 60)}s`;
}
