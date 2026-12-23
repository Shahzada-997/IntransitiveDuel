using System;

namespace IntransitiveGame.Contracts;

public sealed record RoundStartResponse(
    Guid RoundIdentifier,
    string CommitmentHmac,
    string RoundToken,
    string Algorithm,
    DateTimeOffset ExpiresAtUtc,
    int MoveCount);
