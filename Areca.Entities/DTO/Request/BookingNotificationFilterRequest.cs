namespace Areca.Entities.DTO.Request
{
	public class BookingNotificationFilterRequest
	{
		private int _pageNumber = 1;
		private int _pageSize = 20;

		public int PageNumber
		{
			get => _pageNumber;
			set => _pageNumber = value > 0 ? value : 1;
		}

		public int PageSize
		{
			get => _pageSize;
			set => _pageSize = value > 0 ? (value > 100 ? 100 : value) : 20;
		}

		public int? BookingId { get; set; }

		public string? Type { get; set; }

		public string? Status { get; set; }

		public string? Search { get; set; }
	}
}