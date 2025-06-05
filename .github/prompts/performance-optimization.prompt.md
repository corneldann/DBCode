---
mode: 'agent'
tools: ['codebase', 'terminal']
description: 'Performance analysis and optimization for the Redshift extension'
---

# Performance Optimization Workflow

**📖 Optimization Guidelines**: Follows [VS Code Copilot Customization Best Practices](https://code.visualstudio.com/docs/copilot/copilot-customization#_prompt-files-experimental) for performance-focused agent workflows.

**🔗 Apply Patterns From**:
- [Development Guidelines](../instructions/redshift-extension-dev.instructions.md)
- [TypeScript Patterns](../instructions/typescript-patterns.instructions.md)
- [Database Patterns](../instructions/database-patterns.instructions.md)

You are optimizing performance for the **production-ready VS Code Redshift extension (v2.0.0+)** with 8,000+ lines of code and dual Copilot integration.

## Current Performance Context

### Extension Metrics
- **Bundle Size**: Currently ~8.2 MB (target: < 10MB)
- **Query Execution**: Target < 100ms for cached operations
- **Command Registration**: 30 commands across 6 categories
- **Test Performance**: 17/17 tests passing with good coverage

### Performance Requirements
- **Query Execution**: Under 100ms for cached operations
- **Schema Caching**: Efficient TTL-based caching system
- **Connection Pooling**: Optimized for multiple concurrent queries
- **Memory Usage**: Efficient handling of large result sets
- **Bundle Optimization**: Minimize extension loading time

## Optimization Areas

### 1. Query Performance
```typescript
// Optimize query execution in src/query/query-executor.ts
interface QueryExecutionOptions {
    useCache?: boolean;
    timeout?: number;
    cancellationToken?: vscode.CancellationToken;
    progressReporter?: vscode.Progress<{message?: string}>;
}

// Implement query result caching
class QueryResultCache {
    private cache = new Map<string, CachedResult>();
    
    getCachedResult(queryHash: string): CachedResult | undefined;
    setCachedResult(queryHash: string, result: CachedResult): void;
    clearExpiredCache(): void;
}
```

### 2. Schema Caching Optimization
```typescript
// Enhanced schema caching in src/schema/schema-explorer.ts
interface SchemaCacheOptions {
    ttl: number; // Time to live in milliseconds
    maxSize: number; // Maximum cache size
    enableCompression: boolean;
}

class SchemaCache {
    private cache = new LRUCache<string, SchemaInfo>();
    
    // Implement efficient schema metadata caching
    getSchema(key: string): SchemaInfo | undefined;
    setSchema(key: string, schema: SchemaInfo): void;
    invalidateSchema(pattern: string): void;
}
```

### 3. Connection Pool Optimization
```typescript
// Connection pooling in src/connection/connection-pool.ts
interface ConnectionPoolConfig {
    maxConnections: number;
    connectionTimeout: number;
    idleTimeout: number;
    retryAttempts: number;
}

class ConnectionPool {
    private pool: Connection[] = [];
    private activeConnections = new Set<Connection>();
    
    async acquireConnection(): Promise<Connection>;
    releaseConnection(connection: Connection): void;
    closeAllConnections(): Promise<void>;
}
```

### 4. Bundle Size Optimization
```javascript
// Webpack optimization in webpack.config.js
module.exports = {
    // Optimize bundle splitting and tree shaking
    optimization: {
        usedExports: true,
        sideEffects: false,
        splitChunks: {
            chunks: 'all',
            cacheGroups: {
                vendor: {
                    test: /[\\/]node_modules[\\/]/,
                    name: 'vendors',
                    chunks: 'all',
                }
            }
        }
    },
    
    // Enable compression
    plugins: [
        new CompressionPlugin({
            algorithm: 'gzip',
            test: /\.(js|css|html|svg)$/,
            threshold: 8192,
            minRatio: 0.8
        })
    ]
};
```

## Performance Analysis Steps

### Step 1: Baseline Measurement
```powershell
# Measure current performance
npm run compile
npm run test
npm run package

# Analyze bundle size
npm run analyze-bundle
```

### Step 2: Identify Bottlenecks
- **Query Execution**: Profile SQL execution times
- **Schema Loading**: Measure schema cache hit rates
- **Connection Management**: Analyze connection pool efficiency
- **Bundle Analysis**: Identify large dependencies

### Step 3: Optimization Implementation
- **Implement Caching**: Query results and schema metadata
- **Connection Pooling**: Optimize database connections
- **Code Splitting**: Split large modules and lazy load
- **Dependency Analysis**: Remove unused dependencies

### Step 4: Performance Monitoring
```typescript
// Add performance monitoring to key operations
class PerformanceMonitor {
    static async measureOperation<T>(
        name: string,
        operation: () => Promise<T>
    ): Promise<T> {
        const startTime = performance.now();
        try {
            const result = await operation();
            const duration = performance.now() - startTime;
            console.log(`${name} completed in ${duration.toFixed(2)}ms`);
            return result;
        } catch (error) {
            const duration = performance.now() - startTime;
            console.error(`${name} failed after ${duration.toFixed(2)}ms:`, error);
            throw error;
        }
    }
}
```

## Optimization Checklist

### ✅ Query Performance
- [ ] Implement query result caching with TTL
- [ ] Add query execution timeout handling
- [ ] Optimize large result set handling
- [ ] Implement query cancellation support

### ✅ Memory Management
- [ ] Implement LRU cache for schema metadata
- [ ] Add memory usage monitoring
- [ ] Optimize object lifecycle management
- [ ] Implement proper disposal patterns

### ✅ Network Optimization
- [ ] Implement connection pooling
- [ ] Add connection retry logic with backoff
- [ ] Optimize OAuth token refresh
- [ ] Cache authentication tokens

### ✅ Bundle Optimization
- [ ] Analyze and remove unused dependencies
- [ ] Implement code splitting for large modules
- [ ] Enable webpack optimizations
- [ ] Measure and monitor bundle size

### ✅ Monitoring & Metrics
- [ ] Add performance monitoring to critical paths
- [ ] Implement operation timing logs
- [ ] Monitor memory usage patterns
- [ ] Track query execution statistics

## Success Metrics

### Performance Targets
- **Query Execution**: < 100ms for cached operations
- **Schema Loading**: < 500ms for full schema refresh
- **Extension Activation**: < 2 seconds
- **Bundle Size**: < 10MB total

### Quality Measures
- **Cache Hit Rate**: > 80% for schema operations
- **Connection Efficiency**: > 90% connection reuse
- **Memory Usage**: Stable memory profile over time
- **Error Rates**: < 1% for performance-related failures

This workflow ensures systematic performance optimization while maintaining the extension's enterprise-grade functionality and reliability.
