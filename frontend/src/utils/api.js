const BASE =
  (import.meta.env.VITE_API_URL || "http://localhost:5001") + "/api/os";

export async function apiFetch(path, opts = {}) {
  const url = `${BASE}${path}`;
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...opts.headers },
    ...opts,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || res.statusText);
  }
  return res.json();
}

const API_ROOT = import.meta.env.VITE_API_URL || "http://localhost:5001";

export const api = {
  getGarmentTypes: () => apiFetch("/garment-types"),
  getGarmentType: (slug) => apiFetch(`/garment-types/${slug}`),
  getFabricOptions: (slug) => apiFetch(`/fabric-options?garmentType=${slug}`),
  getDrafts: (status) =>
    apiFetch(status ? `/drafts?status=${status}` : "/drafts"),
  getDraft: (id) => apiFetch(`/drafts/${id}`),
  createDraft: (garmentTypeSlug) =>
    apiFetch("/drafts", { method: "POST", body: { garmentTypeSlug } }),
  saveFit: (id, data) =>
    apiFetch(`/drafts/${id}/fit`, { method: "PATCH", body: data }),
  saveFabric: (id, data) =>
    apiFetch(`/drafts/${id}/fabric`, { method: "PATCH", body: data }),
  saveColourway: (id, data) =>
    apiFetch(`/drafts/${id}/colourway`, { method: "PATCH", body: data }),
  saveNecklabel: (id, data) =>
    apiFetch(`/drafts/${id}/necklabel`, { method: "PATCH", body: data }),
  saveCarelabel: (id, data) =>
    apiFetch(`/drafts/${id}/carelabel`, { method: "PATCH", body: data }),
  saveEmbellishment: (id, data) =>
    apiFetch(`/drafts/${id}/embellishment`, { method: "PATCH", body: data }),
  saveFinishings: (id, data) =>
    apiFetch(`/drafts/${id}/finishings`, { method: "PATCH", body: data }),
  saveQuantity: (id, data) =>
    apiFetch(`/drafts/${id}/quantity`, { method: "PATCH", body: data }),
  savePackaging: (id, data) =>
    apiFetch(`/drafts/${id}/packaging`, { method: "PATCH", body: data }),
  saveDelivery: (id, data) =>
    apiFetch(`/drafts/${id}/delivery`, { method: "PATCH", body: data }),
  patchSampleOverview: (id, data) =>
    apiFetch(`/drafts/${id}/sample-overview`, { method: "PATCH", body: data }),
  deleteDraft: (id) => apiFetch(`/drafts/${id}`, { method: "DELETE" }),
  getCollections: () => apiFetch("/collections"),
  createCollection: (name) =>
    apiFetch("/collections", { method: "POST", body: { name } }),
  updateCollection: (id, data) =>
    apiFetch(`/collections/${id}`, { method: "PATCH", body: data }),

  uploadFiles: async (draftId, step, fileList) => {
    const form = new FormData();
    form.append("step", step);
    for (const f of fileList) form.append("files", f);
    const res = await fetch(`${BASE}/drafts/${draftId}/upload`, {
      method: "POST",
      body: form,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: res.statusText }));
      throw new Error(err.error || res.statusText);
    }
    return res.json();
  },
  deleteFile: (draftId, filename) =>
    apiFetch(`/drafts/${draftId}/upload/${filename}`, { method: "DELETE" }),

  /** Public URL for a stored upload (images, PDFs). Dev uses /uploads + Vite proxy so previews are same-origin. */
  uploadUrl: (filename) => {
    const safe = encodeURIComponent(filename);
    if (import.meta.env.DEV) {
      return `/uploads/${safe}`;
    }
    return `${API_ROOT}/uploads/${safe}`;
  },
};
