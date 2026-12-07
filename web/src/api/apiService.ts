import type { AxiosRequestConfig } from 'axios';
import { axiosClient } from './axiosClient';

export const apiGet = async (url: string, params = {}, config: AxiosRequestConfig = {}) => {
  try {
    const response = await axiosClient.getInstance().get(url, { ...config, params });
    return response.data;
  } catch (error) {
    console.error('API GET Error:', error);
    throw error;
  }
};

export const apiPost = async (url: string, data: unknown, config: AxiosRequestConfig = {}) => {
  try {
    const response = await axiosClient.getInstance().post(url, data, config);
    return response.data;
  } catch (error) {
    console.error('API POST Error:', error);
    throw error;
  }
};
