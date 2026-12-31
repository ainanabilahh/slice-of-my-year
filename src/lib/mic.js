// Inside Claude's artifact viewer there is no mic, sharing or downloading
export const inClaude = typeof window !== 'undefined' && !!window.claude;

export const canUseMic =
  !inClaude &&
  typeof window !== 'undefined' &&
  window.isSecureContext &&
  !!navigator.mediaDevices?.getUserMedia;

// Reads loudness only, nothing is recorded or sent. Stops after 30 seconds.
export async function listen({ onReady, onLevel, keepGoing }) {
  let stream, audio;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    audio = new AudioContext();
    await audio.resume();
    const analyser = audio.createAnalyser();
    analyser.fftSize = 1024;
    audio.createMediaStreamSource(stream).connect(analyser);
    onReady();
    const samples = new Float32Array(1024);
    const started = performance.now();
    while (keepGoing() && performance.now() - started < 30000 && !document.hidden) {
      analyser.getFloatTimeDomainData(samples);
      onLevel(Math.sqrt(samples.reduce((sum, x) => sum + x * x, 0) / samples.length));
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  } finally {
    stream?.getTracks().forEach((track) => track.stop());
    audio?.close();
  }
}
