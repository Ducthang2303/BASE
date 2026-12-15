namespace netcore.FileManager;

public static class FileHelper
{
    public static string GetSafeFileName(string fileName) => Path.GetFileName(fileName);

    public static async Task SaveAsync(Stream source, string destinationPath, CancellationToken cancellationToken = default)
    {
        string fullPath = Path.GetFullPath(destinationPath);
        Directory.CreateDirectory(Path.GetDirectoryName(fullPath)!);
        await using FileStream destination = File.Create(fullPath);
        await source.CopyToAsync(destination, cancellationToken);
    }
}
