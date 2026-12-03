namespace Areca.Business.Notification
{
	public interface INotificationPublisher
	{
		/// <summary>
		/// Đẩy sự kiện thông báo (email/sms) vào hàng đợi RabbitMQ.
		/// Không throw: khi queue không khả dụng sẽ ghi warning, booking vẫn hoàn tất
		/// và bản ghi vẫn ở trạng thái PENDING để có thể gửi lại sau.
		/// </summary>
		Task PublishAsync(BookingNotificationEvent notificationEvent);
	}
}