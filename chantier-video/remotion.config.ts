import { Config } from '@remotion/cli/config';

// Rendu MP4 H.264, qualité adaptée à la diffusion client.
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setCodec('h264');
Config.setCrf(18);
Config.setPixelFormat('yuv420p');
Config.setOverwriteOutput(true);
Config.setPublicDir('public');
// Chromium local si disponible (ex. environnements CI sans téléchargement).
if (process.env.REMOTION_BROWSER_EXECUTABLE) {
  Config.setBrowserExecutable(process.env.REMOTION_BROWSER_EXECUTABLE);
}
