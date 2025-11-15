import axios from "axios";

export const client = axios.create({
  baseURL: "http://backend:3000/",
  timeout: 5_000,
});
