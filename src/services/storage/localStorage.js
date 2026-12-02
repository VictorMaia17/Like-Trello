export const setItemStorage = (key, value) => localStorage.setItem(key, value);

export const removeItemStorage = (key) => localStorage.removeItem(key);

export const getItemStorage = (key) => localStorage.getItem(key);

export const getUserId = () => {
    const userId = getItemStorage("userId");
    return userId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)
        ? userId
        : null;
};