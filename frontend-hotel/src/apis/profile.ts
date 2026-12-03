import axios from 'axios'
import { IUserModel, TAxiosResponseData } from 'src/interfaces'

export class ProfileApi {
  static detail(): TAxiosResponseData<IUserModel> {
    return axios.get('/api/admin/user/getcurrentuser')
  }
}
