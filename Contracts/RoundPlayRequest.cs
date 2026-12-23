using System.Collections.Generic;

namespace IntransitiveGame.Contracts;

public sealed record RoundPlayRequest(
    IReadOnlyList<string> Moves,
    int PlayerMoveIndex,
    string RoundToken,
    string? CommitmentHmac);
