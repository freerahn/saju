#!/bin/bash

echo "🔮 온라인 사주 보기 서비스를 시작합니다..."
echo ""
echo "브라우저에서 다음 주소로 접속하세요:"
echo "http://localhost:8000"
echo ""
echo "종료하려면 Ctrl+C를 누르세요."
echo ""

# Python 3가 설치되어 있는지 확인
if command -v python3 &> /dev/null; then
    python3 -m http.server 8000
elif command -v python &> /dev/null; then
    python -m http.server 8000
else
    echo "Error: Python이 설치되어 있지 않습니다."
    echo "Python을 설치하거나 index.html 파일을 직접 브라우저에서 여세요."
fi
