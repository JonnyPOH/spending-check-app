const BASE_URL = "https://spending-check-3571299877.europe-west2.run.app";

export async function analyse(fileUri, fileName, year, month) {
  const form = new FormData();
  form.append("file", { uri: fileUri, name: fileName, type: "text/csv" });
  if (year) form.append("year", String(year));
  if (month) form.append("month", String(month));

  const res = await fetch(`${BASE_URL}/analyse`, {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }

  return res.json();
}
