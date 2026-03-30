# Mermaid Flowchart Template

## Basic Flowchart

```mermaid
flowchart TD
    A([Start]) --> B{Decision?}
    B -->|Yes| C[Action 1]
    B -->|No| D[Action 2]
    C --> E([End])
    D --> E
```

## Sequence Diagram

```mermaid
sequenceDiagram
    actor User
    participant Frontend
    participant API
    participant Database

    User->>Frontend: Request
    Frontend->>API: HTTP POST
    API->>Database: Query
    Database-->>API: Result
    API-->>Frontend: JSON Response
    Frontend-->>User: Display
```

## AWS Architecture (Mermaid)

```mermaid
flowchart LR
    User[User] --> CF[CloudFront]
    CF --> ALB[ALB]
    ALB --> EC2[EC2 Instances]

    subgraph VPC[VPC]
        EC2 --> RDS[(RDS MySQL)]
        EC2 --> ElastiCache[(Redis)]
    end

    EC2 --> S3[S3 Bucket]
```

## State Diagram

```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> Running
    Running --> Success
    Running --> Failed
    Success --> [*]
    Failed --> [*]
```

## Class Diagram

```mermaid
classDiagram
    class User {
        +String id
        +String email
        +login()
        +logout()
    }
    class Order {
        +String orderId
        +Date created
        +addItem()
        +checkout()
    }
    User "1" --> "*" Order : places
```

## Entity Relationship Diagram

```mermaid
erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ LINE_ITEM : contains
    PRODUCT ||--o{ LINE_ITEM : "ordered in"
    CUSTOMER {
        string id PK
        string name
        string email
    }
    ORDER {
        string id PK
        customer_id FK
        date created
    }
    PRODUCT {
        string id PK
        string name
        decimal price
    }
```

## Gantt Chart

```mermaid
gantt
    title Project Timeline
    dateFormat  YYYY-MM-DD
    section Planning
    Requirements    :done,    des1, 2026-01-01, 2026-01-05
    Design          :active,  des2, 2026-01-06, 3d
    section Development
    Backend         :         des3, after des2, 5d
    Frontend        :         des4, after des2, 5d
    section Testing
    Integration     :         des5, after des3 des4, 3d
```

## Mind Map

```mermaid
mindmap
  root((Project))
    Architecture
      Frontend
      Backend
      Database
    Technologies
      React
      Node.js
      PostgreSQL
    Deployment
      AWS
      Docker
      CI/CD
```

---

## Usage in Obsidian

Just paste the code block into any `.md` file - Obsidian renders it automatically.

## Online Editor

https://mermaid.live
