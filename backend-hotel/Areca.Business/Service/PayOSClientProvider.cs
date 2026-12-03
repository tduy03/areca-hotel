	using Microsoft.EntityFrameworkCore;
	using Microsoft.Extensions.Options;
	using PayOS;
	using Areca.Business.IService;
	using Areca.DataAccess;
	using Areca.DataAccess.Configurations;

	namespace Areca.Business.Service
	{
		public class PayOSClientProvider : IPayOSClientProvider
		{
			private readonly PayOSSettings _fallback;
			private readonly AppDbContext _db;

			public PayOSClientProvider(
				IOptions<PayOSSettings> payOSOptions,
				AppDbContext db)
			{
				_fallback = payOSOptions.Value;
				_db = db;
			}

			public async Task<PayOSClient> GetClientAsync()
			{
				var settings = await GetSettingsAsync();
				return new PayOSClient(
					settings.ClientId,
					settings.ApiKey,
					settings.ChecksumKey);
			}

			public async Task<PayOSSettings> GetSettingsAsync()
			{
				try
				{
					var content = await _db.SiteContents.FindAsync("website");
					if (content == null) return _fallback;

					using var doc = System.Text.Json.JsonDocument.Parse(content.Data ?? "{}");
					var root = doc.RootElement;
					var clientId = GetString(root, "payosClientId");
					var apiKey = GetString(root, "payosApiKey");
					var checksumKey = GetString(root, "payosChecksumKey");

					if (string.IsNullOrWhiteSpace(clientId) ||
						string.IsNullOrWhiteSpace(apiKey) ||
						string.IsNullOrWhiteSpace(checksumKey))
					{
						return _fallback;
					}

					return new PayOSSettings
					{
						ClientId = clientId,
						ApiKey = apiKey,
						ChecksumKey = checksumKey,
					};
				}
				catch
				{
					return _fallback;
				}
			}

			private static string? GetString(System.Text.Json.JsonElement parent, string name)
			{
				return parent.TryGetProperty(name, out var value) &&
					value.ValueKind == System.Text.Json.JsonValueKind.String
						? value.GetString()
						: null;
			}
		}
	}
