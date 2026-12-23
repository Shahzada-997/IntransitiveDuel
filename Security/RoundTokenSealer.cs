using System;
using System.Buffers.Binary;
using System.Collections.Generic;
using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace IntransitiveGame.Security;

public sealed class RoundTokenSealer
{
    public static readonly TimeSpan DefaultRoundLifetime = TimeSpan.FromMinutes(15);

    public const int MaximumRawTokenBytes = 256;

    public const string AlgorithmName = "HMAC-SHA256";

    private const byte TokenFormatVersion = 1;

    private const int NonceByteCount = 12;

    private const int AuthenticationTagByteCount = 16;

    private const int EncryptionKeyByteCount = 32;

    private const int SecretKeyRawByteCount = 32;

    private const int HexDigestCharacterCount = 64;

    private const int PlaintextFixedHeaderByteCount = 60;

    private const int EnvelopeFixedOverheadByteCount = 29;

    private const int MinimumEnvelopeByteCount = 90;

    private const int MaximumEncodedTokenLength = 400;

    private readonly byte[] encryptionKey;

    public RoundTokenSealer(IConfiguration configuration, ILogger<RoundTokenSealer> logger)
    {
        string? configuredSecret = configuration["RoundTokenSecret"];
        if (!string.IsNullOrWhiteSpace(configuredSecret))
        {
            this.encryptionKey = SHA256.HashData(Encoding.UTF8.GetBytes(configuredSecret.Trim()));
            return;
        }
        this.encryptionKey = RandomNumberGenerator.GetBytes(EncryptionKeyByteCount);
        logger.LogWarning("RoundTokenSecret is not configured. Using an ephemeral in-memory key for this process.");
    }

    public SealedRoundPayload SealRound(IReadOnlyList<string> normalizedMoves, byte[] catalogFingerprint, out string roundToken)
    {
        Guid roundIdentifier = Guid.NewGuid();
        int computerMoveIndex = RandomNumberGenerator.GetInt32(normalizedMoves.Count);
        string computerMoveName = normalizedMoves[computerMoveIndex];
        byte[] rawSecretKey = RandomNumberGenerator.GetBytes(SecretKeyRawByteCount);
        string secretKey = Convert.ToHexString(rawSecretKey).ToLowerInvariant();
        string canonicalMessage = BuildCanonicalMessage(roundIdentifier, computerMoveName);
        string commitmentHmac = ComputeHmacHex(secretKey, canonicalMessage);
        DateTimeOffset expiresAtUtc = DateTimeOffset.UtcNow.Add(DefaultRoundLifetime);
        byte[] moveNameBytes = Encoding.UTF8.GetBytes(computerMoveName);
        byte[] plaintext = new byte[PlaintextFixedHeaderByteCount + moveNameBytes.Length];
        roundIdentifier.TryWriteBytes(plaintext.AsSpan(0, 16));
        BinaryPrimitives.WriteInt32BigEndian(plaintext.AsSpan(16, 4), computerMoveIndex);
        BinaryPrimitives.WriteInt64BigEndian(plaintext.AsSpan(20, 8), expiresAtUtc.ToUnixTimeMilliseconds());
        rawSecretKey.CopyTo(plaintext, 28);
        moveNameBytes.CopyTo(plaintext, PlaintextFixedHeaderByteCount);
        byte[] envelope = new byte[EnvelopeFixedOverheadByteCount + plaintext.Length];
        envelope[0] = TokenFormatVersion;
        Span<byte> nonce = envelope.AsSpan(1, NonceByteCount);
        RandomNumberGenerator.Fill(nonce);
        Span<byte> authenticationTag = envelope.AsSpan(1 + NonceByteCount, AuthenticationTagByteCount);
        Span<byte> ciphertext = envelope.AsSpan(EnvelopeFixedOverheadByteCount, plaintext.Length);
        using AesGcm cipher = new AesGcm(this.encryptionKey, AuthenticationTagByteCount);
        cipher.Encrypt(nonce, plaintext, ciphertext, authenticationTag, catalogFingerprint);
        roundToken = WebEncoders.Base64UrlEncode(envelope);
        return new SealedRoundPayload(roundIdentifier, computerMoveIndex, computerMoveName, secretKey, canonicalMessage, commitmentHmac, expiresAtUtc);
    }

    public bool TryUnsealRound(string? roundToken, byte[] catalogFingerprint, out SealedRoundPayload? payload)
    {
        payload = null;
        if (string.IsNullOrWhiteSpace(roundToken) || roundToken.Length > MaximumEncodedTokenLength)
        {
            return false;
        }
        byte[] envelope;
        try
        {
            envelope = WebEncoders.Base64UrlDecode(roundToken);
        }
        catch (FormatException)
        {
            return false;
        }
        if (envelope.Length < MinimumEnvelopeByteCount || envelope.Length > MaximumRawTokenBytes || envelope[0] != TokenFormatVersion)
        {
            return false;
        }
        ReadOnlySpan<byte> nonce = envelope.AsSpan(1, NonceByteCount);
        ReadOnlySpan<byte> authenticationTag = envelope.AsSpan(1 + NonceByteCount, AuthenticationTagByteCount);
        ReadOnlySpan<byte> ciphertext = envelope.AsSpan(EnvelopeFixedOverheadByteCount);
        byte[] plaintext = new byte[ciphertext.Length];
        try
        {
            using AesGcm cipher = new AesGcm(this.encryptionKey, AuthenticationTagByteCount);
            cipher.Decrypt(nonce, ciphertext, authenticationTag, plaintext, catalogFingerprint);
        }
        catch (CryptographicException)
        {
            return false;
        }
        Guid roundIdentifier = new Guid(plaintext.AsSpan(0, 16));
        int computerMoveIndex = BinaryPrimitives.ReadInt32BigEndian(plaintext.AsSpan(16, 4));
        long expiresAtMilliseconds = BinaryPrimitives.ReadInt64BigEndian(plaintext.AsSpan(20, 8));
        string secretKey = Convert.ToHexString(plaintext, 28, SecretKeyRawByteCount).ToLowerInvariant();
        string computerMoveName = Encoding.UTF8.GetString(plaintext, PlaintextFixedHeaderByteCount, plaintext.Length - PlaintextFixedHeaderByteCount);
        DateTimeOffset expiresAtUtc = DateTimeOffset.FromUnixTimeMilliseconds(expiresAtMilliseconds);
        string canonicalMessage = BuildCanonicalMessage(roundIdentifier, computerMoveName);
        string commitmentHmac = ComputeHmacHex(secretKey, canonicalMessage);
        payload = new SealedRoundPayload(roundIdentifier, computerMoveIndex, computerMoveName, secretKey, canonicalMessage, commitmentHmac, expiresAtUtc);
        return true;
    }

    public bool VerifyCommitmentHmac(string? suppliedHex, string expectedHex)
    {
        if (string.IsNullOrWhiteSpace(suppliedHex))
        {
            return false;
        }
        string normalizedSupplied = suppliedHex.Trim().ToLowerInvariant();
        string normalizedExpected = expectedHex.Trim().ToLowerInvariant();
        if (normalizedSupplied.Length != HexDigestCharacterCount || normalizedExpected.Length != HexDigestCharacterCount)
        {
            return false;
        }
        byte[] suppliedBytes = Encoding.ASCII.GetBytes(normalizedSupplied);
        byte[] expectedBytes = Encoding.ASCII.GetBytes(normalizedExpected);
        return CryptographicOperations.FixedTimeEquals(suppliedBytes, expectedBytes);
    }

    public string ComputeHmacHex(string secretKey, string canonicalMessage)
    {
        byte[] keyBytes = Encoding.UTF8.GetBytes(secretKey);
        byte[] messageBytes = Encoding.UTF8.GetBytes(canonicalMessage);
        byte[] digestBytes = HMACSHA256.HashData(keyBytes, messageBytes);
        return Convert.ToHexString(digestBytes).ToLowerInvariant();
    }

    private static string BuildCanonicalMessage(Guid roundIdentifier, string computerMoveName)
    {
        return $"v1|{roundIdentifier:D}|{computerMoveName}";
    }
}
