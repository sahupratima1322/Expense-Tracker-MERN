const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const app = require("./server");
test("CRUD and input validation with a temporary local database", async (t) => {
  await mongoose.connect(
    "mongodb://127.0.0.1:27017/ledger_test_" +
      require("node:crypto").randomUUID(),
    { serverSelectionTimeoutMS: 4000 },
  );
  const server = app.listen(0, "127.0.0.1");
  t.after(async () => {
    server.close();
    try {
      await mongoose.connection.dropDatabase();
    } finally {
      await mongoose.disconnect();
    }
  });
  await require("node:events").once(server, "listening");
  async function request(method, status, body, path = "") {
    const response = await fetch(
      "http://127.0.0.1:" + server.address().port + "/api/transactions" + path,
      {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
    );
    assert.equal(response.status, status);
    return response.json();
  }
  const entry = {
    description: " Lunch ",
    type: "expense",
    amount: 100.25,
    category: "Food",
    date: "2026-12-15",
  };
  for (const invalid of [
    { amount: true },
    { amount: 0 },
    { amount: -1 },
    { amount: 0.001 },
    { description: " " },
    { category: "unknown" },
    { date: "2026-02-30" },
    { type: "invalid" },
  ])
    await request("POST", 400, { ...entry, ...invalid });
  const { transaction } = await request("POST", 201, entry);
  assert.equal(transaction.description, "Lunch");
  const path = "/" + transaction._id;
  await request("PUT", 400, { ...entry, amount: null }, path);
  await request("PUT", 200, { ...entry, amount: 200 }, path);
  assert.equal((await request("GET", 200))[0].amount, 200);
  await request("DELETE", 400, undefined, "/bad");
  await request("DELETE", 200, undefined, path);
  await request("DELETE", 404, undefined, path);
  assert.deepEqual(await request("GET", 200), []);
});
