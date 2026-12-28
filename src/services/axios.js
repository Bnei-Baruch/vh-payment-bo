import axios from "axios";

import store from "../redux/store";
import { freshToken } from "./freshToken";

const axiosInstance = axios.create({
  headers: {
    Accept: "application/json",
  },
  timeout: 10000,
  withCredentials: false,
  baseURL: window.APP_CONFIG.VH_API_BASE_URL,
});

axiosInstance.interceptors.request.use(
  async (config) => {
    const keycloak = store.getState()?.userReducer?.info?.keycloak;
    const token = keycloak && (await freshToken(keycloak));

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use((response) => response?.data);

export default axiosInstance;
