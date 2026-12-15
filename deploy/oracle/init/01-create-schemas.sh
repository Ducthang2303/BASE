#!/bin/bash
# Chạy một lần khi container gvenzl/oracle-free tạo database lần đầu.
# Một schema chung AED do DBA quản lý — script này chỉ dùng cho môi trường dev.
set -euo pipefail

: "${AED_DB_PASSWORD:?Thiếu AED_DB_PASSWORD}"

sqlplus -s / as sysdba <<SQL
WHENEVER SQLERROR EXIT SQL.SQLCODE
ALTER SESSION SET CONTAINER = FREEPDB1;
CREATE USER AED IDENTIFIED BY "${AED_DB_PASSWORD}" QUOTA UNLIMITED ON USERS;
GRANT CREATE SESSION, CREATE TABLE, CREATE SEQUENCE, CREATE VIEW, CREATE TRIGGER, CREATE PROCEDURE TO AED;
SQL
