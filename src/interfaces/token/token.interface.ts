import { UserRole } from "../../enums/user.enum";

interface UserTokenPayload {
    id: string;
  email: string;
  role: UserRole;
  name: string;
}
interface TokenPayload {
  user: UserTokenPayload;
}
interface Tokens {
  accessToken: string;
  refreshToken: string;
}
export { TokenPayload, Tokens };
