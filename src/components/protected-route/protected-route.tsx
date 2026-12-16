import { Preloader } from '@ui';
import { Navigate, useLocation, type Location } from 'react-router-dom';

import { selectIsAuthChecked, selectUser } from '@services/slices/userSlice';
import { useSelector } from '@services/store';

type TProtectedRouteProps = {
  onlyUnAuth?: boolean;
  children: React.ReactElement;
};

export const ProtectedRoute = ({
  onlyUnAuth = false,
  children,
}: TProtectedRouteProps): React.JSX.Element => {
  const isAuthChecked = useSelector(selectIsAuthChecked);
  const user = useSelector(selectUser);
  const location = useLocation();

  if (!isAuthChecked) {
    return <Preloader />;
  }

  if (!onlyUnAuth && !user) {
    return <Navigate replace to="/login" state={{ from: location }} />;
  }

  if (onlyUnAuth && user) {
    const state = location.state as { from?: Location } | null;
    const from = state?.from ?? { pathname: '/' };
    return <Navigate replace to={from} />;
  }

  return children;
};
