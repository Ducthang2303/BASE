#!/bin/bash
# Chạy một lần khi container gvenzl/oracle-free tạo database lần đầu.
# Mỗi phần mềm một schema (user Oracle), cùng mật khẩu AED_DB_PASSWORD — chỉ dùng cho môi trường dev.
set -euo pipefail

: "${AED_DB_PASSWORD:?Thiếu AED_DB_PASSWORD}"

for schema in DN DNNVV HTX HTXDB; do
  sqlplus -s / as sysdba <<SQL
WHENEVER SQLERROR EXIT SQL.SQLCODE
ALTER SESSION SET CONTAINER = FREEPDB1;
CREATE USER ${schema} IDENTIFIED BY "${AED_DB_PASSWORD}" QUOTA UNLIMITED ON USERS;
GRANT CREATE SESSION, CREATE TABLE, CREATE SEQUENCE, CREATE VIEW, CREATE TRIGGER, CREATE PROCEDURE TO ${schema};
SQL
done
