namespace netcore.FileManager;

public static class PdfHelper
{
    private static readonly byte[] PdfSignature = "%PDF-"u8.ToArray();

    public static bool HasPdfSignature(ReadOnlySpan<byte> content)
        => content.StartsWith(PdfSignature);
}
