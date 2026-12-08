const API_BASE_URL =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_API_BASE_URL) ||
  "http://127.0.0.1:8000/api";

async function postJson(endpoint, body) {
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data && data.detail) {
        message = Array.isArray(data.detail)
          ? data.detail.map((d) => d.msg || String(d)).join("; ")
          : data.detail;
      }
    } catch {
      // Keep default status message
    }
    throw new Error(message);
  }

  return res.json();
}

export const forensicsService = {
  investigateWallet(address, network) {
    return postJson("/forensics/wallet", { address, network });
  },

  investigateTransaction(txHash, network) {
    return postJson("/forensics/tx", { txHash, network });
  },

  submitFraudReport(payload) {
    return postJson("/forensics/fraud-report", payload);
  },

  async downloadPdfReport(reportPayload, filename = "CryptoTrace-Forensic-Report.pdf") {
    const res = await fetch(`${API_BASE_URL}/forensics/report/pdf`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reportPayload),
    });

    if (!res.ok) {
      throw new Error(`Failed to generate PDF (${res.status})`);
    }

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  },
};
