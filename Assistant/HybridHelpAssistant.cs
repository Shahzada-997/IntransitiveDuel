using System;
using System.Collections.Generic;
using System.Globalization;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;
using IntransitiveGame.Contracts;
using IntransitiveGame.Domain;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace IntransitiveGame.Assistant;

public sealed class HybridHelpAssistant
{
    public const int MaximumQuestionLength = 400;

    private const string GeminiSourceBadge = "Gemini AI";

    private const string LocalSourceBadge = "Local Rules Engine";

    private const string LocalModelIdentifier = "deterministic-v2";

    private static readonly TimeSpan ExternalTimeout = TimeSpan.FromSeconds(8);

    private static readonly string[] DefaultFallbackModels = new[]
    {
        "gemini-3.5-flash-lite",
        "gemini-helium",
        "gemini-4-hydrogen"
    };

    private readonly IHttpClientFactory httpClientFactory;

    private readonly IConfiguration configuration;

    private readonly CyclicRuleEngine ruleEngine;

    private readonly LocalRuleAssistant localRuleAssistant;

    private readonly ILogger<HybridHelpAssistant> logger;

    public HybridHelpAssistant(IHttpClientFactory httpClientFactory, IConfiguration configuration, CyclicRuleEngine ruleEngine, LocalRuleAssistant localRuleAssistant, ILogger<HybridHelpAssistant> logger)
    {
        this.httpClientFactory = httpClientFactory;
        this.configuration = configuration;
        this.ruleEngine = ruleEngine;
        this.localRuleAssistant = localRuleAssistant;
        this.logger = logger;
    }

    public bool IsGeminiConfigured()
    {
        return !string.IsNullOrWhiteSpace(this.configuration["GeminiApiKey"]);
    }

    public async Task<AssistantAnswerResponse> AnswerQuestionAsync(IReadOnlyList<string> moves, string question, CancellationToken cancellationToken)
    {
        string? apiKey = this.configuration["GeminiApiKey"]?.Trim();
        if (!string.IsNullOrEmpty(apiKey))
        {
            AssistantAnswerResponse? externalResponse = await TryQueryGeminiChainAsync(moves, question, apiKey, cancellationToken);
            if (externalResponse is not null)
            {
                return externalResponse;
            }
        }
        string localAnswer = this.localRuleAssistant.GenerateAnswer(moves, question);
        return new AssistantAnswerResponse(localAnswer, LocalSourceBadge, LocalModelIdentifier);
    }

    private async Task<AssistantAnswerResponse?> TryQueryGeminiChainAsync(IReadOnlyList<string> moves, string question, string apiKey, CancellationToken cancellationToken)
    {
        List<string> modelChain = BuildModelChain();
        string systemPrompt = BuildGroundedSystemPrompt(moves);
        using CancellationTokenSource timeoutSource = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        timeoutSource.CancelAfter(ExternalTimeout);
        HttpClient client = this.httpClientFactory.CreateClient("GeminiAssistant");
        for (int index = 0; index < modelChain.Count; index++)
        {
            string modelName = modelChain[index];
            try
            {
                string? answerText = await QuerySingleModelAsync(client, apiKey, modelName, systemPrompt, question, timeoutSource.Token);
                if (!string.IsNullOrWhiteSpace(answerText))
                {
                    return new AssistantAnswerResponse(answerText, GeminiSourceBadge, modelName);
                }
            }
            catch (Exception exception)
            {
                this.logger.LogWarning(exception, "Gemini request failed for model {ModelName}.", modelName);
            }
        }
        return null;
    }

    private List<string> BuildModelChain()
    {
        List<string> chain = new List<string>();
        HashSet<string> seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        string? configuredModel = this.configuration["GeminiModel"]?.Trim();
        if (!string.IsNullOrEmpty(configuredModel) && seen.Add(configuredModel))
        {
            chain.Add(configuredModel);
        }
        for (int index = 0; index < DefaultFallbackModels.Length; index++)
        {
            if (seen.Add(DefaultFallbackModels[index]))
            {
                chain.Add(DefaultFallbackModels[index]);
            }
        }
        return chain;
    }

    private string BuildGroundedSystemPrompt(IReadOnlyList<string> moves)
    {
        StringBuilder builder = new StringBuilder();
        builder.AppendLine("You are the concise strategy and rules assistant for an intransitive cyclic game.");
        builder.AppendLine("Answer strictly using the verified active game rules below in 2 to 4 clear sentences.");
        builder.Append("Active move order: ");
        builder.AppendLine(string.Join(", ", moves));
        for (int index = 0; index < moves.Count; index++)
        {
            string defeated = string.Join(", ", this.ruleEngine.CollectDefeatedMoves(moves, index));
            string counters = string.Join(", ", this.ruleEngine.CollectCounterMoves(moves, index));
            builder.AppendLine($"- {moves[index]} beats [{defeated}] and loses to [{counters}].");
        }
        string selectionPercent = this.ruleEngine.CalculateUniformSelectionPercent(moves.Count).ToString("F2", CultureInfo.InvariantCulture);
        string winPercent = this.ruleEngine.CalculateWinOrLossPercent(moves.Count).ToString("F2", CultureInfo.InvariantCulture);
        builder.AppendLine($"Nash equilibrium: choose every move uniformly at random ({selectionPercent}% each); expected {winPercent}% win, {winPercent}% loss, {selectionPercent}% draw.");
        builder.AppendLine("Fairness proof: server commits HMAC-SHA256 using a 64-character UTF-8 hex secret key and message \"v1|roundIdentifier|computerMove\" before the player moves, then reveals both after play.");
        return builder.ToString();
    }

    private static async Task<string?> QuerySingleModelAsync(HttpClient client, string apiKey, string modelName, string systemPrompt, string question, CancellationToken cancellationToken)
    {
        string endpointUrl = $"https://generativelanguage.googleapis.com/v1beta/models/{Uri.EscapeDataString(modelName)}:generateContent";
        object requestPayload = new
        {
            systemInstruction = new { parts = new[] { new { text = systemPrompt } } },
            contents = new[] { new { role = "user", parts = new[] { new { text = question } } } },
            generationConfig = new { maxOutputTokens = 2048 }
        };
        string serializedPayload = JsonSerializer.Serialize(requestPayload);
        using HttpRequestMessage requestMessage = new HttpRequestMessage(HttpMethod.Post, endpointUrl);
        requestMessage.Headers.TryAddWithoutValidation("x-goog-api-key", apiKey);
        requestMessage.Content = new StringContent(serializedPayload, Encoding.UTF8, "application/json");
        using HttpResponseMessage responseMessage = await client.SendAsync(requestMessage, cancellationToken);
        if (!responseMessage.IsSuccessStatusCode)
        {
            return null;
        }
        string responseBody = await responseMessage.Content.ReadAsStringAsync(cancellationToken);
        return ExtractVisibleText(responseBody);
    }

    private static string? ExtractVisibleText(string responseBody)
    {
        using JsonDocument document = JsonDocument.Parse(responseBody);
        if (!document.RootElement.TryGetProperty("candidates", out JsonElement candidates) || candidates.ValueKind != JsonValueKind.Array || candidates.GetArrayLength() == 0)
        {
            return null;
        }
        JsonElement firstCandidate = candidates[0];
        if (!firstCandidate.TryGetProperty("content", out JsonElement content) || !content.TryGetProperty("parts", out JsonElement parts) || parts.ValueKind != JsonValueKind.Array)
        {
            return null;
        }
        StringBuilder builder = new StringBuilder();
        foreach (JsonElement part in parts.EnumerateArray())
        {
            if (part.TryGetProperty("thought", out JsonElement thoughtElement) && thoughtElement.ValueKind == JsonValueKind.True)
            {
                continue;
            }
            if (part.TryGetProperty("text", out JsonElement textElement) && textElement.ValueKind == JsonValueKind.String)
            {
                string? fragment = textElement.GetString();
                if (!string.IsNullOrWhiteSpace(fragment))
                {
                    if (builder.Length > 0)
                    {
                        builder.Append(' ');
                    }
                    builder.Append(fragment.Trim());
                }
            }
        }
        return builder.Length > 0 ? builder.ToString() : null;
    }
}
