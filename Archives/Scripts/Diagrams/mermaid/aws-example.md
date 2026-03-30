# AWS Architecture Example (Mermaid)

## 3-Tier Web Application

```mermaid
flowchart TB
    User[👤 User] --> CF[☁️ CloudFront]
    CF --> ALB[⚖️ ALB]

    subgraph VPC["VPC (10.0.0.0/16)"]
        subgraph Public["Public Subnets"]
            ALB --> EC2_1[🖥️ EC2 1]
            ALB --> EC2_2[🖥️ EC2 2]
        end

        subgraph Private["Private Subnets"]
            EC2_1 --> RDS[(🗄️ RDS)]
            EC2_2 --> RDS
            EC2_1 --> Redis[(💾 Redis)]
            EC2_2 --> Redis
        end
    end

    EC2_1 --> S3[📦 S3]
    EC2_2 --> S3
```

## Serverless Architecture

```mermaid
flowchart LR
    User[User] --> API[API Gateway]
    API --> Lambda[Lambda Functions]
    Lambda --> DDB[(DynamoDB)]
    Lambda --> S3[S3]
    Lambda --> SQS[SQS]
    SQS --> Lambda2[Lambda Processor]
    Lambda2 --> SES[SES]
```

## Microservices

```mermaid
flowchart TB
    subgraph Frontend["Frontend Layer"]
        React[React App]
    end

    subgraph Gateway["API Gateway"]
        KONG[Kong Gateway]
    end

    subgraph Services["Microservices"]
        Auth[Auth Service]
        User[User Service]
        Order[Order Service]
        Payment[Payment Service]
    end

    subgraph Data["Data Layer"]
        PG[(PostgreSQL)]
        Mongo[(MongoDB)]
        Redis[(Redis)]
    end

    React --> KONG
    KONG --> Auth
    KONG --> User
    KONG --> Order
    KONGO --> Payment

    Auth --> PG
    User --> PG
    Order --> Mongo
    Payment --> Redis
```
