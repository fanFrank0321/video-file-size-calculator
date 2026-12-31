# Video file size calculator

Can you fit a two-minute clip into 25 MB? At 4 Mbps for video and 128 kbps for audio, it comes to about 61.92 MB. The audio alone takes 1.92 MB. That leaves 23.08 MB for video, or about 1.539 Mbps.

[Try the video file size calculator on Go Cleaner](https://www.thetopcleaner.com/tools/video-file-size-calculator/?utm_source=github&utm_medium=referral&utm_campaign=go_cleaner_android_cleanup&utm_content=video_file_size_readme) to change the duration, bitrate or size limit. The JavaScript functions below run locally with numbers only. They never open or upload a video.

## Try the offline demo

Compare two clips at the same 50 MB target. Drag the duration slider to see how 128 kbps audio changes the bitrate available for video.

Open [Same file size, twice the video length](examples/double-duration.html) on GitHub, choose **Download raw file**, then open the saved HTML file in a browser. The file contains the calculator code and works offline. The link to Go Cleaner needs an internet connection.

## Run the examples

Use Node.js 22 or later. From the repository root, run these commands without installing dependencies.

~~~sh
node examples/usage.mjs
node --test
~~~

## Estimate size or work backward from a limit

~~~js
import {
  estimateFileSizeMB,
  estimateVideoBitrateMbps,
} from './src/video-file-size.mjs';

const clip = { minutes: 2, seconds: 0, audioKbps: 128 };

const size = estimateFileSizeMB({ ...clip, videoMbps: 4 });
console.log(size.toFixed(2)); // 61.92 MB

const budget = estimateVideoBitrateMbps({ ...clip, targetMB: 25 });
console.log(budget.toFixed(3)); // 1.539 Mbps
~~~

For a strict 25 MB limit, try a slightly lower setting. At 1.5 Mbps, the same clip would use about 24.42 MB before container overhead. Check the exported file before sending it. Variable bitrate encoding, subtitles and extra tracks can change the final size.

## How it works

- File size in MB = (video Mbps + audio kbps ÷ 1,000) × seconds ÷ 8.
- Video bitrate in Mbps = target MB × 8 ÷ seconds − audio kbps ÷ 1,000.

The calculator uses decimal units. One MB is 1,000,000 bytes. Supply the average video bitrate separately from the audio bitrate. If your editor shows a combined bitrate, adding the audio again would count it twice.

## Inputs and limits

- Enter whole minutes and seconds. Each defaults to zero. Seconds must be between 0 and 59, and total duration must be positive.
- Audio defaults to 128 kbps. Use 0 for a silent video, or enter the combined bitrate of the audio tracks you want to include.
- Use at least 0.001 Mbps for video or 0.001 MB for a target. The functions return unrounded estimates in MB or Mbps.
- Invalid numbers, unsafe totals and targets that leave no room for video raise a RangeError. The calculator estimates media data only. It cannot predict the exact size or quality of an export.

## Project files

- [Calculator functions](src/video-file-size.mjs)
- [Runnable examples](examples/usage.mjs)
- [Tests](test/video-file-size.test.mjs)

## License

[MIT License](LICENSE)
