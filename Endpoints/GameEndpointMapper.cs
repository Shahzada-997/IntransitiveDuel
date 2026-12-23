using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using IntransitiveGame.Assistant;
using IntransitiveGame.Contracts;
using IntransitiveGame.Domain;
using IntransitiveGame.Security;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;

namespace IntransitiveGame.Endpoints;

public static class GameEndpointMapper
{
    public static void MapRoutes(WebApplication application)
    {
        application.MapGet("/api/health", HandleHealthRequest);
        application.MapPost("/api/rounds/start", HandleStartRoundRequest);
        application.MapPost("/api/rounds/play", HandlePlayRoundRequest);
        application.MapPost("/api/assistant/ask", HandleAssistantRequestAsync);
    }

    private static IResult HandleHealthRequest(SpentRoundRegistry spentRoundRegistry, HybridHelpAssistant assistant)
    {
        return Results.Ok(new
        {
            status = "Healthy",
            activeSpentRounds = spentRoundRegistry.GetTrackedCount(),
            spentRoundCapacity = spentRoundRegistry.GetMaximumCapacity(),
            aiConfigured = assistant.IsGeminiConfigured()
        });
    }

    private static IResult HandleStartRoundRequest(MoveSetRequest request, MoveCatalogValidator validator, RoundTokenSealer tokenSealer)
    {
        if (!validator.TryValidate(request.Moves, out IReadOnlyList<string> normalizedMoves, out string errorMessage))
        {
            return Results.BadRequest(new { error = errorMessage });
        }
        byte[] catalogFingerprint = validator.ComputeCatalogFingerprint(normalizedMoves);
        SealedRoundPayload sealedPayload = tokenSealer.SealRound(normalizedMoves, catalogFingerprint, out string roundToken);
        RoundStartResponse response = new RoundStartResponse(
            sealedPayload.RoundIdentifier,
            sealedPayload.CommitmentHmac,
            roundToken,
            RoundTokenSealer.AlgorithmName,
            sealedPayload.ExpiresAtUtc,
            normalizedMoves.Count);
        return Results.Ok(response);
    }

    private static IResult HandlePlayRoundRequest(RoundPlayRequest request, MoveCatalogValidator validator, CyclicRuleEngine ruleEngine, RoundTokenSealer tokenSealer, SpentRoundRegistry spentRoundRegistry)
    {
        if (!validator.TryValidate(request.Moves, out IReadOnlyList<string> normalizedMoves, out string errorMessage))
        {
            return Results.BadRequest(new { error = errorMessage });
        }
        if (request.PlayerMoveIndex < 0 || request.PlayerMoveIndex >= normalizedMoves.Count)
        {
            return Results.BadRequest(new { error = "Selected move index is out of range." });
        }
        byte[] catalogFingerprint = validator.ComputeCatalogFingerprint(normalizedMoves);
        if (!tokenSealer.TryUnsealRound(request.RoundToken, catalogFingerprint, out SealedRoundPayload? payload) || payload is null)
        {
            return Results.BadRequest(new { error = "Round token is invalid, tampered, or does not match the active move order." });
        }
        if (payload.ComputerMoveIndex < 0 || payload.ComputerMoveIndex >= normalizedMoves.Count || !string.Equals(normalizedMoves[payload.ComputerMoveIndex], payload.ComputerMoveName, StringComparison.Ordinal))
        {
            return Results.BadRequest(new { error = "Round commitment no longer matches the active move list." });
        }
        bool commitmentVerifiedByServer = true;
        if (!string.IsNullOrWhiteSpace(request.CommitmentHmac))
        {
            commitmentVerifiedByServer = tokenSealer.VerifyCommitmentHmac(request.CommitmentHmac, payload.CommitmentHmac);
            if (!commitmentVerifiedByServer)
            {
                return Results.BadRequest(new { error = "Supplied commitment HMAC does not match the sealed round." });
            }
        }
        ReplayCheckStatus replayStatus = spentRoundRegistry.TryConsumeRound(payload.RoundIdentifier, payload.ExpiresAtUtc, DateTimeOffset.UtcNow);
        if (replayStatus == ReplayCheckStatus.AlreadySpent)
        {
            return Results.Conflict(new { error = "This round token has already been played." });
        }
        if (replayStatus == ReplayCheckStatus.ExpiredOrEvicted)
        {
            return Results.Json(new { error = "This round commitment has expired. Please start a new round." }, statusCode: StatusCodes.Status410Gone);
        }
        MoveOutcome outcome = ruleEngine.Evaluate(request.PlayerMoveIndex, payload.ComputerMoveIndex, normalizedMoves.Count);
        string explanation = ruleEngine.DescribeMatchup(normalizedMoves, request.PlayerMoveIndex, payload.ComputerMoveIndex, outcome);
        RoundPlayResponse response = new RoundPlayResponse(
            payload.RoundIdentifier,
            normalizedMoves[request.PlayerMoveIndex],
            payload.ComputerMoveName,
            payload.ComputerMoveIndex,
            outcome,
            explanation,
            payload.SecretKey,
            payload.CanonicalMessage,
            payload.CommitmentHmac,
            commitmentVerifiedByServer);
        return Results.Ok(response);
    }

    private static async Task<IResult> HandleAssistantRequestAsync(AssistantQuestionRequest request, MoveCatalogValidator validator, HybridHelpAssistant assistant, CancellationToken cancellationToken)
    {
        if (!validator.TryValidate(request.Moves, out IReadOnlyList<string> normalizedMoves, out string errorMessage))
        {
            return Results.BadRequest(new { error = errorMessage });
        }
        if (string.IsNullOrWhiteSpace(request.Question))
        {
            return Results.BadRequest(new { error = "Question cannot be empty." });
        }
        string trimmedQuestion = request.Question.Trim();
        if (trimmedQuestion.Length > HybridHelpAssistant.MaximumQuestionLength)
        {
            return Results.BadRequest(new { error = "Question must be at most 400 characters long." });
        }
        AssistantAnswerResponse response = await assistant.AnswerQuestionAsync(normalizedMoves, trimmedQuestion, cancellationToken);
        return Results.Ok(response);
    }
}
