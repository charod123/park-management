const { Pool } = require('pg');

const config_pgsql = (customConfig) => ({
  user: customConfig.pgsql_user,
  password: customConfig.pgsql_pass,
  host: customConfig.pgsql_host,
  port: Number(customConfig.pgsql_port),
  database: customConfig.pgsql_db
});

const createPool = (customConfig) => {
  const config = config_pgsql(customConfig);
  const pool = new Pool(config);

  pool.connect((err, client, release) => {
    if (err) {
      console.error('Failed to connect to PostgreSQL:', err.message);
      process.exit(1);
    }
    release();
  });

  return { pool };
};

module.exports = createPool;