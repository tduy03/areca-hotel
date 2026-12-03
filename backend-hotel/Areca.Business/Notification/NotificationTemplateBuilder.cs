using System.Globalization;
using Areca.Entities.Entities;

namespace Areca.Business.Notification
{
	public static class NotificationTemplateBuilder
	{
		public static (string Subject, string Content) BuildEmail(Booking booking)
		{
			var subject = $"Xác nhận đặt phòng {booking.BookingCode} - Areca Hotel";

			var checkIn = booking.CheckInDate.ToLocalTime().ToString("dd/MM/yyyy");
			var checkOut = booking.CheckOutDate.ToLocalTime().ToString("dd/MM/yyyy");
			var total = FormatVnd(booking.TotalPrice);
			var deposit = FormatVnd(booking.Deposit);
			var remaining = FormatVnd(booking.TotalPrice - booking.Deposit);

			var content = $@"
<html><body style='font-family:Arial,Helvetica,sans-serif;color:#173D2D;'>
  <div style='max-width:600px;margin:auto;border:1px solid #e5dfc9;border-radius:10px;overflow:hidden;'>
    <div style='background:#0f291e;color:#fff;padding:20px 24px;'>
      <h2 style='margin:0;'>Areca HOTEL</h2>
      <div style='opacity:.85;margin-top:4px;'>Xác nhận đặt phòng thành công</div>
    </div>
    <div style='padding:24px;line-height:1.7;'>
      <p>Kính gửi <strong>{booking.CustomerName}</strong>,</p>
      <p>Chúng tôi xin xác nhận đơn đặt phòng của quý khách tại Areca Hotel với thông tin sau:</p>
      <table style='width:100%;border-collapse:collapse;margin:12px 0;'>
        <tr><td style='padding:8px;border-bottom:1px solid #f0ecdf;'>Mã đặt phòng</td><td style='padding:8px;border-bottom:1px solid #f0ecdf;'><strong>{booking.BookingCode}</strong></td></tr>
        <tr><td style='padding:8px;border-bottom:1px solid #f0ecdf;'>Ngày nhận phòng</td><td style='padding:8px;border-bottom:1px solid #f0ecdf;'>{checkIn}</td></tr>
        <tr><td style='padding:8px;border-bottom:1px solid #f0ecdf;'>Ngày trả phòng</td><td style='padding:8px;border-bottom:1px solid #f0ecdf;'>{checkOut}</td></tr>
        <tr><td style='padding:8px;border-bottom:1px solid #f0ecdf;'>Số phòng</td><td style='padding:8px;border-bottom:1px solid #f0ecdf;'>{booking.RoomCount}</td></tr>
        <tr><td style='padding:8px;border-bottom:1px solid #f0ecdf;'>Tổng tiền</td><td style='padding:8px;border-bottom:1px solid #f0ecdf;'><strong>{total} VND</strong></td></tr>
        <tr><td style='padding:8px;border-bottom:1px solid #f0ecdf;'>Đã thanh toán / cọc</td><td style='padding:8px;border-bottom:1px solid #f0ecdf;'>{deposit} VND</td></tr>
      </table>
      <p>Quý khách vui lòng xuất trình giấy tờ tùy thân khi làm thủ tục nhận phòng. Chúng tôi rất hân hạnh được phục vụ quý khách!</p>
      <p style='margin-top:20px;color:#8c9ba5;font-size:13px;'>Mọi thắc mắc xin liên hệ lễ tân Areca Hotel để được hỗ trợ.</p>
    </div>
  </div>
</body></html>";

			return (subject, content);
		}

		public static string BuildSms(Booking booking)
		{
			var checkIn = booking.CheckInDate.ToLocalTime().ToString("dd/MM/yyyy HH:mm");
			var checkOut = booking.CheckOutDate.ToLocalTime().ToString("dd/MM/yyyy HH:mm");
			return $"Areca Hotel: Dat phong {booking.BookingCode} thanh cong. Nhan phong {checkIn}, tra phong {checkOut}. Tong tien {FormatVnd(booking.TotalPrice)} VND. Cam on quy khach!";
		}

		public static string FormatVnd(decimal value) =>
			value.ToString("#,0", CultureInfo.GetCultureInfo("vi-VN"));
	}
}