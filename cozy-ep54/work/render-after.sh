set -e
export PATH=/opt/homebrew/bin:$PATH
cd /Users/tuanhuy/Desktop/French/cozy-ep54
npx --yes hyperframes@0.9.16 render -o "$PWD/renders/cozy-ep54-1080p.mp4"
ffmpeg -y -loglevel error -i renders/cozy-ep54-1080p.mp4 -vf "scale=2560:1440:flags=lanczos" -c:v h264_videotoolbox -b:v 16M -maxrate 20M -bufsize 32M -profile:v high -pix_fmt yuv420p -c:a copy -movflags +faststart renders/cozy-ep54-1440p.mp4
ffprobe -v error -show_entries format=duration:stream=width,height -of default=nw=1 renders/cozy-ep54-1440p.mp4
