using System;
using System.Collections.Generic;
using System.Globalization;
using System.Text;
using IntransitiveGame.Domain;

namespace IntransitiveGame.Assistant;

public sealed class LocalRuleAssistant
{
    private const int MinimumFuzzyTokenLength = 4;

    private static readonly HashSet<string> StopWords = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
    {
        "what", "which", "move", "moves", "wins", "beat", "beats", "does", "against", "best",
        "possible", "strategy", "with", "from", "that", "this", "they", "them", "have", "lose",
        "loses", "rule", "rules", "game", "hmac", "fair", "fairness", "hash", "play", "cheat",
        "cheating", "proof", "verify", "between", "strongest", "weakest", "defeat", "defeats",
        "counter", "counters", "explain", "tell", "about", "order", "current", "computer", "chance"
    };

    private readonly CyclicRuleEngine ruleEngine;

    public LocalRuleAssistant(CyclicRuleEngine ruleEngine)
    {
        this.ruleEngine = ruleEngine;
    }

    public string GenerateAnswer(IReadOnlyList<string> moves, string question)
    {
        string normalizedQuestion = question.Trim();
        string lowerQuestion = normalizedQuestion.ToLowerInvariant();
        if (ContainsAnyKeyword(lowerQuestion, new[] { "hmac", "fair", "cheat", "proof", "verify", "sha256", "tamper", "secret", "commit", "reveal" }))
        {
            return BuildFairnessAnswer();
        }
        if (ContainsAnyKeyword(lowerQuestion, new[] { "strategy", "optimal", "best", "nash", "probability", "chance", "odds", "advantage", "strongest", "weakest", "tip", "advice" }))
        {
            return BuildStrategyAnswer(moves);
        }
        List<(int MoveIndex, int Position)> matchedMoves = FindMentionedMoves(moves, lowerQuestion);
        if (matchedMoves.Count >= 2)
        {
            return BuildMatchupAnswer(moves, matchedMoves[0].MoveIndex, matchedMoves[1].MoveIndex, lowerQuestion);
        }
        if (matchedMoves.Count == 1)
        {
            return BuildSingleMoveAnswer(moves, matchedMoves[0].MoveIndex, lowerQuestion);
        }
        return BuildOverviewAnswer(moves);
    }

    private string BuildMatchupAnswer(IReadOnlyList<string> moves, int firstIndex, int secondIndex, string lowerQuestion)
    {
        string firstMove = moves[firstIndex];
        string secondMove = moves[secondIndex];
        MoveOutcome outcome = this.ruleEngine.Evaluate(firstIndex, secondIndex, moves.Count);
        bool askingIfFirstLoses = ContainsAnyKeyword(lowerQuestion, new[] { "lose to", "loses to", "beaten by", "defeated by", "weak against" });
        bool askingYesNo = lowerQuestion.StartsWith("does ", StringComparison.Ordinal) || lowerQuestion.StartsWith("do ", StringComparison.Ordinal) || lowerQuestion.StartsWith("can ", StringComparison.Ordinal) || lowerQuestion.StartsWith("will ", StringComparison.Ordinal) || lowerQuestion.StartsWith("is ", StringComparison.Ordinal);
        if (askingIfFirstLoses && askingYesNo)
        {
            return outcome == MoveOutcome.ComputerVictory ? $"Yes, {firstMove} loses to {secondMove}. {secondMove} defeats {firstMove} in the current move order." : $"No, {firstMove} does not lose to {secondMove}. In fact, {firstMove} defeats {secondMove}.";
        }
        if (askingYesNo)
        {
            return outcome == MoveOutcome.PlayerVictory ? $"Yes, {firstMove} beats {secondMove} in the current cyclic order." : $"No, {firstMove} does not beat {secondMove}. In the current cyclic order, {secondMove} defeats {firstMove}.";
        }
        return this.ruleEngine.DescribeMatchup(moves, firstIndex, secondIndex, outcome);
    }

    private string BuildSingleMoveAnswer(IReadOnlyList<string> moves, int targetIndex, string lowerQuestion)
    {
        string moveName = moves[targetIndex];
        string defeatedList = string.Join(", ", this.ruleEngine.CollectDefeatedMoves(moves, targetIndex));
        string counterList = string.Join(", ", this.ruleEngine.CollectCounterMoves(moves, targetIndex));
        bool askingWhatMoveDefeats = ContainsAnyKeyword(lowerQuestion, new[] { $"does {moveName.ToLowerInvariant()} beat", $"does {moveName.ToLowerInvariant()} defeat", $"can {moveName.ToLowerInvariant()} beat", $"{moveName.ToLowerInvariant()} beats", $"{moveName.ToLowerInvariant()} defeats", $"{moveName.ToLowerInvariant()} wins against" });
        if (askingWhatMoveDefeats)
        {
            return $"{moveName} defeats: {defeatedList}. Meanwhile, {moveName} loses to: {counterList}.";
        }
        return $"Moves that win against {moveName}: {counterList}. Conversely, {moveName} defeats: {defeatedList}.";
    }

    private string BuildStrategyAnswer(IReadOnlyList<string> moves)
    {
        int moveCount = moves.Count;
        int halfRange = (moveCount - 1) / 2;
        string selectionPercent = this.ruleEngine.CalculateUniformSelectionPercent(moveCount).ToString("F2", CultureInfo.InvariantCulture);
        string winLossPercent = this.ruleEngine.CalculateWinOrLossPercent(moveCount).ToString("F2", CultureInfo.InvariantCulture);
        return $"With {moveCount} moves in a symmetric cyclic order, every move beats {halfRange} moves and loses to {halfRange} moves. The unique Nash equilibrium strategy is to pick every move uniformly at random ({selectionPercent}% each), yielding {winLossPercent}% win, {winLossPercent}% loss, and {selectionPercent}% draw probability against a fair random opponent.";
    }

    private static string BuildFairnessAnswer()
    {
        return "Before you choose, the server picks its move with a cryptographic random generator, creates a 256-bit UTF-8 hex secret key, and publishes HMAC-SHA256(key, \"v1|roundIdentifier|computerMove\"). After you play, the server reveals both the key and message so you can recompute the exact HMAC in your browser or any external UTF-8 HMAC-SHA256 tool to prove the computer never changed its move.";
    }

    private static string BuildOverviewAnswer(IReadOnlyList<string> moves)
    {
        int halfRange = (moves.Count - 1) / 2;
        string orderedList = string.Join(" -> ", moves);
        string sampleMove = moves[moves.Count - 1];
        return $"Active order ({moves.Count} moves): {orderedList}. Each move defeats the {halfRange} move(s) immediately behind it cyclically and loses to the {halfRange} move(s) immediately ahead. Try asking: \"What move wins against {sampleMove}?\", \"Does {moves[1]} beat {moves[0]}?\", or \"What is the best possible strategy?\"";
    }

    private static List<(int MoveIndex, int Position)> FindMentionedMoves(IReadOnlyList<string> moves, string lowerQuestion)
    {
        List<(int MoveIndex, int Position)> matches = new List<(int, int)>();
        HashSet<int> matchedIndices = new HashSet<int>();
        List<int> orderByLength = new List<int>(moves.Count);
        for (int index = 0; index < moves.Count; index++)
        {
            orderByLength.Add(index);
        }
        orderByLength.Sort((left, right) => moves[right].Length.CompareTo(moves[left].Length));
        for (int orderIndex = 0; orderIndex < orderByLength.Count; orderIndex++)
        {
            int moveIndex = orderByLength[orderIndex];
            int position = FindWholePhrasePosition(lowerQuestion, moves[moveIndex].ToLowerInvariant());
            if (position >= 0 && matchedIndices.Add(moveIndex))
            {
                matches.Add((moveIndex, position));
            }
        }
        if (matches.Count < 2)
        {
            FindFuzzyTokenMatches(moves, lowerQuestion, matchedIndices, matches);
        }
        matches.Sort((left, right) => left.Position.CompareTo(right.Position));
        return matches;
    }

    private static void FindFuzzyTokenMatches(IReadOnlyList<string> moves, string lowerQuestion, HashSet<int> matchedIndices, List<(int MoveIndex, int Position)> matches)
    {
        List<(string Token, int Position)> tokens = TokenizeWords(lowerQuestion);
        for (int tokenIndex = 0; tokenIndex < tokens.Count; tokenIndex++)
        {
            (string Token, int Position) entry = tokens[tokenIndex];
            if (entry.Token.Length < MinimumFuzzyTokenLength || StopWords.Contains(entry.Token))
            {
                continue;
            }
            for (int moveIndex = 0; moveIndex < moves.Count; moveIndex++)
            {
                if (matchedIndices.Contains(moveIndex))
                {
                    continue;
                }
                string candidate = moves[moveIndex].ToLowerInvariant();
                if (candidate.Contains(' ') || candidate.Length < MinimumFuzzyTokenLength)
                {
                    continue;
                }
                if (CalculateEditDistance(entry.Token, candidate) <= 1)
                {
                    matchedIndices.Add(moveIndex);
                    matches.Add((moveIndex, entry.Position));
                    break;
                }
            }
        }
    }

    private static int FindWholePhrasePosition(string text, string phrase)
    {
        int startIndex = 0;
        while (startIndex <= text.Length - phrase.Length)
        {
            int foundIndex = text.IndexOf(phrase, startIndex, StringComparison.Ordinal);
            if (foundIndex < 0)
            {
                return -1;
            }
            bool validStart = foundIndex == 0 || !char.IsLetterOrDigit(text[foundIndex - 1]);
            int afterIndex = foundIndex + phrase.Length;
            bool validEnd = afterIndex == text.Length || !char.IsLetterOrDigit(text[afterIndex]);
            if (validStart && validEnd)
            {
                return foundIndex;
            }
            startIndex = foundIndex + 1;
        }
        return -1;
    }

    private static List<(string Token, int Position)> TokenizeWords(string text)
    {
        List<(string Token, int Position)> tokens = new List<(string, int)>();
        StringBuilder builder = new StringBuilder();
        int wordStart = -1;
        for (int index = 0; index < text.Length; index++)
        {
            char character = text[index];
            if (char.IsLetterOrDigit(character))
            {
                if (wordStart < 0)
                {
                    wordStart = index;
                }
                builder.Append(character);
            }
            else if (builder.Length > 0)
            {
                tokens.Add((builder.ToString(), wordStart));
                builder.Clear();
                wordStart = -1;
            }
        }
        if (builder.Length > 0)
        {
            tokens.Add((builder.ToString(), wordStart));
        }
        return tokens;
    }

    private static int CalculateEditDistance(string firstWord, string secondWord)
    {
        if (Math.Abs(firstWord.Length - secondWord.Length) > 1)
        {
            return 2;
        }
        int[] previousRow = new int[secondWord.Length + 1];
        int[] currentRow = new int[secondWord.Length + 1];
        for (int column = 0; column <= secondWord.Length; column++)
        {
            previousRow[column] = column;
        }
        for (int row = 1; row <= firstWord.Length; row++)
        {
            currentRow[0] = row;
            for (int column = 1; column <= secondWord.Length; column++)
            {
                int substitutionCost = firstWord[row - 1] == secondWord[column - 1] ? 0 : 1;
                int deletion = previousRow[column] + 1;
                int insertion = currentRow[column - 1] + 1;
                int substitution = previousRow[column - 1] + substitutionCost;
                currentRow[column] = Math.Min(Math.Min(deletion, insertion), substitution);
            }
            Array.Copy(currentRow, previousRow, currentRow.Length);
        }
        return previousRow[secondWord.Length];
    }

    private static bool ContainsAnyKeyword(string text, IReadOnlyList<string> keywords)
    {
        for (int index = 0; index < keywords.Count; index++)
        {
            if (text.Contains(keywords[index], StringComparison.Ordinal))
            {
                return true;
            }
        }
        return false;
    }
}
