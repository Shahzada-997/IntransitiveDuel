using System;
using IntransitiveGame.Domain;

namespace IntransitiveGame.Contracts;

public sealed record RoundPlayResponse(
    Guid RoundIdentifier,
    string PlayerMove,
    string ComputerMove,
    int ComputerMoveIndex,
    MoveOutcome Outcome,
    string Explanation,
    string SecretKey,
    string CanonicalMessage,
    string CommitmentHmac,
    bool CommitmentVerifiedByServer);
