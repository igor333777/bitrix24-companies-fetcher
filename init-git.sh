#!/bin/bash
# Скрипт для инициализации Git репозитория

echo "Инициализация Git репозитория..."

git init
git add .
git commit -m "Initial commit: Bitrix24 companies fetcher - получение 10000 компаний через REST API"

echo ""
echo "✅ Git репозиторий инициализирован!"
echo ""
echo "Для добавления удаленного репозитория выполните:"
echo "  git remote add origin <your-repository-url>"
echo "  git push -u origin main"
echo ""

