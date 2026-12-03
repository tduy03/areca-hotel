using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using System.Net;
using System.Net.Mail;
using System.Text.Json;
using Areca.DataAccess;
using Areca.DataAccess.Configurations;

namespace Areca.Business.Notification
{
	public class SmtpEmailSender : IEmailSender
	{
		private readonly SmtpSettings _settings;
		private readonly ILogger<SmtpEmailSender> _logger;
		private readonly IServiceScopeFactory _scopeFactory;

		public SmtpEmailSender(
			IOptions<SmtpSettings> settings,
			ILogger<SmtpEmailSender> logger,
			IServiceScopeFactory scopeFactory)
		{
			_settings = settings.Value;
			_logger = logger;
			_scopeFactory = scopeFactory;
		}

		/// <summary>
		/// Lấy cấu hình SMTP hiệu lực: cấu hình lưu ở admin (SiteContents key "smtp") sẽ ghi đè appsettings.
		/// </summary>
		private SmtpSettings ResolveSettings()
		{
			try
			{
				using var scope = _scopeFactory.CreateScope();
				var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
				var item = db.SiteContents.Find("smtp");

				if (item?.Data == null)
					return _settings;

				using var doc = JsonDocument.Parse(item.Data);
				var root = doc.RootElement;

				string? GetString(string name) =>
					root.TryGetProperty(name, out var el) && el.ValueKind == JsonValueKind.String
						? el.GetString()
						: null;

				int? GetInt(string name) =>
					root.TryGetProperty(name, out var el) && el.ValueKind == JsonValueKind.Number
						? el.GetInt32()
						: null;

				bool? GetBool(string name) =>
					root.TryGetProperty(name, out var el) &&
					(el.ValueKind == JsonValueKind.True || el.ValueKind == JsonValueKind.False)
						? el.GetBoolean()
						: null;

				var merged = new SmtpSettings
				{
					Enabled = GetBool("enabled") ?? _settings.Enabled,
					Host = GetString("host") ?? _settings.Host,
					Port = GetInt("port") ?? _settings.Port,
					UseSsl = GetBool("useSsl") ?? _settings.UseSsl,
					Username = GetString("username") ?? _settings.Username,
					Password = GetString("password") ?? _settings.Password,
					FromAddress = GetString("fromAddress") ?? _settings.FromAddress,
					FromName = GetString("fromName") ?? _settings.FromName
				};

				return merged;
			}
			catch (Exception ex)
			{
				_logger.LogWarning(ex, "Không đọc được cấu hình SMTP từ DB, dùng appsettings");
				return _settings;
			}
		}

		public Task<EmailSendResult> SendAsync(string recipient, string subject, string htmlBody)
		{
			var settings = ResolveSettings();

			if (!settings.Enabled || string.IsNullOrWhiteSpace(settings.Host))
			{
				return Task.FromResult(new EmailSendResult
				{
					Success = false,
					ErrorMessage = "SMTP chưa được cấu hình (Smtp:Enabled=false)."
				});
			}

			try
			{
				using var smtp = new SmtpClient(settings.Host, settings.Port)
				{
					EnableSsl = settings.UseSsl,
					DeliveryMethod = SmtpDeliveryMethod.Network,
					UseDefaultCredentials = false
				};

				if (!string.IsNullOrWhiteSpace(settings.Username))
				{
					smtp.Credentials = new NetworkCredential(settings.Username, settings.Password);
				}

				var mail = new MailMessage
				{
					From = new MailAddress(settings.FromAddress, settings.FromName),
					Subject = subject,
					Body = htmlBody,
					IsBodyHtml = true
				};
				mail.To.Add(recipient);

				smtp.Send(mail);

				var messageId = mail.Headers["Message-ID"]
					?? Guid.NewGuid().ToString("N");

				_logger.LogInformation(
					"Sent email to {Recipient}, subject: {Subject}, messageId: {MessageId}",
					recipient,
					subject,
					messageId);

				return Task.FromResult(new EmailSendResult
				{
					Success = true,
					ProviderMessageId = messageId
				});
			}
			catch (Exception ex)
			{
				_logger.LogError(ex, "Send email to {Recipient} failed", recipient);
				return Task.FromResult(new EmailSendResult
				{
					Success = false,
					ErrorMessage = ex.Message
				});
			}
		}
	}
}