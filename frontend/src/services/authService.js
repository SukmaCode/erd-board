import api from "../api/api"

export const loginService = async (data) => {
    const response = await api.post("/user", data);
    return response.data;
}