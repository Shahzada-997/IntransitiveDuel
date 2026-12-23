using System;
using System.Collections.Generic;

namespace IntransitiveGame.Domain;

public sealed class CyclicRuleEngine
{
    public MoveOutcome Evaluate(int playerMoveIndex, int computerMoveIndex, int moveCount)
    {
        if (moveCount < MoveCatalogValidator.MinimumMoveCount || moveCount % 2 == 0)
        {
            throw new ArgumentOutOfRangeException(nameof(moveCount), "Move count must be odd and at least 3.");
        }
        if (playerMoveIndex < 0 || playerMoveIndex >= moveCount)
        {
            throw new ArgumentOutOfRangeException(nameof(playerMoveIndex), "Player move index is out of range.");
        }
        if (computerMoveIndex < 0 || computerMoveIndex >= moveCount)
        {
            throw new ArgumentOutOfRangeException(nameof(computerMoveIndex), "Computer move index is out of range.");
        }
        if (playerMoveIndex == computerMoveIndex)
        {
            return MoveOutcome.Draw;
        }
        int halfRange = (moveCount - 1) / 2;
        int cyclicDistance = (playerMoveIndex - computerMoveIndex + moveCount) % moveCount;
        return cyclicDistance <= halfRange ? MoveOutcome.PlayerVictory : MoveOutcome.ComputerVictory;
    }

    public IReadOnlyList<string> CollectDefeatedMoves(IReadOnlyList<string> moves, int targetIndex)
    {
        int moveCount = moves.Count;
        int halfRange = (moveCount - 1) / 2;
        List<string> defeatedMoves = new List<string>(halfRange);
        for (int step = 1; step <= halfRange; step++)
        {
            int opponentIndex = (targetIndex - step + moveCount) % moveCount;
            defeatedMoves.Add(moves[opponentIndex]);
        }
        return defeatedMoves;
    }

    public IReadOnlyList<string> CollectCounterMoves(IReadOnlyList<string> moves, int targetIndex)
    {
        int moveCount = moves.Count;
        int halfRange = (moveCount - 1) / 2;
        List<string> counterMoves = new List<string>(halfRange);
        for (int step = 1; step <= halfRange; step++)
        {
            int opponentIndex = (targetIndex + step) % moveCount;
            counterMoves.Add(moves[opponentIndex]);
        }
        return counterMoves;
    }

    public string DescribeMatchup(IReadOnlyList<string> moves, int playerMoveIndex, int computerMoveIndex, MoveOutcome outcome)
    {
        string playerMove = moves[playerMoveIndex];
        string computerMove = moves[computerMoveIndex];
        if (outcome == MoveOutcome.Draw)
        {
            return $"Draw: both sides selected {playerMove}.";
        }
        int moveCount = moves.Count;
        int halfRange = (moveCount - 1) / 2;
        if (outcome == MoveOutcome.PlayerVictory)
        {
            int winningDistance = (playerMoveIndex - computerMoveIndex + moveCount) % moveCount;
            return $"{playerMove} defeats {computerMove} (cyclic win distance {winningDistance} of {halfRange}).";
        }
        int losingDistance = (computerMoveIndex - playerMoveIndex + moveCount) % moveCount;
        return $"{computerMove} defeats {playerMove} (cyclic win distance {losingDistance} of {halfRange}).";
    }

    public double CalculateUniformSelectionPercent(int moveCount)
    {
        return 100.0 / moveCount;
    }

    public double CalculateWinOrLossPercent(int moveCount)
    {
        return ((moveCount - 1) / 2.0) * 100.0 / moveCount;
    }
}
