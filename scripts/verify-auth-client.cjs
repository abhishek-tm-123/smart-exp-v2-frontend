const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');

process.env.EXPO_PUBLIC_API_URL = 'https://api.test';
let storedToken = 'valid-token';
let clearCount = 0;
const secureStore = {
  async getItemAsync() { return storedToken; },
  async deleteItemAsync() { storedToken = null; clearCount += 1; },
};
const source = fs.readFileSync('src/services/apiClient.ts', 'utf8');
const javascript = ts.transpile(source, {
  module: ts.ModuleKind.CommonJS,
  target: ts.ScriptTarget.ES2020,
});
const clientModule = { exports: {} };
new Function('require', 'module', 'exports', javascript)(
  (name) => name === 'expo-secure-store' ? secureStore : require(name),
  clientModule,
  clientModule.exports,
);
const { apiFetch, resetAuthExpiryHandler, setAuthExpiredHandler } = clientModule.exports;
const ok = () => new Response('{}', { status: 200 });
const unauthorized = () => new Response('{}', { status: 401 });

(async () => {
  let headers;
  global.fetch = async (_url, init) => { headers = init.headers; return ok(); };
  await apiFetch('/auth/me');
  assert.equal(headers.get('Authorization'), 'Bearer valid-token');
  console.log('PASS valid token is attached');

  let expiredHandlerCount = 0;
  setAuthExpiredHandler(() => { expiredHandlerCount += 1; });
  global.fetch = async () => unauthorized();
  await apiFetch('/auth/me');
  assert.equal(storedToken, null);
  assert.equal(expiredHandlerCount, 1);
  console.log('PASS expired token clears session once');

  resetAuthExpiryHandler();
  storedToken = null;
  clearCount = 0;
  let missingHandlerCount = 0;
  let missingFetchCount = 0;
  setAuthExpiredHandler(() => { missingHandlerCount += 1; });
  global.fetch = async () => { missingFetchCount += 1; return ok(); };
  await assert.rejects(apiFetch('/transactions/'), { status: 401 });
  assert.equal(missingHandlerCount, 1);
  assert.equal(missingFetchCount, 0);
  console.log('PASS missing token clears state without a request');

  resetAuthExpiryHandler();
  storedToken = 'expired-token';
  clearCount = 0;
  let simultaneousHandlerCount = 0;
  setAuthExpiredHandler(async () => {
    simultaneousHandlerCount += 1;
    await new Promise((resolve) => setTimeout(resolve, 5));
  });
  global.fetch = async () => {
    await new Promise((resolve) => setTimeout(resolve, 5));
    return unauthorized();
  };
  await Promise.all([apiFetch('/one'), apiFetch('/two'), apiFetch('/three')]);
  assert.equal(simultaneousHandlerCount, 1);
  assert.equal(clearCount, 1);
  console.log('PASS simultaneous 401 responses share one logout');

  resetAuthExpiryHandler();
  storedToken = 'valid-token';
  let networkHandlerCount = 0;
  setAuthExpiredHandler(() => { networkHandlerCount += 1; });
  global.fetch = async () => { throw new Error('network offline'); };
  await assert.rejects(apiFetch('/auth/me'), /network offline/);
  assert.equal(storedToken, 'valid-token');
  assert.equal(networkHandlerCount, 0);
  console.log('PASS network failure preserves the session');

  resetAuthExpiryHandler();
  let serverHandlerCount = 0;
  setAuthExpiredHandler(() => { serverHandlerCount += 1; });
  global.fetch = async () => new Response('{}', { status: 500 });
  const serverResponse = await apiFetch('/auth/me');
  assert.equal(serverResponse.status, 500);
  assert.equal(storedToken, 'valid-token');
  assert.equal(serverHandlerCount, 0);
  console.log('PASS server error preserves the session');
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
