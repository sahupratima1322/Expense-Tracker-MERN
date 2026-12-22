import axios from "axios";
const url =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api/transactions";
export const api = axios.create({ baseURL: url, timeout: 12000 });
export const auth = axios.create({
  baseURL: url.replace(/transactions\/?$/, "auth"),
  timeout: 12000,
});

export function session(token) {
  if (token) sessionStorage.setItem("ledger", token);
  else sessionStorage.removeItem("ledger");
  for (const client of [api, auth]) {
    if (token) client.defaults.headers.common.Authorization = "Bearer " + token;
    else delete client.defaults.headers.common.Authorization;
  }
}
