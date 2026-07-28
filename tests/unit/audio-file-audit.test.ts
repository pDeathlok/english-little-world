import { describe, expect, it } from "vitest";
// The production audit is plain ESM so Node can run it without a build step.
// @ts-expect-error The local .mjs module intentionally has no declaration file.
import { inspectMp3 as inspectMp3Untyped } from "../../scripts/audit-audio-files.mjs";

interface Mp3Inspection {
  version: number;
  layer: number;
  sampleRate: number;
  channels: number;
  bitRates: number[];
  frameCount: number;
  durationSeconds: number;
}

const inspectMp3 = inspectMp3Untyped as (buffer: Buffer) => Mp3Inspection;

function validFrame() {
  const frame = Buffer.alloc(144);
  frame.set([0xff, 0xf3, 0x64, 0xc4], 0);
  return frame;
}

describe("MP3 structure audit", () => {
  it("reads a complete MPEG-2 Layer III stream", () => {
    const result = inspectMp3(Buffer.concat([validFrame(), validFrame()]));

    expect(result).toMatchObject({
      version: 2,
      layer: 3,
      sampleRate: 24_000,
      channels: 1,
      bitRates: [48_000],
      frameCount: 2
    });
    expect(result.durationSeconds).toBeCloseTo(0.048);
  });

  it("rejects a truncated final frame", () => {
    expect(() =>
      inspectMp3(Buffer.concat([validFrame(), validFrame().subarray(0, 12)]))
    ).toThrow(/truncated frame/);
  });

  it("rejects data that is not an MP3 stream", () => {
    expect(() => inspectMp3(Buffer.from("not an mp3"))).toThrow(/invalid frame sync/);
  });
});
