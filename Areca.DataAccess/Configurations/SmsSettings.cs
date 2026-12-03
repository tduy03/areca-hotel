namespace Areca.DataAccess.Configurations
{
	public class SmsSettings
	{
		public bool Enabled { get; set; } = false;

		/// <summary>
		/// Nhà cung cấp SMS: "Dummy" (mặc định, ghi log), mở rộng "Twilio", "Viettel", ...
		/// </summary>
		public string Provider { get; set; } = "Dummy";
	}
}