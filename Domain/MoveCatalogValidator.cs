using System;
using System.Buffers.Binary;
using System.Collections.Generic;
using System.Security.Cryptography;
using System.Text;

namespace IntransitiveGame.Domain;

public sealed class MoveCatalogValidator
{
    public const int MinimumMoveCount = 3;

    public const int MaximumMoveCount = 25;

    public const int MaximumMoveNameLength = 32;

    public bool TryValidate(IReadOnlyList<string>? rawMoves, out IReadOnlyList<string> normalizedMoves, out string errorMessage)
    {
        normalizedMoves = Array.Empty<string>();
        errorMessage = string.Empty;
        if (rawMoves is null || rawMoves.Count < MinimumMoveCount)
        {
            errorMessage = "At least 3 moves are required.";
            return false;
        }
        if (rawMoves.Count > MaximumMoveCount)
        {
            errorMessage = "At most 25 moves are allowed.";
            return false;
        }
        if (rawMoves.Count % 2 == 0)
        {
            errorMessage = "Move count must be an odd number greater than or equal to 3.";
            return false;
        }
        List<string> cleanedMoves = new List<string>(rawMoves.Count);
        HashSet<string> uniqueNames = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        for (int index = 0; index < rawMoves.Count; index++)
        {
            string? candidate = rawMoves[index];
            if (string.IsNullOrWhiteSpace(candidate))
            {
                errorMessage = "Move names cannot be empty.";
                return false;
            }
            string trimmedName = candidate.Trim();
            if (trimmedName.Length > MaximumMoveNameLength)
            {
                errorMessage = "Each move name must be at most 32 characters long.";
                return false;
            }
            if (ContainsForbiddenCharacter(trimmedName))
            {
                errorMessage = "Move names cannot contain pipe or control characters.";
                return false;
            }
            if (!uniqueNames.Add(trimmedName))
            {
                errorMessage = "Duplicate move names are not allowed.";
                return false;
            }
            cleanedMoves.Add(trimmedName);
        }
        normalizedMoves = cleanedMoves;
        return true;
    }

    public byte[] ComputeCatalogFingerprint(IReadOnlyList<string> normalizedMoves)
    {
        int totalByteCount = sizeof(int);
        byte[][] encodedMoves = new byte[normalizedMoves.Count][];
        for (int index = 0; index < normalizedMoves.Count; index++)
        {
            byte[] moveBytes = Encoding.UTF8.GetBytes(normalizedMoves[index]);
            encodedMoves[index] = moveBytes;
            totalByteCount += sizeof(int) + moveBytes.Length;
        }
        byte[] buffer = new byte[totalByteCount];
        BinaryPrimitives.WriteInt32BigEndian(buffer.AsSpan(0, sizeof(int)), normalizedMoves.Count);
        int offset = sizeof(int);
        for (int index = 0; index < encodedMoves.Length; index++)
        {
            byte[] moveBytes = encodedMoves[index];
            BinaryPrimitives.WriteInt32BigEndian(buffer.AsSpan(offset, sizeof(int)), moveBytes.Length);
            offset += sizeof(int);
            moveBytes.CopyTo(buffer, offset);
            offset += moveBytes.Length;
        }
        return SHA256.HashData(buffer);
    }

    private static bool ContainsForbiddenCharacter(string moveName)
    {
        for (int index = 0; index < moveName.Length; index++)
        {
            char character = moveName[index];
            if (character == '|' || char.IsControl(character))
            {
                return true;
            }
        }
        return false;
    }
}
