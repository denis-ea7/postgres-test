# PostgreSQL Balance Management API

Веб-сервер для управления балансом пользователей с использованием PostgreSQL, NestJS, TypeScript и Redis для кеширования.

## 🚀 Особенности

- **PostgreSQL** - основная база данных
- **NestJS** - современный Node.js фреймворк
- **TypeScript** - типизированный JavaScript
- **Redis** - кеширование для повышения производительности
- **Валидация** - автоматическая валидация входных данных
- **Транзакции** - атомарные операции с балансом
- **Блокировки** - предотвращение race conditions
- **Пересчет баланса** - возможность пересчета по истории транзакций

## 📋 Требования

- Node.js 18+
- PostgreSQL 12+
- Redis 6+ (опционально)

## 🛠 Установка

1. Клонируйте репозиторий:
```bash
git clone <repository-url>
cd postgres-test
```

2. Установите зависимости:
```bash
npm install
```

3. Настройте переменные окружения:
```bash
cp env.example .env
# Отредактируйте .env файл с вашими настройками
```

4. Создайте базу данных PostgreSQL и выполните миграции:
```sql
-- Подключитесь к PostgreSQL и выполните:
\i migrations/001-create-users-table.sql
```

5. Запустите приложение:
```bash
# Разработка
npm run start:dev

# Продакшн
npm run build
npm run start:prod
```

## 📊 Структура базы данных

### Таблица `users`
- `id` - уникальный идентификатор пользователя
- `balance` - текущий баланс (DECIMAL)
- `created_at` - дата создания
- `updated_at` - дата обновления

### Таблица `transactions`
- `id` - уникальный идентификатор транзакции
- `user_id` - ID пользователя (внешний ключ)
- `action` - тип операции ('debit' или 'credit')
- `amount` - сумма операции (DECIMAL)
- `ts` - временная метка
- `description` - описание операции

## 🔌 API Endpoints

### Получить баланс пользователя
```http
GET /api/balance/{userId}
```

**Ответ:**
```json
{
  "balance": 1000.00,
  "userId": 1
}
```

### Списать средства
```http
POST /api/balance/{userId}/debit
Content-Type: application/json

{
  "amount": 100.00,
  "description": "Покупка товара"
}
```

**Ответ:**
```json
{
  "success": true,
  "newBalance": 900.00
}
```

### Пополнить баланс
```http
POST /api/balance/{userId}/credit
Content-Type: application/json

{
  "amount": 200.00,
  "description": "Пополнение счета"
}
```

**Ответ:**
```json
{
  "success": true,
  "newBalance": 1100.00
}
```

### Получить историю транзакций
```http
GET /api/balance/{userId}/transactions?page=1&limit=10
```

**Ответ:**
```json
{
  "transactions": [
    {
      "id": 1,
      "userId": 1,
      "action": "debit",
      "amount": 100.00,
      "ts": "2024-01-15T10:30:00.000Z",
      "description": "Покупка товара"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 10
}
```

### Пересчитать баланс
```http
POST /api/balance/{userId}/recalculate
```

**Ответ:**
```json
{
  "success": true,
  "newBalance": 1000.00
}
```

## 🔒 Безопасность и надежность

- **Атомарные транзакции** - все операции с балансом выполняются в транзакциях
- **Пессимистические блокировки** - предотвращение race conditions
- **Валидация данных** - автоматическая проверка входных параметров
- **Обработка ошибок** - детальные сообщения об ошибках
- **Кеширование** - Redis для кеширования балансов

## 🧪 Пример использования

```bash
# Получить баланс пользователя 1
curl http://localhost:3000/api/balance/1

# Списать 100$ с баланса пользователя 1
curl -X POST http://localhost:3000/api/balance/1/debit \
  -H "Content-Type: application/json" \
  -d '{"amount": 100, "description": "Покупка товара"}'

# Пополнить баланс на 50$
curl -X POST http://localhost:3000/api/balance/1/credit \
  -H "Content-Type: application/json" \
  -d '{"amount": 50, "description": "Возврат средств"}'

# Получить историю транзакций
curl http://localhost:3000/api/balance/1/transactions?page=1&limit=5
```

## 📝 Переменные окружения

```env
# База данных
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_NAME=balance_test

# Redis (опционально)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Приложение
PORT=3000
NODE_ENV=development
```

## 🏗 Архитектура

```
src/
├── config/          # Конфигурация БД и Redis
├── controllers/     # HTTP контроллеры
├── dto/            # Data Transfer Objects
├── entities/       # Модели базы данных
├── services/       # Бизнес-логика
├── app.module.ts   # Главный модуль
└── main.ts         # Точка входа
```

## 🚀 Развертывание

1. Установите зависимости: `npm install`
2. Настройте переменные окружения
3. Выполните миграции базы данных
4. Запустите: `npm run start:prod`

## 📄 Лицензия

MIT License
# postgres-test
