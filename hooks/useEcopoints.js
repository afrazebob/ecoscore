import { useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { listenToEcopoints } from '../services/ecopointsService';

const CACHE_KEY = 'ecoscore:ecopoints';
const OFFLINE_WAIT_MS = 5000;

// Loads ecopoints from Firestore (real time) and keeps a local copy so the
// list still appears without internet (requirement RNF07).
export default function useEcopoints() {
  const [ecopoints, setEcopoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const receivedFromServer = useRef(false);

  useEffect(() => {
    let isActive = true;

    AsyncStorage.getItem(CACHE_KEY)
      .then((saved) => {
        if (!isActive || receivedFromServer.current || !saved) return;
        setEcopoints(JSON.parse(saved));
        setLoading(false);
      })
      .catch(() => {});

    const deadline = setTimeout(() => {
      if (isActive && !receivedFromServer.current) setOffline(true);
    }, OFFLINE_WAIT_MS);

    const unsubscribe = listenToEcopoints(
      (list) => {
        receivedFromServer.current = true;
        setEcopoints(list);
        setLoading(false);
        setOffline(false);
        AsyncStorage.setItem(CACHE_KEY, JSON.stringify(list)).catch(() => {});
      },
      () => {
        setLoading(false);
        setOffline(true);
      }
    );

    return () => {
      isActive = false;
      clearTimeout(deadline);
      unsubscribe();
    };
  }, []);

  return { ecopoints, loading, offline };
}
