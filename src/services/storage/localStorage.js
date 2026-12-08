export const setItemStorage = (key, value) => localStorage.setItem(key, value);

export const removeItemStorage = (key) => localStorage.removeItem(key);

export const getItemStorage = (key) => localStorage.getItem(key);

export const getUserId = () => {
    const userId = getItemStorage("userId");
    return userId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)
        ? userId
        : null;
};

export const getAuthToken = () => {
    const token = getItemStorage("authToken");
    return token && /^[A-Za-z0-9_-]{43}$/.test(token) ? token : null;
};

export const setAuthSession = (token, userId) => {
    setItemStorage("authToken", token);
    setItemStorage("userId", userId);
};

export const clearAuthSession = () => {
    removeItemStorage("authToken");
    removeItemStorage("userId");
};

export const hasAuthSession = () => Boolean(getAuthToken() && getUserId());