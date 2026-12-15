namespace netcore.FileManager;

public static class ImageHelper
{
    private static readonly HashSet<string> AllowedExtensions =
        new(StringComparer.OrdinalIgnoreCase) { ".jpg", ".jpeg", ".png", ".webp" };

    public static bool IsSupported(string fileName)
        => AllowedExtensions.Contains(Path.GetExtension(fileName));
}
