// Pure Web Audio API WAV recorder — uses AudioWorklet (off main thread) with ScriptProcessor fallback.

export interface WavRecordingResult {
  blob: Blob;
  peak: number;
  durationSec: number;
}

export interface ActiveWavRecorder {
  stop: () => Promise<WavRecordingResult>;
}

const WORKLET_CODE = `
class PcmCaptureProcessor extends AudioWorkletProcessor {
  process(inputs) {
    const input = inputs[0];
    if (input && input[0] && input[0].length > 0) {
      const copy = new Float32Array(input[0]);
      this.port.postMessage(copy, [copy.buffer]);
    }
    return true;
  }
}
registerProcessor('pcm-capture-processor', PcmCaptureProcessor);
`;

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

  const audioConstraints: MediaTrackConstraints & Record<string, unknown> = {
    ...(deviceId ? { deviceId: { exact: deviceId } } : {}),
    echoCancellation: false,
    noiseSuppression: false,
    autoGainControl: false,
    voiceIsolation: false,
    googEchoCancellation: false,
    googNoiseSuppression: false,
    googAutoGainControl: false,
    googHighpassFilter: false,
  };

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: audioConstraints,
  });
  await resumePromise;

  const source = ctx.createMediaStreamSource(stream);
  const muteGain = ctx.createGain();
  // Keep a tiny non-zero gain so Safari/WebKit never suspends the graph
  muteGain.gain.value = 0.0001;

  const chunks: Float32Array[] = [];
  let lastLevelTs = 0;
  const pushChunk = (input: Float32Array) => {
    chunks.push(input);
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

  let cleanupNode: () => void;

  if (ctx.audioWorklet) {
    const workletBlob = new Blob([WORKLET_CODE], { type: 'application/javascript' });
    const workletUrl = URL.createObjectURL(workletBlob);
    try {
      await ctx.audioWorklet.addModule(workletUrl);
      const workletNode = new AudioWorkletNode(ctx, 'pcm-capture-processor');
      workletNode.port.onmessage = (ev: MessageEvent<Float32Array>) => {
        if (ev.data) pushChunk(ev.data);
      };
      source.connect(workletNode);
      workletNode.connect(muteGain);
      muteGain.connect(ctx.destination);
      cleanupNode = () => {
        workletNode.port.onmessage = null;
        workletNode.disconnect();
      };
    } finally {
      URL.revokeObjectURL(workletUrl);
    }
  } else {
    const processor = ctx.createScriptProcessor(8192, 1, 1);
    processor.onaudioprocess = (ev) => {
      pushChunk(new Float32Array(ev.inputBuffer.getChannelData(0)));
    };
    source.connect(processor);
    processor.connect(muteGain);
    muteGain.connect(ctx.destination);
    cleanupNode = () => {
      processor.onaudioprocess = null;
      processor.disconnect();
    };
  }

  return {
    stop: async () => {
      cleanupNode();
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
        const gain = Math.min(12, 0.8 / peak);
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
