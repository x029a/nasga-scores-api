// A small client for the NASGA Scores API. No packages needed.
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;

public sealed class NasgaException(int status, string message, JsonNode? body, string? requestId)
    : Exception($"{status}: {message}{(requestId is null ? "" : $" (request {requestId})")}")
{
    public int Status { get; } = status;
    public JsonNode? Body { get; } = body;
    public string? RequestId { get; } = requestId;
}

public static class Nasga
{
    private static readonly string BaseUrl = Environment.GetEnvironmentVariable("NASGA_API_URL") ?? "https://nasgascores.com";
    private static readonly HttpClient Http = CreateClient();

    public static Task<JsonNode> GetAsync(string path) => CallAsync(HttpMethod.Get, path, null);
    public static Task<JsonNode> PostAsync(string path, JsonNode body) => CallAsync(HttpMethod.Post, path, body);
    public static Task<JsonNode> PutAsync(string path, JsonNode body) => CallAsync(HttpMethod.Put, path, body);

    private static HttpClient CreateClient()
    {
        var http = new HttpClient { Timeout = TimeSpan.FromSeconds(60) };
        if (Environment.GetEnvironmentVariable("NASGA_API_KEY") is { Length: > 0 } key)
            http.DefaultRequestHeaders.Add("X-Api-Key", key);
        return http;
    }

    private static async Task<JsonNode> CallAsync(HttpMethod method, string path, JsonNode? body)
    {
        // Only a GET is safe to repeat: a repeated POST could create a second game.
        var attempts = method == HttpMethod.Get ? 3 : 1;
        for (var attempt = 1; ; attempt++)
        {
            using var request = new HttpRequestMessage(method, BaseUrl + path);
            if (body is not null)
                request.Content = new StringContent(body.ToJsonString(), Encoding.UTF8, "application/json");

            using var response = await Http.SendAsync(request);
            var status = (int)response.StatusCode;
            if ((status == 429 || status >= 500) && attempt < attempts)
            {
                await Task.Delay(response.Headers.RetryAfter?.Delta ?? TimeSpan.FromSeconds(Math.Pow(2, attempt)));
                continue;
            }

            var requestId = response.Headers.TryGetValues("X-Request-Id", out var ids) ? ids.First() : null;
            JsonNode? data = null;
            try { data = JsonNode.Parse(await response.Content.ReadAsStringAsync()); }
            catch (JsonException) { /* not JSON: reported below */ }

            if (!response.IsSuccessStatusCode)
                throw new NasgaException(status, (string?)(data as JsonObject)?["message"] ?? response.ReasonPhrase ?? "Error", data, requestId);
            return data ?? throw new NasgaException(status, $"{path} didn't answer with JSON. Is the path right?", null, requestId);
        }
    }
}
