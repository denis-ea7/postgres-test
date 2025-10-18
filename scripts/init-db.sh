#!/bin/bash

# Скрипт для инициализации базы данных

echo "🚀 Инициализация базы данных..."

# Проверяем подключение к PostgreSQL
until pg_isready -h $DB_HOST -p $DB_PORT -U $DB_USERNAME; do
  echo "⏳ Ожидание подключения к PostgreSQL..."
  sleep 2
done

echo "✅ PostgreSQL готов!"

# Выполняем миграции
echo "📊 Выполнение миграций..."
psql -h $DB_HOST -p $DB_PORT -U $DB_USERNAME -d $DB_NAME -f migrations/001-create-users-table.sql

echo "✅ База данных инициализирована!"
echo "🎉 Готово к работе!"
