// 답은 휴대폰에서 MC의 공개 키로 잠기고, 개인 키를 가진 MC 브라우저에서만 열립니다.
window.Card = (() => {
  const EC = { name: 'ECDH', namedCurve: 'P-256' }, S = crypto.subtle;
  const b64 = a => btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const bin = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const aes = (pub, priv) => S.deriveKey({ name: 'ECDH', public: pub }, priv, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  const imp = raw => S.importKey('raw', raw, EC, false, []);
  return {
    async make() {
      const k = await S.generateKey(EC, true, ['deriveKey']);
      return { pub: b64(await S.exportKey('raw', k.publicKey)), priv: await S.exportKey('jwk', k.privateKey) };
    },
    async hash(text) { return 'card' + b64(await S.digest('SHA-256', new TextEncoder().encode(text))).replace(/[-_]/g, 'x').slice(0, 28); },
    async seal(pub, obj) {
      const k = await S.generateKey(EC, false, ['deriveKey']), iv = crypto.getRandomValues(new Uint8Array(12));
      const body = await S.encrypt({ name: 'AES-GCM', iv }, await aes(await imp(bin(pub)), k.privateKey), new TextEncoder().encode(JSON.stringify(obj)));
      return [await S.exportKey('raw', k.publicKey), iv, body].map(b64).join('.');
    },
    async open(priv, text) {
      const [p, iv, body] = text.split('.').map(bin);
      const k = await S.importKey('jwk', priv, EC, false, ['deriveKey']);
      return JSON.parse(new TextDecoder().decode(await S.decrypt({ name: 'AES-GCM', iv }, await aes(await imp(p), k), body)));
    }
  };
})();
