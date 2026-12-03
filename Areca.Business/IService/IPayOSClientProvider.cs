using PayOS;

namespace Areca.Business.IService
{
	public interface IPayOSClientProvider
	{
		Task<PayOSClient> GetClientAsync();

		Task<Areca.DataAccess.Configurations.PayOSSettings> GetSettingsAsync();
	}
}
