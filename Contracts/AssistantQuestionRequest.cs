using System.Collections.Generic;

namespace IntransitiveGame.Contracts;

public sealed record AssistantQuestionRequest(IReadOnlyList<string> Moves, string Question);
