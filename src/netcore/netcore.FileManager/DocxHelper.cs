namespace netcore.FileManager;

public static class DocxHelper
{
    public static bool HasDocxExtension(string fileName)
        => string.Equals(Path.GetExtension(fileName), ".docx", StringComparison.OrdinalIgnoreCase);
}
