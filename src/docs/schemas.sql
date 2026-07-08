-- ============================================================================
-- GYAN GANGA OM MURTI MALA KENDRA
-- ENTERPRISE OMNICHANNEL CRM & FRANCHISE MANAGEMENT SYSTEM
-- TASK 1: DATABASE SCHEMA DESIGN
-- ============================================================================

-- ============================================================================
-- PART A: POSTGRESQL (RELATIONAL TRANSACTIONAL DATABASE)
-- DESIGN CONSTRAINT: Modular architecture to add new franchise locations
-- without database schema migrations.
-- ============================================================================

-- 1. FRANCHISES TABLE
-- Acts as the registry for all physical branches and online entities.
-- Adding a new branch (e.g. Bilaspur) is a simple row INSERT.
CREATE TABLE franchises (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,          -- e.g. 'Raipur Branch', 'Durg Branch'
    code VARCHAR(10) NOT NULL UNIQUE,           -- e.g. 'GG-RAI', 'GG-DUR', 'GG-BHI', 'GG-ONL'
    location_type VARCHAR(20) NOT NULL CHECK (location_type IN ('physical', 'online')),
    address TEXT,
    contact_phone VARCHAR(20),
    contact_email VARCHAR(100),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. USERS & STAFF TABLE (Role-Based Access Control)
-- Supports RBAC mapping. Branch managers are tied to their franchise_id.
-- Master Admins have franchise_id IS NULL, granting global access.
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    franchise_id UUID REFERENCES franchises(id) ON DELETE SET NULL, -- Null if global (Master Admin)
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL CHECK (role IN ('master_admin', 'branch_manager', 'logistics_coordinator', 'read_only')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. INVENTORY_ITEMS TABLE (Master Catalog)
-- Defines the core product characteristics (e.g. marble Ganesha, brass Shiva).
-- Contains generic properties, base price, and Cost of Goods Sold (COGS).
CREATE TABLE inventory_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sku VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL,             -- e.g. 'Marble Idols', 'Brass Statues', 'Temples'
    base_price DECIMAL(12, 2) NOT NULL,        -- Default selling price
    cogs DECIMAL(12, 2) NOT NULL,              -- Cost of Goods Sold for margins
    dimensions VARCHAR(50),                    -- e.g. '3 feet', '18 inches'
    weight_kg DECIMAL(8, 2),
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. FRANCHISE_INVENTORY TABLE (Junction/Stock Control Table)
-- Resolves the many-to-many relationship between franchises and inventory_items.
-- Holds branch-specific stock levels and low stock thresholds.
-- *CRUCIAL*: Adding a franchise requires NO schema change, only inserts here.
CREATE TABLE franchise_inventory (
    franchise_id UUID REFERENCES franchises(id) ON DELETE CASCADE,
    inventory_item_id UUID REFERENCES inventory_items(id) ON DELETE CASCADE,
    stock_qty INT NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
    min_threshold INT NOT NULL DEFAULT 5 CHECK (min_threshold >= 0),
    last_synced_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (franchise_id, inventory_item_id)
);

-- 5. ORDERS TABLE (Sales Logs)
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    franchise_id UUID NOT NULL REFERENCES franchises(id) ON DELETE RESTRICT, -- Sales location
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,                    -- Server/Cashier
    customer_name VARCHAR(100) NOT NULL,
    customer_email VARCHAR(100),
    customer_phone VARCHAR(20),
    subtotal DECIMAL(12, 2) NOT NULL,
    tax DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    discount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(12, 2) NOT NULL,
    order_status VARCHAR(20) NOT NULL CHECK (order_status IN ('pending', 'completed', 'cancelled', 'refunded')),
    payment_method VARCHAR(30) NOT NULL,      -- e.g. 'cash', 'upi', 'card', 'bank_transfer'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. ORDER_ITEMS TABLE (Granular Sales Items)
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    inventory_item_id UUID NOT NULL REFERENCES inventory_items(id) ON DELETE RESTRICT,
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(12, 2) NOT NULL,       -- Price at point of sale
    cogs_at_sale DECIMAL(12, 2) NOT NULL      -- Captured COGS for exact margin tracking
);

-- Indexing for high-volume read queries
CREATE INDEX idx_franchise_inventory_item ON franchise_inventory(inventory_item_id);
CREATE INDEX idx_orders_franchise_id ON orders(franchise_id);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);


-- ============================================================================
-- PART B: MONGODB (NOSQL DOCUMENT STORE FOR UNSTRUCTURED / DYNAMIC DATA)
-- DATABASE: repair_db | COLLECTION: repair_requests
-- PURPOSE: Handles complex repair lifecycles, active chats, images, and
-- third-party repair broker tracking with customer anonymization.
-- ============================================================================

/*
Example JSON Document structure for a Repair Request:

{
  "_id": ObjectId("668ab00f12c3f91b34e56789"),
  "ticket_number": "REP-2026-8902",
  "customer": {
    "name": "Sunita Dewangan",
    "phone": "+91 98271-99887",
    "email": "sunita.dewangan@gmail.com"
  },
  "item_details": {
    "category": "Marble Murti",
    "description": "24-inch White Makrana Marble Ganesha Idol",
    "damage_report": "Chipped mouse base and light discoloration on the crown area",
    "received_branch_id": "8ca7c030-cf2c-4993-9c8a-7cf9a3e21544", -- Raipur UUID
    "received_date": "2026-07-07T08:30:00.000Z"
  },
  
  -- The core of the ServiceBroker anonymization requirement:
  -- The admin panel tracks the actual third-party technician details.
  -- The customer portal strips this and presents only the mask values.
  "technician_assignment": {
    "technician_id": "tech_9901_uuid",
    "full_name": "Ramesh Kumar Vishwakarma",
    "specialization": "Master Stone Carver & Restorer",
    "phone": "+91 94244-55667",
    "agency": "Devi Shilpkala Workshop, Raipur",
    "anonymized_alias": "Master Artisan #GG-RC44",
    "anonymized_specialty": "Certified Murti Sculptor",
    "assigned_at": "2026-07-07T10:00:00.000Z"
  },
  
  "repair_stages": [
    {
      "stage": "received",
      "timestamp": "2026-07-07T08:30:00.000Z",
      "notes": "Idol received at Raipur branch and registered.",
      "updated_by": "Raipur Manager"
    },
    {
      "stage": "inspected",
      "timestamp": "2026-07-07T10:15:00.000Z",
      "notes": "Damage assessed. FLute needs alignment, base requires marble resin bonding.",
      "updated_by": "Ramesh Kumar Vishwakarma"
    },
    {
      "stage": "in_repair",
      "timestamp": "2026-07-07T12:00:00.000Z",
      "notes": "Polishing initiated and composite bonding applied.",
      "updated_by": "Ramesh Kumar Vishwakarma"
    }
  ],
  "current_stage": "in_repair", -- 'received', 'inspected', 'in_repair', 'quality_check', 'ready_for_pickup', 'completed'
  
  "financials": {
    "agreed_customer_price": 5500.00,
    "technician_payout": 3000.00,
    "materials_cost": 650.00,
    "net_margin": 1850.00
  },
  
  "private_portal_token": "p_token_77d3328e8f85cb5b67a9e", -- Used in customer URL
  
  "communication_logs": [
    {
      "timestamp": "2026-07-07T10:05:00.000Z",
      "direction": "outbound_sms",
      "message": "Dear Sunita, your Ganesha Murti repair has been registered. Track live status here: https://gyanganga.in/portal/repair/p_token_77d3328e8f85cb5b67a9e"
    },
    {
      "timestamp": "2026-07-07T13:45:00.000Z",
      "direction": "inbound_portal_chat",
      "author": "customer",
      "message": "Will the color matching be exact? Makrana marble can be tricky."
    },
    {
      "timestamp": "2026-07-07T14:02:00.000Z",
      "direction": "outbound_portal_chat",
      "author": "Master Artisan #GG-RC44", -- System routes through broker to anonymize technician reply
      "message": "Yes, we are using specialized Makrana marble powder mixed with epoxy resin. It will blend seamlessly."
    }
  ],
  
  "media_attachments": [
    {
      "type": "before_photo",
      "url": "https://s3.ap-south-1.amazonaws.com/gyanganga-repairs/REP-2026-8902-before.jpg",
      "uploaded_at": "2026-07-07T08:35:00.000Z"
    }
  ]
}
*/
