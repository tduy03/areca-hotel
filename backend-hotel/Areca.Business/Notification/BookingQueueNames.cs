namespace Areca.Business.Notification
{
	public static class BookingQueueNames
	{
		public const string Exchange = "areca.booking.notifications";

		public const string EmailRoutingKey = "booking.email";

		public const string SmsRoutingKey = "booking.sms";

		public const string EmailQueue = "areca.booking.email";

		public const string SmsQueue = "areca.booking.sms";
	}
}