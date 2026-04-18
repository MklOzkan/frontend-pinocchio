#!/bin/bash

# Renk tanımlamaları
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Hata durumunda script'i durdur
set -e

echo -e "${GREEN}Docker build işlemi başlatılıyor...${NC}"

# Check if .env file exists for Docker
if [ ! -f ".env" ]; then
    echo -e "${RED}Hata: .env dosyası bulunamadı!${NC}"
    echo -e "${YELLOW}Lütfen .env dosyasını oluşturun veya .env.local'dan kopyalayın.${NC}"
    
    # Auto-copy from .env.local if it exists
    if [ -f ".env.local" ]; then
        echo -e "${YELLOW}.env.local dosyasından .env oluşturuluyor...${NC}"
        cp .env.local .env
        echo -e "${GREEN}.env dosyası oluşturuldu!${NC}"
    else
        exit 1
    fi
fi

echo -e "${YELLOW}Environment dosyası yükleniyor: .env${NC}"

# Build and run the frontend container
docker-compose -f docker-compose.frontend.yml up --build

echo -e "${GREEN}Docker build işlemi tamamlandı!${NC}"