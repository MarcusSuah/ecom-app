# Mix Ventures Marketplace

A multi-tenant B2B and B2C marketplace platform built with Laravel 13, Inertia, React, TypeScript, Tailwind CSS, and shadcn/ui.

Each marketplace (tenant) has its own suppliers, shops, categories, seller plans, and platform subscription. See [docs/BUILD_PLAN.md](docs/BUILD_PLAN.md) for the phased implementation plan.

## Architecture

### System Flowchart

```mermaid
flowchart LR
    Browser["Browser<br/>React + TypeScript + Inertia"]
    Laravel["Laravel 13<br/>Routes, Controllers, Policies"]
    Tenant["Tenant Context<br/>IdentifyTenant + BelongsToTenant"]
    Services["Business Services<br/>Payments, SMS, Currency, Reports"]
    Database[("MySQL / SQLite<br/>Tenant-scoped data")]
    Queue["Queues + Scheduler"]
    Search[("Laravel Scout + Meilisearch")]
    Realtime["Laravel Reverb / Polling"]

    Browser <-->|Inertia requests| Laravel
    Laravel --> Tenant
    Tenant --> Database
    Laravel --> Services
    Services --> Database
    Laravel --> Queue
    Laravel --> Search
    Laravel <-->|Events / updates| Realtime
    Realtime --> Browser
    Search --> Database
```

### Marketplace Checkout Sequence

```mermaid
sequenceDiagram
    actor Buyer
    participant UI as Inertia UI
    participant Laravel
    participant Tenant as Tenant Middleware
    participant Gateway as Payment Gateway
    participant DB as Database

    Buyer->>UI: Add items to cart
    UI->>Laravel: Submit checkout
    Laravel->>Tenant: Identify and scope marketplace
    Tenant->>DB: Load scoped cart and sellers
    DB-->>Laravel: Cart, shops, and totals
    Laravel->>Laravel: Validate stock and delivery fees
    Laravel->>Gateway: Initiate payment
    Gateway-->>Laravel: Payment reference
    Laravel->>DB: Create orders and held payment
    DB-->>Laravel: Confirmation
    Laravel-->>UI: Redirect to payment/result
    UI-->>Buyer: Display checkout status
```

### Core Entity Relationship Diagram

```mermaid
erDiagram
    TENANT ||--o{ COMPANY : has
    TENANT ||--o{ CATEGORY : owns
    TENANT ||--o{ PLAN : offers
    TENANT ||--o{ SUBSCRIPTION : has
    USER ||--o{ COMPANY : owns
    USER ||--o{ ORDER : places
    COMPANY ||--o{ PRODUCT : publishes
    COMPANY ||--o{ SHOP : operates
    COMPANY ||--o{ RFQ_RECIPIENT : receives
    CATEGORY ||--o{ PRODUCT : classifies
    CATEGORY ||--o{ RFQ : categorizes
    PLAN ||--o{ SUBSCRIPTION : assigned_to
    USER ||--o{ RFQ : submits
    RFQ ||--o{ RFQ_RECIPIENT : matches
    RFQ ||--o{ QUOTE : receives
    COMPANY ||--o{ QUOTE : submits
    USER ||--o{ ADDRESS : saves
    SHOP ||--o{ SHOP_PRODUCT : sells
    USER ||--o{ CART : owns
    CART ||--o{ CART_ITEM : contains
    USER ||--o{ ORDER : buyer
    COMPANY ||--o{ ORDER : seller
    ORDER ||--o{ ORDER_ITEM : contains
    ORDER ||--o{ PAYMENT : has
    ORDER ||--o{ DISPUTE : may_have
    COMPANY ||--o{ PAYOUT : receives

    TENANT {
        bigint id PK
        string name
        string slug UK
        string domain
        string status
    }

    USER {
        bigint id PK
        string name
        string email UK
        boolean is_platform_admin
    }

    COMPANY {
        bigint id PK
        bigint tenant_id FK
        bigint owner_id FK
        string type
        string name
        string slug
        boolean is_featured
    }

    PRODUCT {
        bigint id PK
        bigint tenant_id FK
        bigint company_id FK
        bigint category_id FK
        string name
        string status
        integer moq
    }

    RFQ {
        bigint id PK
        bigint tenant_id FK
        bigint buyer_id FK
        bigint category_id FK
        string title
        string status
    }

    QUOTE {
        bigint id PK
        bigint tenant_id FK
        bigint rfq_id FK
        bigint company_id FK
        string currency
        string status
    }

    ORDER {
        bigint id PK
        bigint tenant_id FK
        bigint buyer_id FK
        bigint seller_company_id FK
        string type
        string fulfilment
        integer total
        string currency
        string status
    }

    PAYMENT {
        bigint id PK
        bigint tenant_id FK
        bigint order_id FK
        string provider
        string provider_reference
        integer amount
        string status
    }

    PAYOUT {
        bigint id PK
        bigint tenant_id FK
        bigint company_id FK
        bigint order_id FK
        integer gross
        integer commission
        integer net
        string status
    }
```

## Contents

- [Architecture](#architecture)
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
