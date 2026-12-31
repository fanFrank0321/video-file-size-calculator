import {
  estimateFileSizeMB,
  estimateVideoBitrateMbps,
} from '../src/video-file-size.mjs';

const clip = { minutes: 2, seconds: 0, audioKbps: 128 };
const size = estimateFileSizeMB({ ...clip, videoMbps: 4 });
const budget = estimateVideoBitrateMbps({ ...clip, targetMB: 25 });
const smaller = estimateFileSizeMB({ ...clip, videoMbps: 1.5 });

console.log('Two minutes at 4 Mbps:', size.toFixed(2), 'MB');
console.log('Video bitrate for a 25 MB target:', budget.toFixed(3), 'Mbps');
console.log('Two minutes at 1.5 Mbps:', smaller.toFixed(2), 'MB before container overhead');
