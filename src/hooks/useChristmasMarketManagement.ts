import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import { useAuth } from '@/contexts/AuthContext';
import { FEATURE_FLAG_KEYS } from '@/models/feature-flag';
import type { ChristmasMarket } from '@/models/christmas-market';
import { UserType } from '@/models/users';
import { useChristmasMarketService } from '@/services/christmasMarketService';
import { useFeatureFlagService } from '@/services/featureFlagService';
import { useUserService } from '@/services/userService';
import { showSuccessMessage, showUserFriendlyError } from '@/utils/errorUtils';

export function useChristmasMarketManagement() {
  const navigate = useNavigate();
  const christmasMarketService = useChristmasMarketService();
  const serviceRef = useRef(christmasMarketService);
  useEffect(() => {
    serviceRef.current = christmasMarketService;
  }, [christmasMarketService]);

  const featureFlagService = useFeatureFlagService();
  const featureFlagServiceRef = useRef(featureFlagService);
  useEffect(() => {
    featureFlagServiceRef.current = featureFlagService;
  }, [featureFlagService]);

  const userService = useUserService();
  const userServiceRef = useRef(userService);
  useEffect(() => {
    userServiceRef.current = userService;
  }, [userService]);

  const { getUserId } = useAuth();

  const [markets, setMarkets] = useState<ChristmasMarket[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [userRole, setUserRole] = useState<UserType | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [marketsEnabled, setMarketsEnabled] = useState<boolean | null>(null);
  const [isUpdatingFlag, setIsUpdatingFlag] = useState(false);

  const isAdminOrSuperAdmin = userRole === UserType.ADMIN || userRole === UserType.SUPER_ADMIN;

  const loadMarkets = useCallback(async () => {
    try {
      setLoading(true);
      setLoadFailed(false);
      setMarkets(await serviceRef.current.getAll());
    } catch (error) {
      setLoadFailed(true);
      // eslint-disable-next-line no-console -- Debug bei Lade-Fehlern
      console.error('Fehler beim Laden der Weihnachtsmärkte:', error);
      showUserFriendlyError(error, toast, undefined, 'generic');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadFlag = useCallback(async () => {
    try {
      const flag = await featureFlagServiceRef.current.getFlag(FEATURE_FLAG_KEYS.christmasMarkets);
      setMarketsEnabled(flag.isEnabled);
    } catch (error) {
      // eslint-disable-next-line no-console -- Flag ist optional zur Liste; Fehler nicht blockierend
      console.error('Fehler beim Laden des Weihnachtsmärkte-Feature-Flags:', error);
      setMarketsEnabled(null);
    }
  }, []);

  const loadUserRole = useCallback(async () => {
    const userId = getUserId();
    if (!userId) return;
    try {
      const profile = await userServiceRef.current.getUserProfile(userId);
      setUserRole(profile.userType);
    } catch (error) {
      // eslint-disable-next-line no-console -- Debug bei Rollen-Ladefehlern
      console.error('Fehler beim Laden der Benutzerrolle:', error);
    }
  }, [getUserId]);

  useEffect(() => {
    queueMicrotask(() => {
      void loadMarkets();
      void loadFlag();
      void loadUserRole();
    });
  }, [loadMarkets, loadFlag, loadUserRole]);

  const handleFlagToggle = async (newValue: boolean) => {
    if (isUpdatingFlag || !isAdminOrSuperAdmin) return;
    try {
      setIsUpdatingFlag(true);
      const flag = await featureFlagServiceRef.current.updateFlag(
        FEATURE_FLAG_KEYS.christmasMarkets,
        newValue
      );
      setMarketsEnabled(flag.isEnabled);
      showSuccessMessage(toast, {
        title: flag.isEnabled ? 'Weihnachtsmärkte aktiviert' : 'Weihnachtsmärkte deaktiviert',
        description: flag.isEnabled
          ? 'Die Weihnachtsmärkte werden jetzt in der App angezeigt.'
          : 'Die Weihnachtsmärkte werden in der App ausgeblendet, bleiben hier aber pflegbar.',
      });
    } catch (error) {
      showUserFriendlyError(error, toast, () => handleFlagToggle(newValue), 'generic');
    } finally {
      setIsUpdatingFlag(false);
    }
  };

  const handleDelete = async (marketId: string) => {
    if (deletingId) return;
    if (!confirm('Weihnachtsmarkt wirklich löschen?')) return;
    try {
      setDeletingId(marketId);
      await serviceRef.current.remove(marketId);
      showSuccessMessage(toast, {
        title: 'Weihnachtsmarkt gelöscht',
        description: 'Der Weihnachtsmarkt wurde erfolgreich gelöscht.',
      });
      await loadMarkets();
    } catch (error) {
      showUserFriendlyError(error, toast, () => handleDelete(marketId), 'generic');
    } finally {
      setDeletingId(null);
    }
  };

  return {
    navigate,
    markets,
    loading,
    loadFailed,
    loadMarkets,
    userRole,
    isAdminOrSuperAdmin,
    deletingId,
    handleDelete,
    marketsEnabled,
    isUpdatingFlag,
    handleFlagToggle,
  };
}
