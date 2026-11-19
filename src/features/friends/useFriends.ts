import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { fetchFriendRequests, fetchMyFriends, type Friend, type FriendRequest } from './api';

/** My friends + pending requests (both ways). Reloads whenever the screen gains focus. */
export function useFriends() {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const reload = useCallback(async () => {
    try {
      const [f, r] = await Promise.all([fetchMyFriends(), fetchFriendRequests()]);
      setFriends(f);
      setRequests(r);
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setLoaded(true);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  return {
    friends,
    incoming: requests.filter((r) => r.direction === 'incoming'),
    outgoing: requests.filter((r) => r.direction === 'outgoing'),
    loaded,
    failed,
    reload,
  };
}
