
const API = "http://localhost:5000";

async function request(url, options = {}) {
  try {
    const res = await fetch(`${API}${url}`, {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.message || "Something went wrong");
    }

    return data;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Unable to connect to the server. Please check your internet connection or try again later."
      );
    }

    throw error;
  }
}

export function getRequest(url) {
  return request(url);
}

export function postRequest(url, body) {
  return request(url, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function putRequest(url, body) {
  return request(url, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export function patchRequest(url, body) {
  return request(url, {
    method: "PATCH",
    ...(body !== undefined && {
      body: JSON.stringify(body),
    }),
  });
}

export function deleteRequest(url) {
  return request(url, {
    method: "DELETE",
  });
}
