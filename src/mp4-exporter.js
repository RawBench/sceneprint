/* ScenePrint — Stopwatch-Free WebCodecs MP4 Exporter
 * Draws each frame at exact virtual timestamp t = n / fps (zero dropped frames on weak CPUs),
 * mixes sample-exact OfflineAudioContext audio, and muxes into fast-start H.264 MP4 via mp4-muxer.
 */
(function (root) {
  'use strict';
  const SP = (root.ScenePrint = root.ScenePrint || {});

  async function pickVideoEncoderConfig(width, height, fps, bitrate) {
    const codecs = ['avc1.640028', 'avc1.4d002a', 'avc1.420028', 'avc1.640033'];
    for (const codec of codecs) {
      try {
        const cfg = {
          codec,
          width,
          height,
          bitrate,
          framerate: fps,
          latencyMode: 'quality',
        };
        const res = await VideoEncoder.isConfigSupported(cfg);
        if (res && res.supported) return cfg;
      } catch (_) {}
    }
    return null;
  }

  async function pickAudioEncoderConfig(sampleRate, numberOfChannels) {
    const candidates = [
      { muxerCodec: 'aac', webCodec: 'mp4a.40.2', bitrate: 128000 },
      { muxerCodec: 'opus', webCodec: 'opus', bitrate: 96000 },
    ];
    for (const c of candidates) {
      try {
        const cfg = {
          codec: c.webCodec,
          sampleRate,
          numberOfChannels,
          bitrate: c.bitrate,
        };
        const res = await AudioEncoder.isConfigSupported(cfg);
        if (res && res.supported) return { muxerCodec: c.muxerCodec, config: cfg };
      } catch (_) {}
    }
    return null;
  }

  async function exportProjectToMp4(project, opts) {
    const options = opts || {};
    const onProgress = options.onProgress || (() => {});
    const fps = 30;
    const width = project.aspect === '9:16' ? 1080 : 1920;
    const height = project.aspect === '9:16' ? 1920 : 1080;
    const totalDur = Math.max(1, options.maxDurationSec ? Math.min(project.totalDurationSec, options.maxDurationSec) : project.totalDurationSec);
    const totalFrames = Math.ceil(totalDur * fps);

    if (typeof VideoEncoder !== 'function' || typeof VideoFrame !== 'function') {
      throw new Error('This browser does not support WebCodecs VideoEncoder. Use Chrome 94+ or Edge 94+.');
    }
    if (!root.Mp4Muxer || !root.Mp4Muxer.Muxer) {
      throw new Error('MIT mp4-muxer vendor script failed to load.');
    }

    onProgress({ phase: 'probe', pct: 2, label: 'Probing hardware H.264 & audio encoders…' });
    const vCfg = await pickVideoEncoderConfig(width, height, fps, 6_000_000);
    if (!vCfg) {
      throw new Error(`No supported H.264 encoder found for ${width}×${height}@${fps}fps.`);
    }

    // 1. Pre-render sample-exact stereo audio mix (voice + tactile foley)
    onProgress({ phase: 'audio', pct: 6, label: 'Mixing sample-exact audio bus…' });
    const audioBuf = await SP.renderMasterMix(project);
    const hasAudioEncoder = typeof AudioEncoder === 'function' && typeof AudioData === 'function';
    const aPick = hasAudioEncoder ? await pickAudioEncoderConfig(audioBuf.sampleRate, audioBuf.numberOfChannels) : null;

    // 2. Prime any dropped user images before frame loop starts
    for (const sc of project.scenes) {
      if (sc.imageDataUrl) await SP.primeImage(sc.imageDataUrl);
    }

    const muxerConfig = {
      target: new root.Mp4Muxer.ArrayBufferTarget(),
      video: { codec: 'avc', width, height },
      fastStart: 'in-memory',
    };
    if (aPick) {
      muxerConfig.audio = {
        codec: aPick.muxerCodec,
        numberOfChannels: audioBuf.numberOfChannels,
        sampleRate: audioBuf.sampleRate,
      };
    }

    const muxer = new root.Mp4Muxer.Muxer(muxerConfig);
    let encodeError = null;

    const videoEncoder = new VideoEncoder({
      output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
      error: (err) => { encodeError = err; },
    });
    videoEncoder.configure(vCfg);

    let audioEncoder = null;
    if (aPick) {
      audioEncoder = new AudioEncoder({
        output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
        error: (err) => { console.warn('AudioEncoder warning:', err); },
      });
      audioEncoder.configure(aPick.config);

      // Feed planar float32 PCM chunks (1024 samples per AudioData packet)
      const chCount = audioBuf.numberOfChannels;
      const maxAudioSamples = Math.min(audioBuf.length, Math.ceil(totalDur * audioBuf.sampleRate));
      const chData = [];
      for (let c = 0; c < chCount; c++) chData.push(audioBuf.getChannelData(c));
      const chunkSize = 1024;
      for (let offset = 0; offset < maxAudioSamples; offset += chunkSize) {
        const frames = Math.min(chunkSize, maxAudioSamples - offset);
        const planar = new Float32Array(frames * chCount);
        for (let c = 0; c < chCount; c++) {
          planar.set(chData[c].subarray(offset, offset + frames), c * frames);
        }
        const timestampUs = Math.round((offset / audioBuf.sampleRate) * 1_000_000);
        const ad = new AudioData({
          format: 'f32-planar',
          sampleRate: audioBuf.sampleRate,
          numberOfFrames: frames,
          numberOfChannels: chCount,
          timestamp: timestampUs,
          data: planar,
        });
        audioEncoder.encode(ad);
        ad.close();
      }
    }

    // 3. Virtual-clock frame loop (zero dropped frames regardless of CPU speed)
    const expCanvas = document.createElement('canvas');
    expCanvas.width = width;
    expCanvas.height = height;
    const expCtx = expCanvas.getContext('2d', { alpha: false });
    const frameDurUs = Math.round(1_000_000 / fps);
    const t0 = performance.now();

    for (let frame = 0; frame < totalFrames; frame++) {
      if (encodeError) throw encodeError;
      if (options.signal && options.signal.aborted) {
        videoEncoder.close();
        if (audioEncoder) audioEncoder.close();
        throw new Error('Export cancelled.');
      }

      const t = frame / fps;
      SP.renderStageFrame(expCtx, project, t, width, height, { showSafeZones: false });

      const vf = new VideoFrame(expCanvas, {
        timestamp: frame * frameDurUs,
        duration: frameDurUs,
      });
      videoEncoder.encode(vf, { keyFrame: frame % 60 === 0 });
      vf.close();

      // Backpressure guard for weak 8 GB laptops
      while (videoEncoder.encodeQueueSize > 8) {
        await new Promise((r) => setTimeout(r, 8));
      }
      if (frame % 6 === 0 || frame === totalFrames - 1) {
        const pct = Math.round(10 + ((frame + 1) / totalFrames) * 84);
        onProgress({
          phase: 'video',
          pct,
          frame: frame + 1,
          totalFrames,
          label: `Encoding frame ${frame + 1} / ${totalFrames} (locked ${fps} fps)…`,
        });
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    onProgress({ phase: 'finalize', pct: 96, label: 'Finalizing MP4 container…' });
    await videoEncoder.flush();
    if (audioEncoder) await audioEncoder.flush();
    videoEncoder.close();
    if (audioEncoder) audioEncoder.close();
    muxer.finalize();

    const buffer = muxer.target.buffer;
    const elapsedSec = (performance.now() - t0) / 1000;
    const blob = new Blob([buffer], { type: 'video/mp4' });
    const stats = {
      width,
      height,
      fps,
      totalFrames,
      durationSec: Number((totalFrames / fps).toFixed(2)),
      elapsedSec: Number(elapsedSec.toFixed(2)),
      effectiveRenderFps: Number((totalFrames / Math.max(0.05, elapsedSec)).toFixed(1)),
      fileSizeMB: Number((buffer.byteLength / (1024 * 1024)).toFixed(2)),
      videoCodec: vCfg.codec,
      audioCodec: aPick ? aPick.muxerCodec : 'none',
    };
    onProgress({ phase: 'done', pct: 100, label: `Saved ${stats.fileSizeMB} MB · ${stats.totalFrames} frames @ ${fps} fps`, stats });
    return { blob, buffer, stats };
  }

  SP.exportProjectToMp4 = exportProjectToMp4;
})(window);
