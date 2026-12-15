using System.IO.Compression;

namespace netcore.FileManager;

public static class FileCompressHelper
{
    public static void CreateZip(string sourceDirectory, string destinationArchive)
        => ZipFile.CreateFromDirectory(sourceDirectory, destinationArchive);

    public static void ExtractZip(string sourceArchive, string destinationDirectory)
        => ZipFile.ExtractToDirectory(sourceArchive, destinationDirectory, overwriteFiles: false);
}
