using System.Collections.Generic;

namespace IntransitiveGame.Contracts;

public sealed record MoveSetRequest(IReadOnlyList<string> Moves);
