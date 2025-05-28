# 🤖 GitHub Copilot Usage Guide - Redshift Tool

This guide shows you how to use the Redshift Copilot agent tool for database operations through natural language.

## 🎯 Quick Commands

### Setup & Connection Testing

```
@workspace Setup JDBC environment for Redshift
```

```
@workspace Test Redshift connection with these details:
- Host: my-cluster.abc123.us-east-1.redshift.amazonaws.com
- Database: production
- Azure AD Tenant: a428b46f-c29b-4a6c-85f1-8e05c10b6671  
- Client ID: 1a94da56-e32a-4220-859c-7609072f3bc2
- Region: us-east-1
```

### Database Queries

```
@workspace Query my Redshift database:
- Host: my-cluster.abc123.us-east-1.redshift.amazonaws.com
- Database: analytics
- SQL: SELECT COUNT(*) FROM users WHERE created_date >= '2024-01-01'
- Tenant: a428b46f-c29b-4a6c-85f1-8e05c10b6671
- Client: 1a94da56-e32a-4220-859c-7609072f3bc2
- Region: us-east-1
```

### Schema Discovery

```
@workspace Show me all tables in my Redshift database:
- Host: my-cluster.abc123.us-east-1.redshift.amazonaws.com
- Database: warehouse
- Schema: public
- Tenant: a428b46f-c29b-4a6c-85f1-8e05c10b6671
- Client: 1a94da56-e32a-4220-859c-7609072f3bc2
- Region: us-east-1
```

```
@workspace Describe the customers table structure:
- Host: my-cluster.abc123.us-east-1.redshift.amazonaws.com
- Database: crm
- Table: customers
- Tenant: a428b46f-c29b-4a6c-85f1-8e05c10b6671
- Client: 1a94da56-e32a-4220-859c-7609072f3bc2
- Region: us-east-1
```

## 🔧 Tool Parameters Reference

### Required for All Operations
- **Host**: Your Redshift cluster endpoint
- **Database**: Target database name
- **Tenant ID**: Azure AD tenant identifier
- **Client ID**: Azure AD application identifier  
- **Region**: AWS region (e.g., us-east-1, eu-west-1)

### Optional Parameters
- **Port**: Redshift port (default: 5439)
- **Schema**: Database schema (default: public)
- **Scope**: OAuth scope (auto-generated if not specified)
- **Cluster ID**: Redshift cluster identifier

## 📋 Action Types

| Action | Purpose | Required Parameters |
|--------|---------|-------------------|
| `setup` | Setup JDBC environment | None |
| `test` | Test connection | Host, Database, Tenant, Client, Region |
| `query` | Execute SQL | + SQL statement |
| `describe` | Schema info | + Schema (optional), Table (optional) |

## 🎨 Natural Language Examples

### Business Questions

**"How many orders were placed last month?"**
```
@workspace Query orders from last month:
- Host: retail-cluster.abc123.us-east-1.redshift.amazonaws.com
- Database: sales
- SQL: SELECT COUNT(*) FROM orders WHERE order_date >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month') AND order_date < DATE_TRUNC('month', CURRENT_DATE)
- Tenant: a428b46f-c29b-4a6c-85f1-8e05c10b6671
- Client: 1a94da56-e32a-4220-859c-7609072f3bc2
- Region: us-east-1
```

**"Show me our top-selling products"**
```
@workspace Find top products by sales:
- Host: retail-cluster.abc123.us-east-1.redshift.amazonaws.com  
- Database: analytics
- SQL: SELECT product_name, SUM(quantity_sold) as total_sold FROM sales_data GROUP BY product_name ORDER BY total_sold DESC LIMIT 10
- Tenant: a428b46f-c29b-4a6c-85f1-8e05c10b6671
- Client: 1a94da56-e32a-4220-859c-7609072f3bc2
- Region: us-east-1
```

### Technical Operations

**"What's the structure of my user table?"**
```
@workspace Describe user table structure:
- Host: app-cluster.abc123.us-east-1.redshift.amazonaws.com
- Database: production
- Table: users
- Tenant: a428b46f-c29b-4a6c-85f1-8e05c10b6671
- Client: 1a94da56-e32a-4220-859c-7609072f3bc2
- Region: us-east-1
```

**"List all tables in my analytics schema"**
```
@workspace Show analytics schema tables:
- Host: data-cluster.abc123.us-east-1.redshift.amazonaws.com
- Database: warehouse  
- Schema: analytics
- Tenant: a428b46f-c29b-4a6c-85f1-8e05c10b6671
- Client: 1a94da56-e32a-4220-859c-7609072f3bc2
- Region: us-east-1
```

## 🔐 Authentication Flow

When you run a query, the tool will:

1. **Open OAuth Flow**: Browser window opens for Azure AD login
2. **DBeaver Compatible**: Uses same authentication as DBeaver
3. **Secure Tokens**: No passwords stored, token-based auth
4. **Auto Refresh**: Handles token refresh automatically

## ✅ Expected Responses

### Successful Query
```markdown
✅ **Redshift Query Executed Successfully**

**Query:** SELECT COUNT(*) FROM users

**Results:** 1 rows returned

| count |
| --- |
| 15432 |
```

### Schema Information
```markdown
📋 **Redshift Schema Information**

**Database:** production
**Schema:** public

| Table | Column | Type | Nullable | Default |
| --- | --- | --- | --- | --- |
| users | id | integer | NO | nextval('users_id_seq') |
| users | email | varchar(255) | NO | NULL |
| users | created_at | timestamp | NO | now() |
```

### Connection Test
```markdown
🔗 **Redshift Connection Test**

**Status:** ✅ SUCCESS

**Connection Details:**
- **Host:** my-cluster.abc123.us-east-1.redshift.amazonaws.com:5439
- **Database:** production
- **Region:** us-east-1
- **OAuth:** Azure AD (a428b46f-c29b-4a6c-85f1-8e05c10b6671)

✅ **Connection established successfully!** OAuth authentication and JDBC connectivity are working.
```

## 🚨 Troubleshooting

### Tool Not Found
```
# Check extension is loaded
Ctrl+Shift+P > "Extensions: Show Installed Extensions"
# Look for "Redshift Copilot Agent Tool"

# Reload VS Code if needed
Ctrl+Shift+P > "Developer: Reload Window"
```

### Authentication Issues
- Verify Azure AD app has correct redirect URI: `http://localhost:7890/redshift/`
- Check tenant ID and client ID are correct
- Ensure port 7890 is available

### JDBC Issues
```
# Setup JDBC manually
@workspace Setup JDBC environment for Redshift
```

---

**💡 Pro Tip**: You can save your connection details in a workspace note and reference them easily for future queries!
