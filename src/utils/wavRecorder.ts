// Pure Web Audio API WAV recorder — avoids Safari MediaRecorder MP4/WebM fragmentation quirks.

export interface WavRecordingResult {
  blob: Blob;
  peak: number;
  durationSec: number;
}

export interface ActiveWavRecorder {
  stop: () => Promise<WavRecordingResult>;
}

function encodeWav(samples: Float32Array, sampleRate: number): Blob {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // Byte rate
  view.setUint16(32, 2, true); // Block align
  view.setUint16(34, 16, true); // Bits per sample
  writeStr(36, 'data');
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

export async function startWavRecording(
  deviceId?: string,
  onLevel?: (level: number) => void
): Promise<ActiveWavRecorder> {
  // Create & resume AudioContext synchronously on user tap before any await (required by Safari)
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctx();
  const resumePromise = ctx.state === 'suspended' ? ctx.resume() : Promise.resolve();

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      ...(deviceId ? { deviceId: { exact: deviceId } } : {}),
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
    },
  });
  await resumePromise;

  const source = ctx.createMediaStreamSource(stream);
  const processor = ctx.createScriptProcessor(4096, 1, 1);
  const muteGain = ctx.createGain();
  // Keep a tiny non-zero gain so Safari/WebKit never suspends the graph
  muteGain.gain.value = 0.0001;

  const chunks: Float32Array[] = [];
  let lastLevelTs = 0;
  processor.onaudioprocess = (ev) => {
    const input = ev.inputBuffer.getChannelData(0);
    chunks.push(new Float32Array(input));
    if (onLevel) {
      const now = performance.now();
      if (now - lastLevelTs < 100) return;
      lastLevelTs = now;
      let max = 0;
      for (let i = 0; i < input.length; i += 8) {
        const v = Math.abs(input[i]);
        if (v > max) max = v;
      }
      onLevel(max);
    }
  };

  source.connect(processor);
  processor.connect(muteGain);
  muteGain.connect(ctx.destination);

  return {
    stop: async () => {
      processor.disconnect();
      source.disconnect();
      muteGain.disconnect();
      stream.getTracks().forEach((t) => t.stop());

      const totalLen = chunks.reduce((sum, c) => sum + c.length, 0);
      const merged = new Float32Array(totalLen);
      let pos = 0;
      let peak = 0;
      for (const c of chunks) {
        merged.set(c, pos);
        for (let i = 0; i < c.length; i++) {
          const abs = Math.abs(c[i]);
          if (abs > peak) peak = abs;
        }
        pos += c.length;
      }

      // Normalize quiet mic input so playback is clear
      if (peak > 0.002 && peak < 0.75) {
        const gain = Math.min(20, 0.8 / peak);
        for (let i = 0; i < merged.length; i++) {
          merged[i] = Math.max(-1, Math.min(1, merged[i] * gain));
        }
      }

      const durationSec = ctx.sampleRate > 0 ? totalLen / ctx.sampleRate : 0;
      const wavBlob = encodeWav(merged, ctx.sampleRate);
      await ctx.close().catch(() => {});
      return { blob: wavBlob, peak, durationSec };
    },
  };
}
