# Mix Ventures Marketplace

A multi-tenant B2B and B2C marketplace platform built with Laravel 13, Inertia, React, TypeScript, Tailwind CSS, and shadcn/ui.

Each marketplace (tenant) has its own suppliers, shops, categories, seller plans, and platform subscription. See [docs/BUILD_PLAN.md](docs/BUILD_PLAN.md) for the phased implementation plan.

## Contents

- [Requirements](#requirements)
- [Local setup](#local-setup)
- [Configuration reference](#configuration-reference)
- [Search](#search)
- [Marketplace features](#marketplace-features)
- [Payments and protection](#payments-and-protection)
- [Currency and exchange rates](#currency-and-exchange-rates)
- [Reports and documents](#reports-and-documents)
- [SMS and chat](#sms-and-chat)
- [Demo accounts](#demo-accounts)
- [Tests](#tests)
- [Scheduled tasks](#scheduled-tasks)
- [Production deployment](#production-deployment)

## Requirements

- PHP 8.4
- Composer
- Node.js 22+
- npm
- MySQL 8

Tests use an in-memory SQLite database.

## Local setup

```bash
composer install
cp .env.example .env
php artisan key:generate

# Set DB_DATABASE, DB_USERNAME, and DB_PASSWORD in .env.
php artisan migrate --seed
php artisan storage:link

npm install
npm run build
