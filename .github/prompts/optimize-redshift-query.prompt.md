---
mode: 'agent'
tools: ['read_file', 'replace_string_in_file', 'semantic_search']
description: 'Optimize SQL queries for Amazon Redshift performance and best practices'
---

Analyze and optimize the provided SQL query for Amazon Redshift, focusing on:

## Optimization Areas:

### 1. Performance Improvements
- Analyze query execution plan using EXPLAIN
- Optimize JOIN operations and WHERE clauses
- Suggest appropriate indexes and sort keys
- Recommend distribution key strategies

### 2. Redshift-Specific Optimizations
- Leverage columnar storage benefits
- Use appropriate compression encodings
- Optimize for Redshift's MPP architecture
- Suggest VACUUM and ANALYZE operations

### 3. Best Practices
- Ensure proper data types for columns
- Minimize data movement between nodes
- Use appropriate window functions
- Optimize aggregation operations

### 4. Query Rewriting
Provide the optimized query with:
- Improved WHERE clause ordering
- Better JOIN strategies
- Proper use of Redshift functions
- Performance estimation improvements

## Analysis Format:
```sql
-- Original Query
SELECT original_query_here;

-- Optimized Query
SELECT optimized_query_here;

-- Explanation of Changes:
-- 1. Added distribution key optimization
-- 2. Reordered WHERE clauses for better performance
-- 3. Used column compression hints
```

## Performance Metrics:
- Estimated performance improvement percentage
- Reduced data movement recommendations
- Memory usage optimization suggestions
- Concurrent query impact assessment

Provide actionable recommendations that will improve query performance in a production Redshift environment.
