-- Una base de datos por microservicio (database-per-service) dentro del mismo servidor MySQL.
CREATE DATABASE IF NOT EXISTS stog_auth    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS stog_catalog CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS stog_orders  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

GRANT ALL PRIVILEGES ON stog_auth.*    TO 'stog'@'%';
GRANT ALL PRIVILEGES ON stog_catalog.* TO 'stog'@'%';
GRANT ALL PRIVILEGES ON stog_orders.*  TO 'stog'@'%';
FLUSH PRIVILEGES;
