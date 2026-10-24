using PayOS;

namespace VDCD.Business.IService
{
	public interface IPayOSClientProvider
	{
		Task<PayOSClient> GetClientAsync();

		Task<VDCD.DataAccess.Configurations.PayOSSettings> GetSettingsAsync();
	}
}
