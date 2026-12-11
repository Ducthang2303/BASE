using System.Data.Common;

namespace AED.Common.Helpers;

/// <summary>
/// Khóa liên tiến trình khi chạy EF migration: nhiều instance của cùng một service khởi động sát
/// nhau sẽ cùng gọi MigrateAsync() và giẫm lên nhau trên Oracle. Khóa bằng row lock
/// (SELECT ... FOR UPDATE) trên bảng sentinel trong schema của service, giữ suốt lúc migrate.
/// </summary>
public static class DistributedMigrationLock
{
    private const int LockRowId = 1;

    /// <param name="connectionFactory">Tạo connection MỚI, chưa mở, mỗi lần gọi — phải khác
    /// connection mà <paramref name="action"/> dùng: Oracle DDL tự commit transaction hiện tại,
    /// chạy migrate chung connection với khóa sẽ nhả khóa ngay câu DDL đầu tiên.</param>
    /// <param name="schema">Schema (user Oracle) của service, nơi đặt bảng khóa.</param>
    /// <param name="waitTimeoutSeconds">Chờ instance khác nhả khóa tối đa bao lâu (FOR UPDATE WAIT).
    /// Hết giờ thì ném lỗi — cơ chế restart của container là đường phục hồi.</param>
    public static async Task RunExclusiveAsync(
        Func<DbConnection> connectionFactory,
        Func<Task> action,
        string schema,
        string lockTableName = "UD_MIGRATION_LOCK",
        int waitTimeoutSeconds = 300,
        CancellationToken ct = default)
    {
        await using DbConnection lockConnection = connectionFactory();
        await lockConnection.OpenAsync(ct);
        await EnsureLockTableExistsAsync(lockConnection, schema, lockTableName, ct);

        await using DbTransaction tx = await lockConnection.BeginTransactionAsync(ct);
        await using (DbCommand lockCmd = lockConnection.CreateCommand())
        {
            lockCmd.Transaction = tx;
            lockCmd.CommandTimeout = waitTimeoutSeconds + 30;
            lockCmd.CommandText =
                $"SELECT \"ID\" FROM \"{schema}\".\"{lockTableName}\" " +
                $"WHERE \"ID\" = {LockRowId} FOR UPDATE WAIT {waitTimeoutSeconds}";
            await lockCmd.ExecuteScalarAsync(ct);
        }

        try
        {
            await action();
        }
        finally
        {
            // Commit chỉ để nhả row lock; lỗi ở đây không được che lỗi thật của action.
            try { await tx.CommitAsync(ct); } catch { /* connection có thể đã hỏng */ }
        }
    }

    /// <summary>
    /// Idempotent: nhiều instance cùng khởi động lần đầu thì CREATE thua cuộc nhận ORA-00955
    /// ("name already used") và được bỏ qua.
    /// </summary>
    private static async Task EnsureLockTableExistsAsync(
        DbConnection connection, string schema, string tableName, CancellationToken ct)
    {
        await using DbCommand cmd = connection.CreateCommand();
        cmd.CommandText = $"""
            DECLARE
              v_count INTEGER;
            BEGIN
              SELECT COUNT(*) INTO v_count FROM ALL_TABLES WHERE OWNER = '{schema}' AND TABLE_NAME = '{tableName}';
              IF v_count = 0 THEN
                BEGIN
                  EXECUTE IMMEDIATE 'CREATE TABLE "{schema}"."{tableName}" (' ||
                    '"ID" NUMBER(1) NOT NULL, CONSTRAINT "PK_{tableName}" PRIMARY KEY ("ID"))';
                  EXECUTE IMMEDIATE 'INSERT INTO "{schema}"."{tableName}" ("ID") VALUES ({LockRowId})';
                  COMMIT;
                EXCEPTION
                  WHEN OTHERS THEN
                    IF SQLCODE != -955 THEN
                      RAISE;
                    END IF;
                END;
              END IF;
            END;
            """;
        await cmd.ExecuteNonQueryAsync(ct);
    }
}
