#!/bin/sh
# Nén bản ghép 1080p thành bản nhẹ cho web: 854x480, phát được ngay khi chưa tải hết.
# sh tools/nen_video_web.sh Chuong02A_full_nobg.mp4 assets/videos/chuong-02/Chuong02A.mp4
set -e
mkdir -p "$(dirname "$2")"
ffmpeg -y -v error -i "$1" -vf scale=854:480:flags=lanczos -c:v libx264 -crf 24 -preset medium -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart "$2"
