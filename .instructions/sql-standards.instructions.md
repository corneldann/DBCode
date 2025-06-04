---
applyTo: '**/*.sql'
description: 'SQL best practices for Redshift queries and schema operations'
---

# Redshift SQL Guidelines

## Query Optimization
- Use appropriate column compression encoding
- Implement proper distribution and sort keys
- Use ANALYZE and VACUUM commands for table maintenance
- Leverage column-oriented storage benefits

## Security Best Practices
- Always use parameterized queries
- Implement proper access controls
- Audit sensitive data access
- Use least privilege principles

## Performance Patterns
```sql
-- Use EXPLAIN to analyze query plans
EXPLAIN (VERBOSE, COSTS) SELECT * FROM table_name WHERE condition;

-- Optimize with proper distribution keys
CREATE TABLE sales (
    sale_id INTEGER SORTKEY,
    customer_id INTEGER DISTKEY,
    sale_date DATE,
    amount DECIMAL(10,2)
);

-- Use column compression
CREATE TABLE compressed_data (
    id INTEGER ENCODE lzo,
    text_data VARCHAR(255) ENCODE text255,
    date_col DATE ENCODE delta
);
```

## Query Formatting
- Use consistent indentation and capitalization
- Add descriptive comments for complex queries
- Break long queries into readable sections
- Use meaningful table and column aliases
