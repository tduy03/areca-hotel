namespace VDCD.Business.Notification
{
	public static class BookingQueueNames
	{
		public const string Exchange = "vdcd.booking.notifications";

		public const string EmailRoutingKey = "booking.email";

		public const string SmsRoutingKey = "booking.sms";

		public const string EmailQueue = "vdcd.booking.email";

		public const string SmsQueue = "vdcd.booking.sms";
	}
}