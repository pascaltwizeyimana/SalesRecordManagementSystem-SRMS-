# Entity Relationship Diagram (ERD) - Sales Record Management System

## Entities and Attributes

### 1. Customer
| Attribute | Type | Key |
|-----------|------|-----|
| customerNumber | VARCHAR(50) | **Primary Key** |
| firstName | VARCHAR(100) | NOT NULL |
| lastName | VARCHAR(100) | NOT NULL |
| telephone | VARCHAR(50) | NOT NULL |
| address | VARCHAR(255) | NOT NULL |

### 2. Product
| Attribute | Type | Key |
|-----------|------|-----|
| productCode | VARCHAR(50) | **Primary Key** |
| productName | VARCHAR(200) | NOT NULL |
| quantitySold | INT | NOT NULL |
| unitPrice | DECIMAL(12,2) | NOT NULL |

### 3. Sale
| Attribute | Type | Key |
|-----------|------|-----|
| invoiceNumber | VARCHAR(50) | **Primary Key** |
| salesDate | DATE | NOT NULL |
| paymentMethod | VARCHAR(50) | NOT NULL |
| totalAmountPaid | DECIMAL(12,2) | NOT NULL |
| customerNumber | VARCHAR(50) | **Foreign Key** -> Customer |

### 4. SaleItem (weak entity)
| Attribute | Type | Key |
|-----------|------|-----|
| id | INT | **Primary Key** (Auto Increment) |
| invoiceNumber | VARCHAR(50) | **Foreign Key** -> Sale |
| productCode | VARCHAR(50) | **Foreign Key** -> Product |
| productName | VARCHAR(200) | NOT NULL |
| quantity | INT | NOT NULL |
| unitPrice | DECIMAL(12,2) | NOT NULL |
| subtotal | DECIMAL(12,2) | NOT NULL |

### 5. User
| Attribute | Type | Key |
|-----------|------|-----|
| id | INT | **Primary Key** (Auto Increment) |
| username | VARCHAR(100) | UNIQUE, NOT NULL |
| password | VARCHAR(255) | NOT NULL |

## Relationships

```
┌──────────┐       ┌──────────┐       ┌──────────┐
│ Customer │1─────< Sale >─────N│ Product │
└──────────┘       └──────────┘       └──────────┘
     │                  │                  │
     │                  │                  │
     │           ┌────────────┐            │
     │           │ SaleItem   │            │
     │           │ (weak)     │            │
     │           └────────────┘            │
     │                  │                  │
     └──────────────────┴──────────────────┘
```

## Cardinalities

1. **Customer → Sale**: One-to-Many (1:N)
   - One customer can make many sales
   - Each sale belongs to exactly one customer
   - customerNumber is FK in Sale referencing Customer

2. **Sale → SaleItem**: One-to-Many (1:N)
   - One sale can have many line items
   - Each sale item belongs to exactly one sale
   - invoiceNumber is FK in SaleItem referencing Sale (CASCADE delete)

3. **Product → SaleItem**: One-to-Many (1:N)
   - One product can appear in many sale items
   - Each sale item references exactly one product
   - productCode is FK in SaleItem referencing Product
