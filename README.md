# Кабинет покупателя — прототип

**Демо:** https://buyer-cabinet-tau.vercel.app  
**Здоровье сервиса:** `/api/health`

## Что сделано
_Заполняется по ходу задания: экраны, сценарии, статусы заказа._

## Статусы заказа
_Описание жизненного цикла заказа и переходов между статусами._

## Стек и почему он
- **Next.js (App Router) + TypeScript + Tailwind CSS** — один проект для UI и лёгкого API (route handlers), быстрый старт, SSR.
- **Хостинг: Vercel** — автодеплой из `main`, превью на каждый pull request.
- **Docker** — `Dockerfile` (multi-stage, standalone-сборка, непривилегированный пользователь, healthcheck) и `docker-compose.yml`, чтобы приложение поднималось на любом сервере одной командой.
- **CI (GitHub Actions)** — lint, проверка типов, сборка и сборка Docker-образа на каждый push и PR.

## Запуск локально
```bash
npm ci
npm run dev        # http://localhost:3000
```

Через Docker:
```bash
docker compose up --build   # http://localhost:3000
```

## Проверки
```bash
npm run lint
npm run typecheck
npm run build
```

## Решения и компромиссы
_Что упрощено в прототипе, что сделал бы дальше._

## Как использовался AI
_Кратко: какие задачи отдавал ассистенту, что проверял вручную._
