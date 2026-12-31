function checkAmount(value, name, minimum) {
  if (!Number.isFinite(value) || value < minimum || value > Number.MAX_SAFE_INTEGER) {
    throw new RangeError(name + ' must be between ' + minimum + ' and ' + Number.MAX_SAFE_INTEGER);
  }
}

function readClip({ minutes = 0, seconds = 0, audioKbps = 128 }) {
  if (!Number.isSafeInteger(minutes) || minutes < 0) {
    throw new RangeError('Minutes must be a nonnegative whole number');
  }
  if (!Number.isInteger(seconds) || seconds < 0 || seconds > 59) {
    throw new RangeError('Seconds must be a whole number from 0 to 59');
  }
  const duration = minutes * 60 + seconds;
  if (!Number.isSafeInteger(duration) || duration <= 0) {
    throw new RangeError('Enter a positive duration within the safe integer range');
  }
  checkAmount(audioKbps, 'Audio bitrate in kbps', 0);
  return { duration, audioMbps: audioKbps / 1000 };
}

// Media payload in decimal MB, before container overhead.
export function estimateFileSizeMB(options = {}) {
  const { duration, audioMbps } = readClip(options);
  checkAmount(options.videoMbps, 'Video bitrate in Mbps', 0.001);
  const sizeMB = (options.videoMbps + audioMbps) * duration / 8;
  checkAmount(sizeMB, 'File size in MB', 0);
  return sizeMB;
}

// Subtract the audio share from the total bitrate available to the clip.
export function estimateVideoBitrateMbps(options = {}) {
  const { duration, audioMbps } = readClip(options);
  checkAmount(options.targetMB, 'Target size in MB', 0.001);
  const videoMbps = options.targetMB / duration * 8 - audioMbps;
  // Allow for rounding error in the bitrate conversion when audio exactly fills the target.
  if (videoMbps <= audioMbps * Number.EPSILON * 2) {
    throw new RangeError('Audio alone meets or exceeds the target. Increase the size or lower the audio bitrate.');
  }
  checkAmount(videoMbps, 'Video bitrate in Mbps', 0);
  return videoMbps;
}
