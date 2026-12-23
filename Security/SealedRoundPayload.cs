using System;

namespace IntransitiveGame.Security;

public sealed record SealedRoundPayload(
    Guid RoundIdentifier,
    int ComputerMoveIndex,
    string ComputerMoveName,
    string SecretKey,
    string CanonicalMessage,
    string CommitmentHmac,
    DateTimeOffset ExpiresAtUtc);
