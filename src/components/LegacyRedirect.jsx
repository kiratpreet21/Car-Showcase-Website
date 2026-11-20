import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export default function LegacyRedirect({ to }) {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    navigate(`${to}${location.search}${location.hash}`, { replace: true });
  }, [to, location, navigate]);

  return null;
}
