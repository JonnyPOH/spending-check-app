const BASE_URL = "https://spending-check-6jhdts5yua-nw.a.run.app";

export async function analyse(fileUri, fileName, year, month) {
  const form = new FormData();
  form.append("file", { uri: fileUri, name: fileName, type: "text/csv" });
  if (year)  form.append("year",  String(year));
  if (month) form.append("month", String(month));

  const res = await fetch(`${BASE_URL}/analyse`, { method: "POST", body: form });
  if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`);
  return res.json();
}

export async function getConnectUrl(redirectUri) {
  const url = redirectUri
    ? `${BASE_URL}/connect?redirect_uri=${encodeURIComponent(redirectUri)}`
    : `${BASE_URL}/connect`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`);
  return res.json(); // { url: "https://auth.truelayer-sandbox.com/...", redirect_uri: "..." }
}

export async function analyseFromBank(code, redirectUri, year, month) {
  const form = new FormData();
  form.append("code", code);
  if (redirectUri) form.append("redirect_uri", redirectUri);
  if (year)  form.append("year",  String(year));
  if (month) form.append("month", String(month));

  const res = await fetch(`${BASE_URL}/analyse-from-bank`, { method: "POST", body: form });
  if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`);
  return res.json();
}
