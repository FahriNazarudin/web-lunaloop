import { useSelector } from 'react-redux';

export const useSession = () => useSelector((state) => state.auth.session);
export const useAuthRequest = () => useSelector((state) => state.auth.request);
