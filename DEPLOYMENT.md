# SpendSphere Deployment Guide: AWS Serverless & Local Dual-Mode

This document contains step-by-step instructions to deploy SpendSphere to Amazon Web Services (AWS) using the AWS Serverless Application Model (SAM) and CloudFront, as well as instructions for running in offline Local Mode.

---

## 1. System Architecture

```mermaid
flowchart TD
    User["Client Browser / Mobile PWA"]

    subgraph AWS_Cloud ["AWS Cloud Infrastructure"]
        subgraph Edge ["Content Delivery & Security"]
            CF["Amazon CloudFront CDN (HTTPS & Security Headers)"]
            S3["Amazon S3 Bucket (Frontend Static Hosting, KMS-Encrypted)"]
            OAC["CloudFront Origin Access Control (OAC)"]
            CF --> OAC --> S3
        end

        subgraph Identity ["Authentication & Authorization"]
            Cognito["Amazon Cognito User Pool (JWT, SRP Auth, KMS)"]
        end

        subgraph API_Layer ["API & Compute Layer"]
            APIGW["Amazon API Gateway (REST API with Cognito Authorizer)"]
            
            subgraph Lambdas ["AWS Lambda Functions (Node.js 20.x, ARM64)"]
                L_Exp["ExpensesFunction (CRUD)"]
                L_Bud["BudgetsFunction (Limits & 50/30/20)"]
                L_Bill["BillsFunction (Commitments & Safe-To-Spend)"]
                L_Wish["WishlistFunction (Cooldowns)"]
                L_Health["HealthScoreFunction (Score Snapshots)"]
                L_Alert["AlertsFunction (In-App Notifications)"]
                L_Settings["SettingsFunction (Income, Wage, Currency)"]
                L_Cron["DailyCheckerFunction (Scheduled Checker)"]
            end
        end

        subgraph Scheduled ["Asynchronous Workflows"]
            EB["Amazon EventBridge Rule (Cron 02:00 AM UTC)"]
            EB --> L_Cron
            SNS["Amazon SNS / SES Topic (Email Alerts)"]
            L_Cron --> SNS
        end

        subgraph Storage ["Encrypted Data Store"]
            KMS["AWS KMS Customer Managed Master Key"]
            DDB[("Amazon DynamoDB (spendsphere-data)\nSingle-Table, KMS-Encrypted, PITR")]
            KMS -.-> DDB
            KMS -.-> S3
            KMS -.-> SNS
        end
    end

    User -->|"1. Static Assets (HTML/JS/CSS)"| CF
    User -->|"2. Authenticate (SRP / JWT)"| Cognito
    User -->|"3. REST APIs with Bearer Token"| APIGW
    APIGW -->|"Validate Token"| Cognito
    APIGW -->|"Route Requests"| Lambdas
    Lambdas -->|"Query / Transact by PK=userId"| DDB
```

---

## 2. DynamoDB Single-Table Schema & Access Patterns

All tables are unified under a single table (`spendsphere-data`) with **KMS Encryption at Rest**, **Point-In-Time Recovery (PITR)**, and **Per-User Isolation**:

| Entity | Partition Key (`userId`) | Sort Key (`sk`) | Description |
| :--- | :--- | :--- | :--- |
| **Settings** | `sub` (from JWT) | `SETTINGS#config` | Income, hourly wage, savings reserve, currency, theme |
| **Expense** | `sub` (from JWT) | `EXPENSE#<expenseId>` | Date, amount, category, paymentMethod, notes, tags |
| **Budget** | `sub` (from JWT) | `BUDGET#<YYYY-MM>` | Monthly total limit, category limits, rollover boolean |
| **Bill** | `sub` (from JWT) | `BILL#<billId>` | Due date, amount, recurrence, reminder days, status, linkedExpenseId |
| **Wishlist** | `sub` (from JWT) | `WISH#<wishId>` | Cooldown duration, expiresAt epoch ms, status (waiting/bought/removed) |
| **Health Score**| `sub` (from JWT) | `SCORE#<YYYY-MM>` | Score (0–100), factor points, breakdown snapshot |
| **Alert** | `sub` (from JWT) | `ALERT#<alertId>` | Severity, type, message, dismissed boolean, timestamp |

> **Security Rule**: The `userId` is ALWAYS extracted directly from the verified Cognito JWT authorizer claims (`event.requestContext.authorizer.claims.sub`). It is never read from the HTTP request body or query string.

---

## 3. Local Mode (Instant Run Without AWS)

SpendSphere includes a built-in Local Adapter that simulates the entire AWS stack in browser storage (`localStorage`), complete with:
- SHA-256 + salt cryptographic hashing via Web Crypto API
- Pre-seeded 3-month demo data (Swiggy, Zomato, Uber, Jio, college fees, budgets, goals, bills)
- Deterministic calculation engines for Safe-To-Spend, Forecast, Health Score, and Cooldowns

### Run Commands:
```bash
# 1. Install dependencies
npm install

# 2. Launch Vite dev server
npm run dev
```

Visit `http://localhost:5173` in your browser. Click **"Try Demo"** to log into the pre-populated demo account immediately.

---

## 4. AWS Serverless Deployment Guide

### Prerequisites
1. [AWS CLI v2 installed & configured](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html) (`aws configure`)
2. [AWS SAM CLI installed](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html)
3. Node.js 20.x or higher

### Step 1: Build the Serverless Application
From the project root:
```bash
cd backend
sam build
```

### Step 2: Deploy Infrastructure via SAM
```bash
sam deploy --guided
```
When prompted:
- **Stack Name**: `spendsphere-production`
- **AWS Region**: `ap-south-1` (Mumbai) or your preferred region
- **Confirm changes before deploy**: `y`
- **Allow SAM CLI IAM role creation**: `y`
- **Disable rollback**: `n`
- **Save arguments to configuration file**: `y`

### Step 3: Record Stack Outputs
Once deployment completes, note down the following outputs printed by SAM:
- `ApiUrl`: e.g., `https://abcdefgh12.execute-api.ap-south-1.amazonaws.com/Prod`
- `CognitoUserPoolId`: e.g., `ap-south-1_XXXXXXXXX`
- `CognitoClientId`: e.g., `1234567890abcdefghijklmnop`
- `S3BucketName`: e.g., `spendsphere-frontend-123456789012-ap-south-1`
- `CloudFrontUrl`: e.g., `d1234567890abc.cloudfront.net`

### Step 4: Configure Frontend for AWS Mode
Create or edit `frontend/.env`:
```env
VITE_MODE=aws
VITE_AWS_REGION=ap-south-1
VITE_COGNITO_USER_POOL_ID=ap-south-1_XXXXXXXXX
VITE_COGNITO_CLIENT_ID=1234567890abcdefghijklmnop
VITE_API_BASE_URL=https://abcdefgh12.execute-api.ap-south-1.amazonaws.com/Prod
```

### Step 5: Build and Upload Frontend to S3 + CloudFront
```bash
cd ../frontend
npm run build

# Sync built assets to encrypted S3 bucket
aws s3 sync dist/ s3://<S3BucketName> --delete

# Invalidate CloudFront cache for instant global update
aws cloudfront create-invalidation --distribution-id <DistributionId> --paths "/*"
```

Open `https://<CloudFrontUrl>` in your browser to access your live production app.

---

## 5. Daily Automated Budget & Bill Checker (EventBridge)

The scheduled Lambda function (`lambdas/dailyChecker/index.js`) executes automatically every day at 02:00 AM UTC via AWS EventBridge. It:
1. Queries all active users in DynamoDB
2. Calculates month-to-date spending vs category budget thresholds (50%, 80%, 100%)
3. Scans unpaid bills and identifies bills due within 3 days or overdue
4. Generates in-app alert records in DynamoDB and publishes an alert payload to Amazon SNS / SES for email delivery to subscribed users.
