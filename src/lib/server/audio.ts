export interface PcmAudioParams {
  sampleRate: number;
  channels: number;
  bitsPerSample: number;
}

export function parsePcmMimeType(mimeType: string): PcmAudioParams {
  const rateMatch = /rate=(\d+)/i.exec(mimeType);
  const channelsMatch = /channels=(\d+)/i.exec(mimeType);
  const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
  const channels = channelsMatch ? Number(channelsMatch[1]) : 1;

  return {
    sampleRate: Number.isFinite(sampleRate) && sampleRate > 0 ? sampleRate : 24000,
    channels: Number.isFinite(channels) && channels > 0 ? channels : 1,
    bitsPerSample: 16,
  };
}

/**
 * Wraps raw signed 16-bit little-endian PCM bytes in a standard 44-byte RIFF/WAV header
 * so any desktop or mobile browser can play it natively via HTMLAudioElement.
 */
export function pcmToWavBuffer(
  pcmData: Buffer,
  params: Partial<PcmAudioParams> = {}
): Buffer {
  const sampleRate = params.sampleRate ?? 24000;
  const channels = params.channels ?? 1;
  const bitsPerSample = params.bitsPerSample ?? 16;
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const dataSize = pcmData.length;

  const header = Buffer.alloc(44);
  header.write("RIFF", 0, "ascii");
  header.writeUInt32LE(36 + dataSize, 4);
  header.write("WAVE", 8, "ascii");
  header.write("fmt ", 12, "ascii");
  header.writeUInt32LE(16, 16); // PCM fmt chunk size
  header.writeUInt16LE(1, 20); // Linear PCM format
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36, "ascii");
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmData]);
}
