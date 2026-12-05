(() => {
  'use strict';
  // Public VAPID key only. The private key is held by the server.
  const publicKey = 'BCb40X0KVCS5SyzoG88t6Zmo9fAcKOnLcaAOswJZgcPMsSYtqSQ1LaY-rMo--uyLlMO2IQ7FHUwrTCDTtSC6SXs';
  const session = () => window.RefitAccountSession;
  const supported = () => window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  function keyBytes(value) {
    const base64 = (value + '='.repeat((4 - value.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/');
    return Uint8Array.from(atob(base64), char => char.charCodeAt(0));
  }
  async function current() {
    if (!supported()) return null;
    const registration = await navigator.serviceWorker.ready;
    return registration.pushManager.getSubscription();
  }
  async function enable() {
    const account = session();
    if (!account?.user?.id) throw Error('로그인한 뒤 설정해주세요.');
    if (!supported()) throw Error('이 브라우저에서는 푸시를 사용할 수 없어요. 아이폰은 홈 화면에 추가한 뒤 열어주세요.');
    // Keep the browser permission prompt in the user's click handler.
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') throw Error('알림 권한이 허용되지 않았어요. 브라우저 설정을 확인해주세요.');
    const registration = await navigator.serviceWorker.ready;
    let subscription = await registration.pushManager.getSubscription();
    if (!subscription) subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(publicKey) });
    const json = subscription.toJSON();
    try {
      const result = await account.client.from('pacefit_push_subscriptions').upsert({
        user_id: account.user.id,
        endpoint: json.endpoint,
        p256dh: json.keys?.p256dh,
        auth: json.keys?.auth,
        updated_at: new Date().toISOString()
      }, { onConflict: 'endpoint' });
      if (result.error) throw result.error;
      const saved = await account.client.from('pacefit_preferences').upsert({ user_id: account.user.id, encouragement_push_enabled: true, updated_at: new Date().toISOString() });
      if (saved.error) throw saved.error;
      return subscription;
    } catch (error) {
      await subscription.unsubscribe().catch(() => {});
      throw error;
    }
  }
  async function disable() {
    const account = session();
    if (!account?.user?.id) throw Error('로그인한 뒤 설정해주세요.');
    const subscription = await current();
    if (subscription) {
      const removed = await account.client.from('pacefit_push_subscriptions').delete().eq('user_id', account.user.id).eq('endpoint', subscription.endpoint);
      if (removed.error) throw removed.error;
      await subscription.unsubscribe();
    }
    const remaining = await account.client.from('pacefit_push_subscriptions').select('id', { count: 'exact', head: true }).eq('user_id', account.user.id);
    if (remaining.error) throw remaining.error;
    if (!remaining.count) {
      const saved = await account.client.from('pacefit_preferences').upsert({ user_id: account.user.id, encouragement_push_enabled: false, updated_at: new Date().toISOString() });
      if (saved.error) throw saved.error;
    }
  }
  window.PacefitPush = { supported, current, enable, disable };
  window.addEventListener('refit:session-ended', () => { current().then(subscription => subscription?.unsubscribe()).catch(() => {}); });
})();

