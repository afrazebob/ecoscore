import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { listenToDisposals } from '../services/disposalsService';

export default function useDisposals() {
  const { user } = useAuth();
  const [disposals, setDisposals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return undefined;
    const unsubscribe = listenToDisposals(
      user.uid,
      (list) => {
        setDisposals(list);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsubscribe;
  }, [user]);

  const totalKg = disposals.reduce((sum, d) => sum + (Number(d.quantityKg) || 0), 0);
  return { disposals, loading, totalKg };
}
