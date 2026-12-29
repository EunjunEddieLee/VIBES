import { Config } from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
// GPU 없는 클라우드 Linux(Codespaces)에서 Three.js/WebGL 렌더링용 소프트웨어 GL 설정
Config.setChromiumOpenGlRenderer('swangle');
