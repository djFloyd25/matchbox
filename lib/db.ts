import { Pool } from 'pg';

// Create a PostgreSQL connection pool for the children database
const pool = new Pool({
  connectionString: process.env.POSTGRES_URL || 'postgresql://postgres:vaHhoUVAaRZYRHPhxBUgzPpOOErxVNHt@metro.proxy.rlwy.net:22375/railway',
  ssl: {
    rejectUnauthorized: false,
  },
});

export default pool;
