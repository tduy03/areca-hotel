namespace Areca.DataAccess.Configurations
{
	public class SmtpSettings
	{
		public bool Enabled { get; set; } = false;

		public string Host { get; set; } = string.Empty;

		public int Port { get; set; } = 587;

		public bool UseSsl { get; set; } = true;

		public string Username { get; set; } = string.Empty;

		public string Password { get; set; } = string.Empty;

		public string FromAddress { get; set; } = "hotel@areca.vn";

		public string FromName { get; set; } = "Areca Hotel";
	}
}