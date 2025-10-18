# 🚀 Быстрый старт

## 1. Установка зависимостей
```bash
npm install
```

## 2. Настройка базы данных

### Вариант A: Локальная PostgreSQL
```bash
# Создайте базу данных
createdb balance_test

# Выполните миграции
psql -d balance_test -f migrations/001-create-users-table.sql
```

### Вариант B: Docker Compose
```bash
# Запустите PostgreSQL и Redis
docker-compose up -d postgres redis

# Подождите несколько секунд и выполните миграции
psql -h localhost -U postgres -d balance_test -f migrations/001-create-users-table.sql
```

## 3. Настройка переменных окружения
```bash
cp env.example .env
# Отредактируйте .env файл при необходимости
```

## 4. Запуск приложения
```bash
# Разработка
npm run start:dev

# Продакшн
npm run build
npm run start:prod
```

## 5. Тестирование API

### Получить баланс пользователя 1
```bash
curl http://localhost:3000/api/balance/1
```

### Списать 100$ с баланса
```bash
curl -X POST http://localhost:3000/api/balance/1/debit \
  -H "Content-Type: application/json" \
  -d '{"amount": 100, "description": "Покупка товара"}'
```

### Пополнить баланс на 50$
```bash
curl -X POST http://localhost:3000/api/balance/1/credit \
  -H "Content-Type: application/json" \
  -d '{"amount": 50, "description": "Возврат средств"}'
```

## 🎯 Готово!

Приложение будет доступно по адресу: http://localhost:3000/api

Используйте файл `examples/api-examples.http` для тестирования всех endpoints в вашем IDE.
