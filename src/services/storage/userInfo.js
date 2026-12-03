import {
    setItemStorage,
    removeItemStorage,
    getItemStorage
} from "./localStorage";

const USERNAME = "USERNAME";
const USER_EMAIL = "USER_EMAIL";
const USER_ID = "USER_ID";

export const setUserId = (userId) => setItemStorage(USER_ID, userId);

export const getUserId = () => getItemStorage(USER_ID);

export const removeUserId = () => removeItemStorage(USER_ID);

export const setUsername = (username) => setItemStorage(USERNAME, username);

export const getUsername = () => getItemStorage(USERNAME);

export const removeUsername = () => removeItemStorage(USERNAME);

export const setUserEmail = (userEmail) => setItemStorage(USER_EMAIL, userEmail);

export const getUserEmail = () => getItemStorage(USER_EMAIL);

export const removeUserEmail = () => removeItemStorage(USER_EMAIL);
