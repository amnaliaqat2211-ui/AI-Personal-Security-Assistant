export const BASE_URL = "https://security-backend-production-72c2.up.railway.app";

// ---------- AUTH ----------
export const loginUser = async (data) => {
  const res = await fetch(`${BASE_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const text = await res.text(); // 👈 IMPORTANT

  try {
    return JSON.parse(text); // try parsing JSON
  } catch (e) {
    console.log("RAW RESPONSE:", text); // 👈 debug
    return { detail: "Server error" };
  }
};

// ---------- CHAT ----------
export const sendChat = async (message) => {
  try {
    const res = await fetch(`${BASE_URL}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });
    return await res.json();
  } catch (e) {
    console.log("Chat error:", e);
  }
};

// ---------- SCANNER (URL) ----------
export const scanURL = async (url) => {
  try {
    const res = await fetch(`${BASE_URL}/scan-url`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    return await res.json();
  } catch (e) {
    console.log("Scan URL error:", e);
  }
};

// ---------- SCANNER (FILE) ----------
export const scanFile = async (fileUri) => {
  try {
    const formData = new FormData();

    // ✅ Get file name from URI
    const fileName = fileUri.split("/").pop();

    // ✅ Append file (works for ALL types)
    formData.append("file", {
      uri: fileUri,
      name: fileName || "file",
      type: "application/octet-stream",
    });

    // ✅ Send request (NO headers here)
    const res = await fetch(`${BASE_URL}/scan-file`, {
      method: "POST",
      body: formData,
    });

    // ✅ Handle bad response
    if (!res.ok) {
      console.log("Server error:", res.status);
      return { status: "error" };
    }

    const data = await res.json();
    console.log("Scan response:", data); // debug

    return data;

  } catch (e) {
    console.log("Scan file error:", e);
    return { status: "error" };
  }
};
export const registerUser = async (data) => {
  const res = await fetch(`${BASE_URL}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  return await res.json();
};
// ---------- CONTACTS ----------

// GET CONTACTS
export const getContacts = async (token) => {
  const res = await fetch(`${BASE_URL}/contacts`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return await res.json();
};

// ADD CONTACT
export const addContact = async (token, data) => {
  const res = await fetch(`${BASE_URL}/add-contact`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  const result = await res.json();
  console.log("ADD CONTACT RESPONSE:", result);

  if (!res.ok) {
    throw new Error(result.detail || "Failed to add contact");
  }

  return result;
};

// DELETE CONTACT
export const deleteContact = async (token, phone) => {
  const res = await fetch(`${BASE_URL}/delete-contact`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ phone }),
  });

  return await res.json();
};

// UPDATE CONTACT
export const updateContact = async (token, data) => {
  const res = await fetch(`${BASE_URL}/update-contact`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  const result = await res.json();
  console.log("UPDATE RESPONSE:", result);

  if (!res.ok) {
    throw new Error(result.detail || "Update failed");
  }

  return result;
};
// ---------- SOS ----------
export const sendSOS = async (data) => {
  const res = await fetch(`${BASE_URL}/sos`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  return await res.json();
};