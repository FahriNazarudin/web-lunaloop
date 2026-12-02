import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import bcrypt from 'bcrypt';

const testDatabase = process.env.TEST_DATABASE_URL;

test('akun, reset kata sandi, dan penerbitan produk menurut peran', {
  skip: testDatabase ? false : 'Isi TEST_DATABASE_URL dengan database uji yang sudah dimigrasi.',
}, async () => {
  process.env.DATABASE_URL = testDatabase;
  process.env.APP_URL = 'http://localhost:5173';
  process.env.JWT_SECRET = randomBytes(32).toString('hex');
  process.env.NODE_ENV = 'test';
  const [{ createApp }, { prisma }] = await Promise.all([import('../src/server.js'), import('../src/config.js')]);
  const run = randomUUID();
  const email = `pengguna-${run}@example.test`;
  const adminEmail = `admin-${run}@example.test`;
  const title = `Cangkir uji ${run}`;
  const password = 'Sandi-uji-123!';
  const mail = new Map();
  const server = createApp(async (address, token) => { mail.set(address, token); }).listen(0, '127.0.0.1');

  try {
    await once(server, 'listening');
    const base = `http://127.0.0.1:${server.address().port}/api`;
    function request(path, { method = 'GET', body, cookie, origin } = {}) {
      const json = body && !(body instanceof FormData);
      return fetch(base + path, {
        method,
        body: json ? JSON.stringify(body) : body,
        headers: {
          ...(json ? { 'Content-Type': 'application/json' } : {}),
          ...(cookie ? { Cookie: cookie } : {}),
          ...(origin ? { Origin: origin } : {}),
        },
      });
    }
    const cookieFrom = (response) => response.headers.get('set-cookie')?.split(';', 1)[0];

    assert.equal((await request('/auth/me')).status, 401);
    assert.equal((await request('/products', { method: 'POST' })).status, 401);

    const register = await request('/auth/register', {
      method: 'POST', body: { name: 'Pengguna Uji', email: email.toUpperCase(), password, role: 'ADMIN' },
    });
    assert.equal(register.status, 201);
    const account = await register.json();
    assert.equal(account.email, email);
    assert.equal(account.role, 'USER');
    assert.match(register.headers.get('set-cookie'), /HttpOnly/);
    const userCookie = cookieFrom(register);
    const [, signature] = userCookie.match(/^lunaloop_session=[\w-]+\.[\w-]+\.([\w-]+)$/);
    const tamperedCookie = userCookie.slice(0, -signature.length) + (signature.startsWith('A') ? 'B' : 'A') + signature.slice(1);
    assert.equal((await request('/auth/me', { cookie: tamperedCookie })).status, 401);
    assert.equal((await request('/products', { method: 'POST', cookie: userCookie })).status, 403);
    assert.equal((await (await request('/auth/me', { cookie: userCookie })).json()).id, account.id);

    const legacyToken = randomBytes(32).toString('hex');
    await prisma.session.create({
      data: {
        tokenHash: createHash('sha256').update(legacyToken).digest('hex'),
        userId: account.id,
        expiresAt: new Date(Date.now() + 60_000),
      },
    });
    const legacyCookie = `lunaloop_session=${legacyToken}`;
    assert.equal((await request('/auth/me', { cookie: legacyCookie })).status, 200);

    await prisma.user.create({
      data: { name: 'Admin Uji', email: adminEmail, role: 'ADMIN', passwordHash: await bcrypt.hash(password, 12) },
    });
    const signedIn = await request('/auth/login', { method: 'POST', body: { email: adminEmail, password } });
    assert.equal(signedIn.status, 200);
    assert.equal((await signedIn.json()).role, 'ADMIN');
    const adminCookie = cookieFrom(signedIn);
    assert.equal((await request('/products', {
      method: 'POST', cookie: adminCookie, origin: 'https://example.test',
    })).status, 403);

    const form = new FormData();
    form.set('name', title);
    form.set('price', '89000');
    form.set('description', 'Cangkir keramik untuk uji integrasi.');
    form.set('image', new Blob(['bukan gambar'], { type: 'image/webp' }), 'palsu.webp');
    assert.equal((await request('/products', { method: 'POST', body: form, cookie: adminCookie })).status, 400);
    form.set('image', new Blob([await readFile(new URL('../prisma/demo-images/mug.webp', import.meta.url))], {
      type: 'image/webp',
    }), 'mug.webp');
    const created = await request('/products', { method: 'POST', body: form, cookie: adminCookie });
    assert.equal(created.status, 201);
    const product = await created.json();
    assert.equal(product.price, 89000);
    assert.equal((await (await request(`/products/${product.id}`)).json()).name, title);
    assert.deepEqual((await (await request(`/products?q=${run}`)).json()).products, [product]);
    const image = await request(`/products/${product.id}/image`);
    assert.equal(image.headers.get('content-type'), 'image/webp');
    assert.ok((await image.arrayBuffer()).byteLength > 0);

    const forgot = (address) => request('/auth/forgot-password', { method: 'POST', body: { email: address } });
    const unknown = await forgot(`missing-${run}@example.test`);
    const known = await forgot(email);
    assert.equal(known.status, 200);
    assert.deepEqual(await known.json(), await unknown.json());
    const newPassword = 'Sandi-uji-baru-123!';
    const reset = () => request('/auth/reset-password', { method: 'POST', body: { token: mail.get(email), password: newPassword } });
    assert.match(mail.get(email), /^[0-9a-f]{64}$/);
    const results = await Promise.all([reset(), reset()]);
    assert.deepEqual(results.map((response) => response.status).sort(), [200, 400]);
    assert.equal((await request('/auth/me', { cookie: userCookie })).status, 401);
    assert.equal((await request('/auth/me', { cookie: legacyCookie })).status, 401);
    const login = (value) => request('/auth/login', { method: 'POST', body: { email, password: value } });
    assert.equal((await login(password)).status, 401);
    assert.equal((await login(newPassword)).status, 200);
    assert.equal((await request('/auth/logout', { method: 'POST', cookie: adminCookie })).status, 204);
    assert.equal((await request('/auth/me', { cookie: adminCookie })).status, 401);
  } finally {
    server.close();
    await Promise.all([
      prisma.product.deleteMany({ where: { name: title } }),
      prisma.user.deleteMany({ where: { email: { in: [email, adminEmail] } } }),
    ]);
    await prisma.$disconnect();
  }
});
