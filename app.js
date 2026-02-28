const API_CONFIG = {
  // Update this default or set it from the UI input.
  baseURL: "https://68a04cea6e38a02c58184c4b.mockapi.io",

  // Adjust these endpoint paths if your API uses different routes.
  endpoints: {
    listUsers: "/users",
    createUser: "/users",
    updateUser: "/users/:id",
    deleteUser: "/users/:id",
  },
};

const STORAGE_KEYS = {
  baseURL: "user_mgmt_base_url",
};

const api = axios.create({
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

const refs = {
  userForm: document.getElementById("userForm"),
  userId: document.getElementById("userId"),
  name: document.getElementById("name"),
  email: document.getElementById("email"),
  avatar: document.getElementById("avatar"),
  formTitle: document.getElementById("formTitle"),
  submitBtn: document.getElementById("submitBtn"),
  cancelEditBtn: document.getElementById("cancelEditBtn"),
  usersBody: document.getElementById("usersBody"),
  status: document.getElementById("status"),
  refreshBtn: document.getElementById("refreshBtn"),
  baseUrlInput: document.getElementById("baseUrlInput"),
  saveBaseUrlBtn: document.getElementById("saveBaseUrlBtn"),
};
let usersCache = [];

function withId(path, id) {
  return path.replace(":id", encodeURIComponent(String(id)));
}

function getBaseURL() {
  const stored = localStorage.getItem(STORAGE_KEYS.baseURL)?.trim();
  return normalizeBaseURL(stored || API_CONFIG.baseURL);
}

function setBaseURL(nextBaseURL) {
  const cleaned = normalizeBaseURL(nextBaseURL);
  localStorage.setItem(STORAGE_KEYS.baseURL, cleaned);
  return cleaned;
}

function normalizeBaseURL(urlLike) {
  const cleaned = String(urlLike || "").trim().replace(/\/+$/, "");
  // Accept either "...mockapi.io" or "...mockapi.io/users" in the input.
  return cleaned.replace(/\/users$/i, "");
}

function normalizeUser(raw) {
  return {
    id: raw.id ?? raw.userId ?? "",
    name: raw.name ?? raw.fullName ?? "",
    email: raw.email ?? "",
    avatar: raw.avatar ?? raw.role ?? raw.userRole ?? "",
    createdAt: raw.createdAt ?? raw.created_at ?? "",
  };
}

function formatDate(value) {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleString();
}

function setStatus(message, isError = false) {
  refs.status.textContent = message;
  refs.status.className = isError
    ? "mt-2 text-sm text-red-700"
    : "mt-2 text-sm text-slate-600";
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function resetForm() {
  refs.userForm.reset();
  refs.userId.value = "";
  refs.formTitle.textContent = "Create User";
  refs.submitBtn.textContent = "Create";
  refs.cancelEditBtn.classList.add("hidden");
}

function fillForm(user) {
  refs.userId.value = user.id;
  refs.name.value = user.name;
  refs.email.value = user.email;
  refs.avatar.value = user.avatar;
  refs.formTitle.textContent = `Edit User #${user.id}`;
  refs.submitBtn.textContent = "Update";
  refs.cancelEditBtn.classList.remove("hidden");
}

function renderUsers(users) {
  usersCache = users;
  if (!users.length) {
    refs.usersBody.innerHTML = "";
    setStatus("No users found.");
    return;
  }

  refs.usersBody.innerHTML = users
    .map((user) => {
      return `
        <tr class="hover:bg-slate-50">
          <td class="border-b border-slate-200 px-3 py-2">${escapeHtml(user.id)}</td>
          <td class="border-b border-slate-200 px-3 py-2">${escapeHtml(user.name)}</td>
          <td class="border-b border-slate-200 px-3 py-2">${escapeHtml(user.email || "-")}</td>
          <td class="border-b border-slate-200 px-3 py-2">
            ${user.avatar ? `<a href="${escapeHtml(user.avatar)}" target="_blank" rel="noreferrer" class="text-blue-600 hover:underline">Avatar</a>` : "-"}
          </td>
          <td class="border-b border-slate-200 px-3 py-2">${escapeHtml(formatDate(user.createdAt) || "-")}</td>
          <td class="border-b border-slate-200 px-3 py-2 whitespace-nowrap">
            <div class="flex gap-2">
              <button type="button" class="rounded bg-amber-500 px-3 py-1 text-white hover:bg-amber-600" data-action="edit" data-id="${escapeHtml(user.id)}">Edit</button>
              <button type="button" class="rounded bg-red-600 px-3 py-1 text-white hover:bg-red-700" data-action="delete" data-id="${escapeHtml(user.id)}">Delete</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  setStatus(`Loaded ${users.length} user(s).`);
}

async function fetchUsers() {
  try {
    setStatus("Loading users...");
    api.defaults.baseURL = getBaseURL();
    const response = await api.get(API_CONFIG.endpoints.listUsers);
    const usersArray = Array.isArray(response.data)
      ? response.data
      : response.data?.users || [];

    const users = usersArray.map(normalizeUser);
    renderUsers(users);
  } catch (error) {
    setStatus(`Failed to load users: ${formatAxiosError(error)}`, true);
  }
}

async function createUser(payload) {
  api.defaults.baseURL = getBaseURL();
  await api.post(API_CONFIG.endpoints.createUser, payload);
}

async function updateUser(id, payload) {
  api.defaults.baseURL = getBaseURL();
  const endpoint = withId(API_CONFIG.endpoints.updateUser, id);
  await api.put(endpoint, payload);
}

async function deleteUser(id) {
  api.defaults.baseURL = getBaseURL();
  const endpoint = withId(API_CONFIG.endpoints.deleteUser, id);
  await api.delete(endpoint);
}

function formatAxiosError(error) {
  if (!error) {
    return "Unknown error.";
  }

  if (error.response) {
    const responseMessage =
      error.response.data?.message ||
      error.response.data?.error ||
      JSON.stringify(error.response.data);
    return `HTTP ${error.response.status}${responseMessage ? ` - ${responseMessage}` : ""}`;
  }

  if (error.request) {
    return `Network Error. Check API URL (${getBaseURL()}) and CORS settings.`;
  }

  return error.message || "Unknown error.";
}

refs.userForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const payload = {
    name: refs.name.value.trim(),
    email: refs.email.value.trim(),
    avatar: refs.avatar.value.trim(),
  };

  try {
    const id = refs.userId.value.trim();
    if (id) {
      await updateUser(id, payload);
      setStatus(`User #${id} updated.`);
    } else {
      await createUser(payload);
      setStatus("User created.");
    }
    resetForm();
    await fetchUsers();
  } catch (error) {
    setStatus(`Save failed: ${formatAxiosError(error)}`, true);
  }
});

refs.cancelEditBtn.addEventListener("click", () => {
  resetForm();
  setStatus("Edit canceled.");
});

refs.refreshBtn.addEventListener("click", fetchUsers);
refs.saveBaseUrlBtn.addEventListener("click", () => {
  const url = refs.baseUrlInput.value.trim();
  if (!url) {
    setStatus("Please enter a valid API URL.", true);
    return;
  }
  const saved = setBaseURL(url);
  setStatus(`API URL saved: ${saved}`);
  fetchUsers();
});

refs.usersBody.addEventListener("click", async (event) => {
  const target = event.target.closest("button[data-action]");
  if (!target) {
    return;
  }

  const action = target.getAttribute("data-action");
  const id = target.getAttribute("data-id");
  if (!id) {
    return;
  }

  if (action === "edit") {
    const selected = usersCache.find((item) => String(item.id) === String(id));
    if (!selected) {
      setStatus(`User #${id} not found in current list.`, true);
      return;
    }
    fillForm(selected);
    return;
  }

  if (action === "delete") {
    const isConfirmed = window.confirm(`Delete user #${id}?`);
    if (!isConfirmed) {
      return;
    }
    try {
      await deleteUser(id);
      setStatus(`User #${id} deleted.`);
      await fetchUsers();
    } catch (error) {
      setStatus(`Delete failed: ${formatAxiosError(error)}`, true);
    }
  }
});

refs.baseUrlInput.value = getBaseURL();
fetchUsers();
