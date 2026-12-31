import assert from "node:assert/strict";
import { test } from "node:test";
import { runSaga, stdChannel } from "redux-saga";
import authSaga from "../src/store/auth/sagas.js";
import authReducer from "../src/store/auth/reducers.js";
import { sessionRequested } from "../src/store/auth/actions.js";
import { getAccessToken } from "../src/utils/access-token.js";
import api, {
  refreshAccessToken,
  replaceAccessToken,
} from "../src/utils/api-utils.js";

const minute = 60_000;
const credentials = {
  accessToken: "first",
  expiresIn: 900,
  refreshIdleSeconds: 1800,
};

function setup(t) {
  t.mock.timers.enable({ apis: ["Date", "setTimeout"], now: 1000000 });
  globalThis.document = new EventTarget();
  document.hidden = true;
  const requests = [];
  api.defaults.adapter = async ({ url }) => {
    requests.push(url);
    return { status: 200, data: { ...credentials, accessToken: "second" } };
  };
  replaceAccessToken(credentials);
  t.after(() => {
    delete globalThis.document;
    replaceAccessToken(null);
  });
  return requests;
}

test("hidden tabs defer refresh until visible, sharing one request", async (t) => {
  const requests = setup(t);
  t.mock.timers.tick(15 * minute);
  const pending = refreshAccessToken();
  const duplicate = refreshAccessToken();
  await new Promise(setImmediate);
  assert.deepEqual(requests, []);
  t.mock.timers.tick(5 * minute);
  document.hidden = false;
  document.dispatchEvent(new Event("visibilitychange"));
  await Promise.all([pending, duplicate]);
  assert.deepEqual(requests, ["/auth/refresh"]);
  assert.equal(getAccessToken(), "second");
});

test("a hidden tab times out without sending refresh", async (t) => {
  const requests = setup(t);
  t.mock.timers.tick(15 * minute);
  const pending = refreshAccessToken();
  t.mock.timers.tick(15 * minute);
  await assert.rejects(pending, { status: 401 });
  assert.equal(getAccessToken(), null);
  assert.deepEqual(requests, []);
});

test("opening the site days later starts logged out without calling refresh", async (t) => {
  const requests = setup(t);
  t.mock.timers.tick(3 * 24 * 60 * minute);
  document.hidden = false;
  let auth = authReducer(undefined, {});
  const channel = stdChannel();
  const task = runSaga(
    {
      channel,
      getState: () => ({ auth }),
      dispatch(action) {
        auth = authReducer(auth, action);
        channel.put(action);
      },
    },
    authSaga,
  );
  t.after(() => task.cancel());
  channel.put(sessionRequested());
  await new Promise(setImmediate);
  assert.deepEqual(auth.session, { user: null, loading: false, error: "" });
  assert.equal(getAccessToken(), null);
  assert.deepEqual(requests, []);
});
